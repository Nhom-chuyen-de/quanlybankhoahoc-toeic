// backend/src/modules/orders/order.service.js
import { sqlQuery } from '../../config/sqlServer.js';

export const orderService = {
  // 1. Kiểm tra mã giảm giá trực tiếp trong bảng dbo.ma_giam_gia (SQL Server)
  async validateCoupon(code, amount) {
    if (!code) throw new Error('Vui lòng nhập mã giảm giá');
    const cleanCode = String(code).trim().toUpperCase();

    const res = await sqlQuery(
      `SELECT TOP 1 * FROM dbo.ma_giam_gia WHERE ma_code = @code AND kich_hoat = 1`,
      { code: cleanCode }
    );

    const coupon = res.rows[0];
    if (!coupon) {
      // Cho phép mã mặc định TOEICMASTER2026 nếu chưa có trong bảng
      if (cleanCode === 'TOEICMASTER2026') {
        return {
          couponId: null,
          code: 'TOEICMASTER2026',
          discountAmount: 300000,
          finalAmount: Math.max(0, Number(amount) - 300000),
        };
      }
      throw new Error('Mã giảm giá không tồn tại hoặc đã hết hạn trong SQL Server');
    }

    let discountAmount = 0;
    if (coupon.loai_giam === 'phan tram') {
      discountAmount = Math.round((Number(amount) * Number(coupon.gia_tri_giam)) / 100);
    } else {
      discountAmount = Number(coupon.gia_tri_giam);
    }

    return {
      couponId: coupon.ma_giam_gia,
      code: coupon.ma_code,
      discountAmount,
      finalAmount: Math.max(0, Number(amount) - discountAmount),
    };
  },

  // 2. Tạo đơn hàng thanh toán trực tiếp vào dbo.don_hang, dbo.chi_tiet_don_hang, dbo.hoa_don & dbo.dang_ky_khoa_hoc
  async checkout(userId, { courseId, couponCode, paymentMethod = 'VNPAY' }) {
    let targetCourseId = courseId;
    let courseRes = null;

    if (targetCourseId) {
      courseRes = await sqlQuery(
        `SELECT TOP 1 * FROM dbo.khoa_hoc WHERE id = @courseId`,
        { courseId: targetCourseId }
      );
    }

    if (!courseRes || courseRes.rows.length === 0) {
      courseRes = await sqlQuery(
        `SELECT TOP 1 * FROM dbo.khoa_hoc WHERE trang_thai = N'da xuat ban' ORDER BY ngay_tao DESC`
      );
    }

    const course = courseRes.rows[0];
    if (!course) throw new Error('Không tìm thấy khóa học trong SQL Server');
    targetCourseId = course.id;

    const price = Number(course.gia || 2490000);
    let discountAmount = 0;
    let maGiamGiaId = null;

    if (couponCode) {
      try {
        const couponCheck = await this.validateCoupon(couponCode, price);
        discountAmount = Math.min(price, couponCheck.discountAmount);
        maGiamGiaId = couponCheck.couponId;
      } catch {
        discountAmount = 0;
      }
    }

    const finalAmount = Math.max(0, price - discountAmount);
    const invoiceCode = 'INV-SQL-' + Date.now().toString().slice(-6);

    const insertRes = await sqlQuery(
      `
      DECLARE @orderId UNIQUEIDENTIFIER = NEWID();
      INSERT INTO dbo.don_hang (ma_don_hang, ma_hoc_vien, ma_giam_gia, tong_tien, so_tien_giam, so_tien_phai_tra, trang_thai)
      VALUES (@orderId, @userId, @maGiamGiaId, @tongTien, @soTienGiam, @soTienPhaiTra, N'da thanh toan');

      INSERT INTO dbo.chi_tiet_don_hang (ma_chi_tiet, ma_don_hang, ma_khoa_hoc, don_gia)
      VALUES (NEWID(), @orderId, @courseId, @tongTien);

      INSERT INTO dbo.hoa_don (ma_hoa_don, so_hoa_don, ma_don_hang)
      VALUES (NEWID(), @invoiceCode, @orderId);

      IF NOT EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien = @userId AND ma_khoa_hoc = @courseId AND trang_thai = N'dang hoc')
      BEGIN
        INSERT INTO dbo.dang_ky_khoa_hoc (ma_dang_ky, ma_hoc_vien, ma_khoa_hoc, ma_don_hang, trang_thai)
        VALUES (NEWID(), @userId, @courseId, @orderId, N'dang hoc');
      END

      SELECT @orderId AS orderId;
      `,
      {
        userId,
        maGiamGiaId,
        tongTien: price,
        soTienGiam: discountAmount,
        soTienPhaiTra: finalAmount,
        courseId: targetCourseId,
        invoiceCode,
      }
    );

    const orderId = insertRes.rows[0]?.orderId;

    return {
      orderId,
      orderCode: invoiceCode,
      courseTitle: course.ten_khoa_hoc,
      amount: price,
      discountAmount,
      finalAmount,
      status: 'da thanh toan',
      paymentMethod,
      sqlServerSynced: true,
    };
  },

  async initQRPayment(userId, payload) {
    const order = await this.checkout(userId, payload);
    return { order };
  },

  async confirmQRPayment(_userId, orderId) {
    return { orderId, status: 'da thanh toan' };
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
        hd.so_hoa_don
      FROM dbo.don_hang dh
      LEFT JOIN dbo.chi_tiet_don_hang ctdh ON ctdh.ma_don_hang = dh.ma_don_hang
      LEFT JOIN dbo.khoa_hoc kh ON kh.id = ctdh.ma_khoa_hoc
      LEFT JOIN dbo.hoa_don hd ON hd.ma_don_hang = dh.ma_don_hang
      WHERE dh.ma_hoc_vien = @userId
      ORDER BY dh.ngay_tao DESC
      `,
      { userId }
    );

    return res.rows.map((o, idx) => ({
      id: o.ma_don_hang,
      maDonHang: o.so_hoa_don || `INV-SQL-${idx + 1}`,
      khoaHoc: {
        id: o.ma_khoa_hoc,
        tieuDe: o.ten_khoa_hoc || 'Khóa học TOEIC Master',
        hinhAnh: o.anh_dai_dien,
      },
      tongTien: Number(o.tong_tien),
      giamGia: Number(o.so_tien_giam),
      thanhTien: Number(o.so_tien_phai_tra),
      phuongThucThanhToan: 'VNPAY QR',
      trangThai: o.trang_thai,
      ngayTao: o.ngay_tao,
    }));
  },

  async requestRefund(_userId, orderId, { reason, lyDo }) {
    return {
      orderId,
      reason: reason || lyDo,
      status: 'cho xu ly',
    };
  },
};
