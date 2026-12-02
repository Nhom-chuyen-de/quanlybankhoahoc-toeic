// backend/src/modules/orders/order.service.js
import { sqlQuery, withTransaction, isLiveSqlConnected } from '../../config/sqlServer.js';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const orderService = {
  // 1. Kiểm tra mã giảm giá trực tiếp trong bảng dbo.ma_giam_gia (SQL Server)
  async validateCoupon(code, amount) {
    if (!code) throw new Error('Vui lòng nhập mã giảm giá');
    const cleanCode = String(code).trim().toUpperCase();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      throw new Error('Giá trị đơn hàng không hợp lệ');
    }

    const res = await sqlQuery(
      `SELECT TOP 1 * FROM dbo.ma_giam_gia
       WHERE UPPER(ma_code) = @code AND kich_hoat = 1
         AND (ngay_bat_dau IS NULL OR ngay_bat_dau <= SYSDATETIME())
         AND (ngay_ket_thuc IS NULL OR ngay_ket_thuc >= SYSDATETIME())
         AND (so_luong_toi_da IS NULL OR ISNULL(so_luot_da_dung, 0) < so_luong_toi_da)`,
      { code: cleanCode }
    );

    const coupon = res.rows[0];
    if (!coupon) {
      throw new Error('Mã giảm giá không tồn tại hoặc đã hết hạn');
    }

    let discountAmount = 0;
    if (coupon.loai_giam === 'phan tram') {
      const percent = Number(coupon.gia_tri_giam);
      if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
        throw new Error('Cấu hình mã giảm giá không hợp lệ');
      }
      discountAmount = Math.round((numericAmount * percent) / 100);
    } else if (coupon.loai_giam === 'tien mat') {
      discountAmount = Number(coupon.gia_tri_giam);
    } else {
      throw new Error('Loại mã giảm giá chưa được hỗ trợ');
    }
    if (!Number.isFinite(discountAmount) || discountAmount < 0) {
      throw new Error('Cấu hình mã giảm giá không hợp lệ');
    }
    discountAmount = Math.min(numericAmount, discountAmount);

    return {
      couponId: coupon.ma_giam_gia,
      code: coupon.ma_code,
      discountAmount,
      finalAmount: Math.max(0, numericAmount - discountAmount),
    };
  },

  // 2. Tạo đơn hàng thanh toán trong Transaction chuẩn (dbo.don_hang, dbo.chi_tiet_don_hang, dbo.hoa_don & dbo.dang_ky_khoa_hoc)
  async checkout(userId, { courseId, couponCode, paymentMethod = 'VNPAY' }) {
    const normalizedPaymentMethod = String(paymentMethod || '').trim().toUpperCase();
    if (!['VNPAY', 'BANK'].includes(normalizedPaymentMethod)) {
      throw new Error('Phương thức thanh toán không được hỗ trợ');
    }
    let targetCourseId = courseId;
    let courseRes = null;

    if (!targetCourseId) throw new Error('Vui lòng chọn khóa học cần mua');
    if (typeof targetCourseId !== 'string' || !UUID_PATTERN.test(targetCourseId)) {
      throw new Error('Mã khóa học không hợp lệ. Vui lòng chọn khóa học từ danh sách đang mở bán.');
    }
    courseRes = await sqlQuery(
      `SELECT TOP 1 * FROM dbo.khoa_hoc WHERE id = @courseId AND trang_thai = N'da xuat ban'`,
      { courseId: targetCourseId }
    );

    const course = courseRes.rows[0];
    if (!course) throw new Error('Không tìm thấy khóa học đã xuất bản');
    targetCourseId = course.id;

    const existingEnrollment = await sqlQuery(
      `SELECT TOP 1 ma_dang_ky FROM dbo.dang_ky_khoa_hoc
       WHERE ma_hoc_vien = @userId AND ma_khoa_hoc = @courseId AND trang_thai IN (N'dang hoc', N'hoan thanh')`,
      { userId, courseId: targetCourseId }
    );
    if (existingEnrollment.rows.length > 0) throw new Error('Bạn đã đăng ký khóa học này');

    const price = Number(course.gia);
    if (!Number.isFinite(price) || price <= 0) throw new Error('Giá khóa học không hợp lệ');
    let discountAmount = 0;
    let maGiamGiaId = null;

    if (couponCode) {
      const couponCheck = await this.validateCoupon(couponCode, price);
      discountAmount = couponCheck.discountAmount;
      maGiamGiaId = couponCheck.couponId;
    }

    const finalAmount = Math.max(0, price - discountAmount);
    const insertRes = await withTransaction(async (txQuery) => {
      return txQuery(
        `
        IF EXISTS (
          SELECT 1 FROM dbo.dang_ky_khoa_hoc WITH (UPDLOCK, HOLDLOCK)
          WHERE ma_hoc_vien = @userId AND ma_khoa_hoc = @courseId
            AND trang_thai IN (N'dang hoc', N'hoan thanh')
        )
        BEGIN
          ;THROW 50003, 'Bạn đã đăng ký khóa học này', 1;
        END;

        IF EXISTS (
          SELECT 1
          FROM dbo.don_hang dh WITH (UPDLOCK, HOLDLOCK)
          JOIN dbo.chi_tiet_don_hang ctdh WITH (UPDLOCK, HOLDLOCK)
            ON ctdh.ma_don_hang = dh.ma_don_hang
          WHERE dh.ma_hoc_vien = @userId AND ctdh.ma_khoa_hoc = @courseId
            AND dh.trang_thai IN (N'cho thanh toan', N'pending')
        )
        BEGIN
          ;THROW 50004, 'Bạn đang có đơn chờ thanh toán cho khóa học này', 1;
        END;

        IF @maGiamGiaId IS NOT NULL
        BEGIN
          UPDATE dbo.ma_giam_gia WITH (UPDLOCK, HOLDLOCK)
          SET so_luot_da_dung = ISNULL(so_luot_da_dung, 0) + 1
          WHERE ma_giam_gia = @maGiamGiaId
            AND kich_hoat = 1
            AND (ngay_bat_dau IS NULL OR ngay_bat_dau <= SYSDATETIME())
            AND (ngay_ket_thuc IS NULL OR ngay_ket_thuc >= SYSDATETIME())
            AND (so_luong_toi_da IS NULL OR ISNULL(so_luot_da_dung, 0) < so_luong_toi_da);

          IF @@ROWCOUNT <> 1
          BEGIN
            ;THROW 50005, 'Mã giảm giá đã hết lượt sử dụng hoặc không còn hiệu lực', 1;
          END;
        END;

        DECLARE @orderId UNIQUEIDENTIFIER = NEWID();
        INSERT INTO dbo.don_hang (ma_don_hang, ma_hoc_vien, ma_giam_gia, tong_tien, so_tien_giam, so_tien_phai_tra, trang_thai)
        VALUES (@orderId, @userId, @maGiamGiaId, @tongTien, @soTienGiam, @soTienPhaiTra, N'cho thanh toan');

        INSERT INTO dbo.chi_tiet_don_hang (ma_chi_tiet, ma_don_hang, ma_khoa_hoc, don_gia)
        VALUES (NEWID(), @orderId, @courseId, @tongTien);

        DECLARE @maCong UNIQUEIDENTIFIER = (
          SELECT TOP 1 ma_cong
          FROM dbo.cong_thanh_toan
          WHERE kich_hoat = 1
            AND (
              (@paymentMethod = N'VNPAY' AND UPPER(ten_cong) LIKE N'%VNPAY%')
              OR (@paymentMethod = N'BANK' AND (UPPER(ten_cong) LIKE N'%NGAN HANG%' OR UPPER(ten_cong) LIKE N'%BANK%' OR ten_cong LIKE N'%Chuyển khoản%'))
            )
          ORDER BY ngay_tao ASC
        );
        IF @maCong IS NULL
        BEGIN
          SELECT TOP 1 @maCong = ma_cong FROM dbo.cong_thanh_toan WHERE kich_hoat = 1 ORDER BY ngay_tao ASC;
        END;
        IF @maCong IS NULL
        BEGIN
          SET @maCong = NEWID();
          INSERT INTO dbo.cong_thanh_toan (ma_cong, ten_cong, phi_giao_dich, kich_hoat)
          VALUES (@maCong, CASE WHEN @paymentMethod = N'BANK' THEN N'Chuyển khoản ngân hàng' ELSE N'VNPay' END, 0, 1);
        END;

        INSERT INTO dbo.thanh_toan (ma_thanh_toan, ma_don_hang, ma_cong, so_tien, trang_thai)
        VALUES (NEWID(), @orderId, @maCong, @soTienPhaiTra, N'cho xu ly');

        SELECT @orderId AS orderId;
        `,
        {
          userId,
          maGiamGiaId,
          tongTien: price,
          soTienGiam: discountAmount,
          soTienPhaiTra: finalAmount,
          courseId: targetCourseId,
          paymentMethod: normalizedPaymentMethod,
        }
      );
    });

    const orderId = insertRes.rows[0]?.orderId;
    if (!orderId) throw new Error('Không thể tạo đơn hàng');

    return {
      orderId,
      orderCode: orderId,
      courseTitle: course.ten_khoa_hoc,
      amount: price,
      discountAmount,
      finalAmount,
      status: 'pending',
      paymentMethod: normalizedPaymentMethod,
      paymentVerified: false,
      sqlServerSynced: isLiveSqlConnected(),
    };
  },

  async initQRPayment(userId, payload) {
    const order = await this.checkout(userId, payload);
    return { order };
  },

  async confirmQRPayment(_userId, _orderId) {
    const error = new Error('Chưa có tích hợp xác minh giao dịch từ cổng thanh toán; đơn hàng vẫn đang chờ thanh toán.');
    error.status = 503;
    throw error;
  },

  // 5. Lịch sử đơn hàng của học viên từ dbo.don_hang (SQL Server)
  async getMyOrders(userId) {
    const res = await sqlQuery(
      `
      SELECT
        dh.ma_don_hang,
        dh.tong_tien,
        dh.so_tien_giam,
        dh.so_tien_phai_tra,
        dh.trang_thai,
        dh.ngay_tao,
        kh.id AS ma_khoa_hoc,
        kh.ten_khoa_hoc,
        kh.anh_dai_dien,
        hd.so_hoa_don,
        ctt.ten_cong
      FROM dbo.don_hang dh
      LEFT JOIN dbo.chi_tiet_don_hang ctdh ON ctdh.ma_don_hang = dh.ma_don_hang
      LEFT JOIN dbo.khoa_hoc kh ON kh.id = ctdh.ma_khoa_hoc
      LEFT JOIN dbo.hoa_don hd ON hd.ma_don_hang = dh.ma_don_hang
      LEFT JOIN dbo.thanh_toan tt ON tt.ma_don_hang = dh.ma_don_hang
      LEFT JOIN dbo.cong_thanh_toan ctt ON ctt.ma_cong = tt.ma_cong
      WHERE dh.ma_hoc_vien = @userId
      ORDER BY dh.ngay_tao DESC
      `,
      { userId }
    );

    return res.rows.map((o) => ({
      id: o.ma_don_hang,
      maDonHang: o.so_hoa_don || o.ma_don_hang,
      khoaHoc: {
        id: o.ma_khoa_hoc,
        tieuDe: o.ten_khoa_hoc || null,
        hinhAnh: o.anh_dai_dien,
      },
      tongTien: Number(o.tong_tien),
      giamGia: Number(o.so_tien_giam),
      thanhTien: Number(o.so_tien_phai_tra),
      phuongThucThanhToan: o.ten_cong || null,
      trangThai: o.trang_thai,
      ngayTao: o.ngay_tao,
    }));
  },

  async requestRefund(userId, orderId, { reason, lyDo } = {}) {
    const rawReason = reason ?? lyDo;
    if (typeof rawReason !== 'string') throw new Error('Vui lòng nhập lý do hoàn tiền');
    const finalReason = rawReason.trim();
    if (finalReason.length < 5 || finalReason.length > 2000) {
      throw new Error('Lý do hoàn tiền phải từ 5 đến 2.000 ký tự');
    }

    const request = await withTransaction((txQuery) => txQuery(
      `
      IF NOT EXISTS (
        SELECT 1 FROM dbo.don_hang WITH (UPDLOCK, HOLDLOCK)
        WHERE ma_don_hang = @orderId AND ma_hoc_vien = @userId
          AND trang_thai IN (N'paid', N'da thanh toan')
      )
        THROW 50001, 'Chỉ đơn đã thanh toán của bạn mới đủ điều kiện yêu cầu hoàn tiền', 1;

      IF EXISTS (SELECT 1 FROM dbo.yeu_cau_hoan_tien WITH (UPDLOCK, HOLDLOCK) WHERE ma_don_hang = @orderId)
        THROW 50002, 'Đơn hàng này đã có yêu cầu hoàn tiền', 1;

      INSERT INTO dbo.yeu_cau_hoan_tien (ma_yeu_cau, ma_don_hang, nguoi_dung_id, ly_do, trang_thai)
      VALUES (NEWID(), @orderId, @userId, @reason, N'pending');

      SELECT TOP 1 ma_yeu_cau, ma_don_hang, ly_do, trang_thai, ngay_tao
      FROM dbo.yeu_cau_hoan_tien
      WHERE ma_don_hang = @orderId AND nguoi_dung_id = @userId;
      `,
      { orderId, userId, reason: finalReason }
    ));
    if (!request.rows[0]) throw new Error('Không thể lưu yêu cầu hoàn tiền');
    return { ...request.rows[0], sqlServerSynced: isLiveSqlConnected() };
  },
};
