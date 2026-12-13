// backend/src/modules/orders/order.service.js
import crypto from 'crypto';
import { SePayPgClient } from 'sepay-pg-node';
import { ENV } from '../../config/env.js';
import { sqlQuery, withTransaction, isLiveSqlConnected } from '../../config/sqlServer.js';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SEPAY_BANK_CACHE_TTL_MS = 2500;
let sepayBankTxCache = { fetchedAt: 0, token: '', accountNumber: '', transactions: null, inflight: null };

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

export function buildTransferContent(orderId) {
  const prefix = String(ENV.PAYMENT?.memoPrefix || 'TOEIC').replace(/[^A-Z0-9]/gi, '').toUpperCase() || 'TOEIC';
  const cleanHex = String(orderId || '').replace(/-/g, '').toUpperCase();
  return `${prefix}${cleanHex.slice(0, 12)}`;
}

export function resolveRequiredTransferAmount(amount) {
  const roundedOrderAmount = Math.max(0, Math.round(Number(amount || 0)));
  if (ENV.NODE_ENV === 'production' || ENV.PAYMENT?.sepayEnv === 'production') {
    return roundedOrderAmount;
  }
  const testAmount = Math.max(0, Math.round(Number(ENV.PAYMENT?.testTransferAmount || 0)));
  if (testAmount > 0 && roundedOrderAmount > testAmount) {
    return testAmount;
  }
  return roundedOrderAmount;
}

export function buildPaymentInfo(orderId, amount) {
  const bankCode = ENV.PAYMENT?.bankCode || 'TPB';
  const bankName = ENV.PAYMENT?.bankName || 'TPBank';
  const accountNumberDisplay = ENV.PAYMENT?.accountNumber || '00003720908';
  const accountNumber = accountNumberDisplay.replace(/\s+/g, '');
  const accountName = ENV.PAYMENT?.accountName || 'NGUYEN THANH DAT';
  const staticQrUrl = ENV.PAYMENT?.staticQrUrl || '/tpbank-qr.png';
  const orderAmount = Math.max(0, Math.round(Number(amount || 0)));
  const roundedAmount = resolveRequiredTransferAmount(orderAmount);
  const transferContent = buildTransferContent(orderId);
  const qrImageUrl = `https://img.vietqr.io/image/${encodeURIComponent(bankCode)}-${encodeURIComponent(accountNumber)}-compact2.png?amount=${roundedAmount}&addInfo=${encodeURIComponent(transferContent)}&accountName=${encodeURIComponent(accountName)}`;

  return {
    bankCode,
    bankName,
    accountNumber,
    accountNumberDisplay,
    accountName,
    amount: roundedAmount,
    orderAmount,
    isTestAmount: roundedAmount < orderAmount,
    transferContent,
    qrImageUrl,
    staticQrUrl,
  };
}

export function getSepayPgClient() {
  const merchantId = ENV.PAYMENT?.sepayMerchantId;
  const secretKey = ENV.PAYMENT?.sepaySecretKey;
  if (!merchantId || !secretKey) return null;
  return new SePayPgClient({
    env: ENV.PAYMENT?.sepayEnv === 'production' ? 'production' : 'sandbox',
    merchant_id: merchantId,
    secret_key: secretKey,
  });
}

export function buildSepayPgCheckout(orderId, { amount, courseTitle, returnPath = '/store' } = {}) {
  const client = getSepayPgClient();
  if (!client) return null;
  const invoiceNumber = buildTransferContent(orderId);
  const roundedAmount = resolveRequiredTransferAmount(amount);
  if (roundedAmount <= 0) return null;

  const baseUrl = String(ENV.FRONTEND_URL || 'http://localhost:5173')
    .split(',')[0]
    .trim()
    .replace(/\/+$/, '');
  const safeReturnPath =
    typeof returnPath === 'string' && /^\/(?!\/)[^\s?]*$/.test(returnPath.trim())
      ? returnPath.trim()
      : '/store';
  const cleanDescription =
    String(courseTitle || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80) || invoiceNumber;

  const checkoutUrl = client.checkout.initCheckoutUrl();
  const fields = client.checkout.initOneTimePaymentFields({
    operation: 'PURCHASE',
    payment_method: 'BANK_TRANSFER',
    order_invoice_number: invoiceNumber,
    order_amount: roundedAmount,
    currency: 'VND',
    order_description: `Thanh toan ${cleanDescription}`,
    success_url: `${baseUrl}${safeReturnPath}?payment=success&orderId=${encodeURIComponent(orderId)}`,
    error_url: `${baseUrl}${safeReturnPath}?payment=error&orderId=${encodeURIComponent(orderId)}`,
    cancel_url: `${baseUrl}${safeReturnPath}?payment=cancel&orderId=${encodeURIComponent(orderId)}`,
  });

  return {
    enabled: true,
    env: ENV.PAYMENT?.sepayEnv === 'production' ? 'production' : 'sandbox',
    checkoutUrl,
    fields,
  };
}

function timingSafeSecretEqual(provided, expected) {
  if (!provided || !expected) return false;
  const hashA = crypto.createHash('sha256').update(String(provided), 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(String(expected), 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function extractIncomingWebhookSecret(headers = {}) {
  const normalized = {};
  for (const [k, v] of Object.entries(headers || {})) {
    normalized[String(k).toLowerCase()] = Array.isArray(v) ? v[0] : v;
  }
  if (normalized['x-secret-key']) return String(normalized['x-secret-key']).trim();
  const authHeader = String(normalized.authorization || '').trim();
  const authMatch = authHeader.match(/^(?:Apikey|Bearer)\s+(.+)$/i);
  if (authMatch?.[1]) return authMatch[1].trim();
  if (normalized['x-webhook-secret']) return String(normalized['x-webhook-secret']).trim();
  if (normalized['secure-token']) return String(normalized['secure-token']).trim();
  return '';
}

async function confirmOrderByHexPrefix({ hexPrefix, gatewayTransId, receivedAmount }) {
  const isProductionMode = ENV.NODE_ENV === 'production' || ENV.PAYMENT?.sepayEnv === 'production';
  const testTransferAmount = isProductionMode
    ? 0
    : Math.max(0, Math.round(Number(ENV.PAYMENT?.testTransferAmount || 0)));
  const confirmRes = await withTransaction((txQuery) =>
    txQuery(
      `
      /* WEBHOOK_CONFIRM_ORDER */
      DECLARE @orderId UNIQUEIDENTIFIER;
      DECLARE @orderStatus NVARCHAR(30);
      DECLARE @expectedAmount DECIMAL(12,2);
      DECLARE @requiredAmount DECIMAL(12,2);
      DECLARE @couponId UNIQUEIDENTIFIER;

      SELECT TOP 1
        @orderId = dh.ma_don_hang,
        @orderStatus = dh.trang_thai,
        @expectedAmount = dh.so_tien_phai_tra,
        @couponId = dh.ma_giam_gia
      FROM dbo.don_hang dh WITH (UPDLOCK, HOLDLOCK)
      WHERE REPLACE(CONVERT(NVARCHAR(36), dh.ma_don_hang), '-', '') LIKE @hexPrefix + '%'
      ORDER BY dh.ngay_tao DESC;

      SET @requiredAmount = CASE
        WHEN @testTransferAmount > 0 AND @expectedAmount > @testTransferAmount THEN @testTransferAmount
        ELSE @expectedAmount
      END;

      IF @orderId IS NULL
      BEGIN
        SELECT N'not_found' AS resultStatus, NULL AS orderId, NULL AS expectedAmount;
      END
      ELSE IF EXISTS (
        SELECT 1 FROM dbo.thanh_toan
        WHERE ma_giao_dich_cong = @gatewayTransId
          AND trang_thai = N'thanh cong'
          AND ma_don_hang = @orderId
      ) OR @orderStatus IN (N'da thanh toan', N'paid')
      BEGIN
        SELECT N'already_paid' AS resultStatus, @orderId AS orderId, @expectedAmount AS expectedAmount;
      END
      ELSE IF EXISTS (
        SELECT 1 FROM dbo.thanh_toan
        WHERE ma_giao_dich_cong = @gatewayTransId
          AND trang_thai = N'thanh cong'
          AND ma_don_hang <> @orderId
      )
      BEGIN
        SELECT N'duplicate_transaction_id' AS resultStatus, @orderId AS orderId, @expectedAmount AS expectedAmount;
      END
      ELSE IF @orderStatus NOT IN (N'cho thanh toan', N'pending')
      BEGIN
        SELECT N'invalid_status' AS resultStatus, @orderId AS orderId, @expectedAmount AS expectedAmount;
      END
      ELSE IF @receivedAmount < @requiredAmount
      BEGIN
        SELECT N'insufficient_amount' AS resultStatus, @orderId AS orderId, @requiredAmount AS expectedAmount;
      END
      ELSE
      BEGIN
        IF EXISTS (SELECT 1 FROM dbo.thanh_toan WHERE ma_don_hang = @orderId)
        BEGIN
          UPDATE dbo.thanh_toan
          SET trang_thai = N'thanh cong',
              ma_giao_dich_cong = @gatewayTransId,
              thoi_gian_xac_nhan = SYSDATETIME()
          WHERE ma_don_hang = @orderId;
        END
        ELSE
        BEGIN
          DECLARE @fallbackCong UNIQUEIDENTIFIER = (
            SELECT TOP 1 ma_cong FROM dbo.cong_thanh_toan WHERE kich_hoat = 1 ORDER BY ngay_tao ASC
          );
          IF @fallbackCong IS NOT NULL
          BEGIN
            INSERT INTO dbo.thanh_toan (ma_thanh_toan, ma_don_hang, ma_cong, so_tien, ma_giao_dich_cong, trang_thai, thoi_gian_xac_nhan)
            VALUES (NEWID(), @orderId, @fallbackCong, @expectedAmount, @gatewayTransId, N'thanh cong', SYSDATETIME());
          END;
        END;

        UPDATE dbo.don_hang
        SET trang_thai = N'da thanh toan',
            ngay_cap_nhat = SYSDATETIME()
        WHERE ma_don_hang = @orderId;

        IF @couponId IS NOT NULL AND OBJECT_ID(N'dbo.trg_don_hang_ma_giam_gia', N'TR') IS NULL
        BEGIN
          UPDATE dbo.ma_giam_gia
          SET so_luot_da_dung = ISNULL(so_luot_da_dung, 0) + 1
          WHERE ma_giam_gia = @couponId
            AND (so_luong_toi_da IS NULL OR ISNULL(so_luot_da_dung, 0) < so_luong_toi_da);
        END;

        UPDATE dk
        SET dk.trang_thai = N'dang hoc',
            dk.ma_don_hang = @orderId,
            dk.ngay_bat_dau = SYSDATETIME(),
            dk.ngay_het_han = CASE
              WHEN kh.so_ngay_truy_cap IS NOT NULL THEN DATEADD(DAY, kh.so_ngay_truy_cap, SYSDATETIME())
              ELSE NULL
            END
        FROM dbo.dang_ky_khoa_hoc dk
        JOIN dbo.don_hang dh ON dh.ma_hoc_vien = dk.ma_hoc_vien AND dh.ma_don_hang = @orderId
        JOIN dbo.chi_tiet_don_hang ct ON ct.ma_don_hang = dh.ma_don_hang AND ct.ma_khoa_hoc = dk.ma_khoa_hoc
        JOIN dbo.khoa_hoc kh ON kh.id = ct.ma_khoa_hoc
        WHERE dk.trang_thai NOT IN (N'dang hoc', N'hoan thanh')
           OR (dk.trang_thai = N'dang hoc' AND dk.ngay_het_han IS NOT NULL AND dk.ngay_het_han < SYSDATETIME());

        INSERT INTO dbo.dang_ky_khoa_hoc (ma_dang_ky, ma_hoc_vien, ma_khoa_hoc, ma_don_hang, ngay_bat_dau, ngay_het_han, trang_thai)
        SELECT NEWID(), dh.ma_hoc_vien, ct.ma_khoa_hoc, dh.ma_don_hang, SYSDATETIME(),
               CASE WHEN kh.so_ngay_truy_cap IS NOT NULL THEN DATEADD(DAY, kh.so_ngay_truy_cap, SYSDATETIME()) ELSE NULL END,
               N'dang hoc'
        FROM dbo.don_hang dh
        JOIN dbo.chi_tiet_don_hang ct ON ct.ma_don_hang = dh.ma_don_hang
        JOIN dbo.khoa_hoc kh ON kh.id = ct.ma_khoa_hoc
        WHERE dh.ma_don_hang = @orderId
          AND NOT EXISTS (
            SELECT 1 FROM dbo.dang_ky_khoa_hoc dk
            WHERE dk.ma_hoc_vien = dh.ma_hoc_vien AND dk.ma_khoa_hoc = ct.ma_khoa_hoc
          );

        INSERT INTO dbo.ghi_danh (lop_hoc_id, hoc_vien_id, trang_thai)
        SELECT TOP 1 lh.id, dh.ma_hoc_vien, N'dang hoc'
        FROM dbo.don_hang dh
        JOIN dbo.chi_tiet_don_hang ct ON ct.ma_don_hang = dh.ma_don_hang
        JOIN dbo.lop_hoc lh ON lh.khoa_hoc_id = ct.ma_khoa_hoc
        WHERE dh.ma_don_hang = @orderId
          AND lh.trang_thai IN (N'sap dien ra', N'dang dien ra')
          AND (
            lh.si_so_toi_da IS NULL
            OR (
              SELECT COUNT(*) FROM dbo.ghi_danh g
              WHERE g.lop_hoc_id = lh.id AND g.trang_thai = N'dang hoc'
            ) < lh.si_so_toi_da
          )
          AND NOT EXISTS (
            SELECT 1 FROM dbo.ghi_danh g2
            WHERE g2.lop_hoc_id = lh.id AND g2.hoc_vien_id = dh.ma_hoc_vien
          )
        ORDER BY lh.ngay_bat_dau ASC;

        SELECT N'confirmed' AS resultStatus, @orderId AS orderId, @expectedAmount AS expectedAmount;
      END;
      `,
      { hexPrefix, gatewayTransId, receivedAmount, testTransferAmount }
    )
  );
  return confirmRes.rows[0] || null;
}

function normalizeBankDigits(account) {
  return String(account || '').replace(/\D/g, '').replace(/^0+(?=\d)/, '');
}

function extractOrderHexPrefix(text) {
  const raw = String(text || '');
  const prefix = String(ENV.PAYMENT?.memoPrefix || 'TOEIC').replace(/[^A-Z0-9]/gi, '').toUpperCase() || 'TOEIC';
  const memoRegex = new RegExp(`${prefix}[\\s\\-_:]*([0-9a-f]{12,32})`, 'i');
  const memoMatch = raw.match(memoRegex);
  if (memoMatch?.[1]) {
    return memoMatch[1].slice(0, 12).toLowerCase();
  }
  const uuidMatch = raw.match(UUID_PATTERN);
  if (uuidMatch?.[0]) {
    return uuidMatch[0].replace(/-/g, '').toLowerCase();
  }
  return null;
}

function normalizeWebhookTransactions(body) {
  if (!body || typeof body !== 'object') return [];
  if (Array.isArray(body.data)) return body.data;
  if (body.data && typeof body.data === 'object') return [body.data];
  return [body];
}

export const orderService = {
  // 1. Kiểm tra mã giảm giá trực tiếp trong bảng dbo.ma_giam_gia (SQL Server)
  async validateCoupon(code, amount, courseId = null) {
    if (!code) throw new Error('Vui lòng nhập mã giảm giá');
    const cleanCode = String(code).trim().toUpperCase();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      throw new Error('Giá trị đơn hàng không hợp lệ');
    }
    const targetCourseId = courseId && UUID_PATTERN.test(String(courseId)) ? String(courseId) : null;

    const res = await sqlQuery(
      `SELECT TOP 1 * FROM dbo.ma_giam_gia
       WHERE UPPER(ma_code) = @code AND kich_hoat = 1
         AND (ngay_bat_dau IS NULL OR ngay_bat_dau <= SYSDATETIME())
         AND (ngay_ket_thuc IS NULL OR ngay_ket_thuc >= SYSDATETIME())
         AND (so_luong_toi_da IS NULL OR ISNULL(so_luot_da_dung, 0) < so_luong_toi_da)`,
      { code: cleanCode, courseId: targetCourseId }
    );

    const coupon = res.rows[0];
    if (!coupon) {
      throw new Error('Mã giảm giá không tồn tại hoặc đã hết hạn');
    }
    if (
      coupon.ma_khoa_hoc &&
      (!targetCourseId || String(coupon.ma_khoa_hoc).toLowerCase() !== targetCourseId.toLowerCase())
    ) {
      throw new Error('Mã giảm giá này chỉ áp dụng cho khóa học khác');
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
      applicableCourseId: coupon.ma_khoa_hoc || targetCourseId,
      discountAmount,
      finalAmount: Math.max(0, numericAmount - discountAmount),
    };
  },

  async validateCouponForCart({ code, amount, courseId = null, courses = null } = {}) {
    if (Array.isArray(courses) && courses.length > 0) {
      const validItems = courses
        .filter((item) => item && typeof item.id === 'string' && UUID_PATTERN.test(item.id) && Number(item.price) > 0)
        .sort((a, b) => Number(b.price) - Number(a.price));
      if (validItems.length === 0) {
        throw new Error('Giỏ hàng không có khóa học hợp lệ để áp dụng mã giảm giá');
      }
      let lastCourseMismatchErr = null;
      for (const item of validItems) {
        try {
          const result = await this.validateCoupon(code, Number(item.price), item.id);
          return {
            ...result,
            targetCourseId: item.id,
          };
        } catch (err) {
          if (String(err.message || '').includes('khóa học khác')) {
            lastCourseMismatchErr = err;
            continue;
          }
          throw err;
        }
      }
      throw lastCourseMismatchErr || new Error('Mã giảm giá không áp dụng cho các khóa học trong giỏ hàng');
    }
    const result = await this.validateCoupon(code, amount, courseId);
    return {
      ...result,
      targetCourseId: courseId || result.applicableCourseId || null,
    };
  },

  // 2. Tạo đơn hàng thanh toán trong Transaction chuẩn (dbo.don_hang, dbo.chi_tiet_don_hang, dbo.hoa_don & dbo.dang_ky_khoa_hoc)
  async checkout(userId, { courseId, couponCode, paymentMethod = 'VNPAY', returnPath = '/store' } = {}) {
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
      `SELECT TOP 1 * FROM dbo.khoa_hoc
       WHERE id = @courseId
         AND trang_thai = N'da xuat ban'
         AND ISNULL(trang_thai_duyet, N'da duyet') = N'da duyet'`,
      { courseId: targetCourseId }
    );

    const course = courseRes.rows[0];
    if (!course) throw new Error('Không tìm thấy khóa học đã xuất bản');
    targetCourseId = course.id;

    const existingEnrollment = await sqlQuery(
      `SELECT TOP 1 ma_dang_ky FROM dbo.dang_ky_khoa_hoc
       WHERE ma_hoc_vien = @userId AND ma_khoa_hoc = @courseId
         AND (
           trang_thai = N'hoan thanh'
           OR (trang_thai = N'dang hoc' AND (ngay_het_han IS NULL OR ngay_het_han >= SYSDATETIME()))
         )`,
      { userId, courseId: targetCourseId }
    );
    if (existingEnrollment.rows.length > 0) throw new Error('Bạn đã đăng ký khóa học này');

    const price = Number(course.gia);
    if (!Number.isFinite(price) || price <= 0) throw new Error('Giá khóa học không hợp lệ');
    let discountAmount = 0;
    let maGiamGiaId = null;

    if (couponCode) {
      const couponCheck = await this.validateCoupon(couponCode, price, targetCourseId);
      discountAmount = couponCheck.discountAmount;
      maGiamGiaId = couponCheck.couponId;
    }

    const finalAmount = Math.max(0, price - discountAmount);
    if (finalAmount <= 0) {
      throw createHttpError(
        400,
        'Số tiền thanh toán phải lớn hơn 0đ. Vui lòng chọn mã giảm giá có mức giảm nhỏ hơn học phí.'
      );
    }
    const insertRes = await withTransaction(async (txQuery) => {
      return txQuery(
        `
        IF EXISTS (
          SELECT 1 FROM dbo.dang_ky_khoa_hoc WITH (UPDLOCK, HOLDLOCK)
          WHERE ma_hoc_vien = @userId AND ma_khoa_hoc = @courseId
            AND (
              trang_thai = N'hoan thanh'
              OR (trang_thai = N'dang hoc' AND (ngay_het_han IS NULL OR ngay_het_han >= SYSDATETIME()))
            )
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
          IF NOT EXISTS (
            SELECT 1 FROM dbo.ma_giam_gia WITH (UPDLOCK, HOLDLOCK)
            WHERE ma_giam_gia = @maGiamGiaId
              AND kich_hoat = 1
              AND (ngay_bat_dau IS NULL OR ngay_bat_dau <= SYSDATETIME())
              AND (ngay_ket_thuc IS NULL OR ngay_ket_thuc >= SYSDATETIME())
              AND (so_luong_toi_da IS NULL OR ISNULL(so_luot_da_dung, 0) < so_luong_toi_da)
              AND (ma_khoa_hoc IS NULL OR ma_khoa_hoc = @courseId)
          )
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
              OR (
                @paymentMethod = N'BANK'
                AND (
                  UPPER(ten_cong) LIKE N'%NGAN HANG%'
                  OR UPPER(ten_cong) LIKE N'%NGÂN HÀNG%'
                  OR UPPER(ten_cong) LIKE N'%BANK%'
                  OR UPPER(ten_cong) LIKE N'%CHUYỂN KHOẢN%'
                  OR UPPER(ten_cong) LIKE N'%SEPAY%'
                  OR UPPER(ten_cong) LIKE N'%VIETQR%'
                  OR ten_cong LIKE N'%Chuyển khoản%'
                )
              )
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

    const paymentInfo = buildPaymentInfo(orderId, finalAmount);
    const sepayCheckout = buildSepayPgCheckout(orderId, {
      amount: finalAmount,
      courseTitle: course.ten_khoa_hoc,
      returnPath,
    });

    return {
      orderId,
      orderCode: orderId,
      courseTitle: course.ten_khoa_hoc,
      amount: price,
      discountAmount,
      finalAmount,
      status: 'pending',
      paid: false,
      paymentMethod: normalizedPaymentMethod,
      paymentVerified: false,
      transferContent: paymentInfo.transferContent,
      paymentInfo,
      sepayCheckout,
      sqlServerSynced: isLiveSqlConnected(),
    };
  },

  async initQRPayment(userId, payload = {}) {
    const targetCourseId = payload?.courseId;
    if (!targetCourseId || typeof targetCourseId !== 'string' || !UUID_PATTERN.test(targetCourseId)) {
      throw createHttpError(400, 'Mã khóa học không hợp lệ. Vui lòng chọn khóa học từ danh sách đang mở bán.');
    }

    const existingEnrollment = await sqlQuery(
      `SELECT TOP 1 ma_dang_ky FROM dbo.dang_ky_khoa_hoc
       WHERE ma_hoc_vien = @userId AND ma_khoa_hoc = @courseId
         AND (
           trang_thai = N'hoan thanh'
           OR (trang_thai = N'dang hoc' AND (ngay_het_han IS NULL OR ngay_het_han >= SYSDATETIME()))
         )`,
      { userId, courseId: targetCourseId }
    );
    if (existingEnrollment.rows.length > 0) {
      throw createHttpError(400, 'Bạn đã đăng ký khóa học này');
    }

    const pendingRes = await sqlQuery(
      `
      /* FIND_PENDING_ORDER_FOR_COURSE */
      SELECT TOP 1
        dh.ma_don_hang,
        dh.ma_giam_gia,
        dh.tong_tien,
        dh.so_tien_giam,
        dh.so_tien_phai_tra,
        dh.trang_thai,
        kh.ten_khoa_hoc,
        mg.ma_code
      FROM dbo.don_hang dh
      JOIN dbo.chi_tiet_don_hang ctdh ON ctdh.ma_don_hang = dh.ma_don_hang
      JOIN dbo.khoa_hoc kh ON kh.id = ctdh.ma_khoa_hoc
      LEFT JOIN dbo.ma_giam_gia mg ON mg.ma_giam_gia = dh.ma_giam_gia
      WHERE dh.ma_hoc_vien = @userId
        AND ctdh.ma_khoa_hoc = @courseId
        AND dh.trang_thai IN (N'cho thanh toan', N'pending')
      ORDER BY dh.ngay_tao DESC
      `,
      { userId, courseId: targetCourseId }
    );

    const requestedCoupon = payload?.couponCode ? String(payload.couponCode).trim().toUpperCase() : '';
    const existingOrder = pendingRes.rows[0];
    if (existingOrder) {
      const existingCoupon = String(existingOrder.ma_code || '').trim().toUpperCase();
      if (requestedCoupon && requestedCoupon !== existingCoupon) {
        // Kiểm tra mã mới hợp lệ trước khi hủy đơn chờ cũ
        await this.validateCoupon(requestedCoupon, Number(existingOrder.tong_tien || 0), targetCourseId);
        await this.cancelOrder(userId, existingOrder.ma_don_hang);
      } else {
        const finalAmount = Number(existingOrder.so_tien_phai_tra || 0);
        const paymentInfo = buildPaymentInfo(existingOrder.ma_don_hang, finalAmount);
        const sepayCheckout = buildSepayPgCheckout(existingOrder.ma_don_hang, {
          amount: finalAmount,
          courseTitle: existingOrder.ten_khoa_hoc,
          returnPath: payload?.returnPath,
        });
        return {
          reused: true,
          order: {
            orderId: existingOrder.ma_don_hang,
            orderCode: existingOrder.ma_don_hang,
            courseTitle: existingOrder.ten_khoa_hoc,
            amount: Number(existingOrder.tong_tien || 0),
            discountAmount: Number(existingOrder.so_tien_giam || 0),
            finalAmount,
            status: 'pending',
            paid: false,
            paymentMethod: String(payload?.paymentMethod || 'BANK').toUpperCase(),
            paymentVerified: false,
            transferContent: paymentInfo.transferContent,
            paymentInfo,
            sepayCheckout,
            sqlServerSynced: isLiveSqlConnected(),
          },
        };
      }
    }

    const order = await this.checkout(userId, {
      ...payload,
      paymentMethod: payload?.paymentMethod || 'BANK',
    });
    return { reused: false, order };
  },

  async syncOrderWithSepayBankApi(orderId, expectedAmount) {
    const apiToken = ENV.PAYMENT?.sepayApiToken;
    if (!apiToken) return false;

    const targetHexPrefix = String(orderId || '').replace(/-/g, '').toLowerCase();
    if (!targetHexPrefix) return false;

    const accountNumber = String(ENV.PAYMENT?.accountNumber || '').replace(/\s+/g, '');
    const expectedAccountDigits = normalizeBankDigits(accountNumber);
    const requiredAmount = resolveRequiredTransferAmount(expectedAmount);

    try {
      const now = Date.now();
      let transactions = null;

      if (
        sepayBankTxCache.transactions &&
        sepayBankTxCache.token === apiToken &&
        sepayBankTxCache.accountNumber === accountNumber &&
        now - sepayBankTxCache.fetchedAt < SEPAY_BANK_CACHE_TTL_MS
      ) {
        transactions = sepayBankTxCache.transactions;
      } else {
        if (!sepayBankTxCache.inflight || sepayBankTxCache.token !== apiToken) {
          const url = new URL('https://my.sepay.vn/userapi/transactions/list');
          if (accountNumber) url.searchParams.set('account_number', accountNumber);
          url.searchParams.set('limit', '20');

          sepayBankTxCache = {
            fetchedAt: 0,
            token: apiToken,
            accountNumber,
            transactions: null,
            inflight: fetch(url.toString(), {
              method: 'GET',
              headers: {
                Authorization: `Bearer ${apiToken}`,
                'Content-Type': 'application/json',
              },
              signal: AbortSignal.timeout(3500),
            })
              .then(async (resp) => {
                if (!resp.ok) return null;
                const payload = await resp.json().catch(() => null);
                const list = Array.isArray(payload?.transactions)
                  ? payload.transactions
                  : Array.isArray(payload?.data)
                    ? payload.data
                    : [];
                sepayBankTxCache = {
                  fetchedAt: Date.now(),
                  token: apiToken,
                  accountNumber,
                  transactions: list,
                  inflight: null,
                };
                return list;
              })
              .catch(() => null)
              .finally(() => {
                sepayBankTxCache.inflight = null;
              }),
          };
        }
        transactions = await sepayBankTxCache.inflight;
      }

      if (!Array.isArray(transactions) || transactions.length === 0) return false;

      for (const tx of transactions) {
        if (!tx || typeof tx !== 'object') continue;
        const incomingAmount = Number(tx.amount_in ?? tx.transferAmount ?? tx.amount ?? 0);
        if (!Number.isFinite(incomingAmount) || incomingAmount < requiredAmount) continue;

        const txAccount = tx.account_number ?? tx.accountNumber ?? '';
        if (txAccount && expectedAccountDigits && normalizeBankDigits(txAccount) !== expectedAccountDigits) {
          continue;
        }

        const memoText = [tx.transaction_content, tx.content, tx.description, tx.code]
          .filter(Boolean)
          .join(' ');
        const matchedPrefix = extractOrderHexPrefix(memoText);
        if (!matchedPrefix) continue;

        const isSameOrder =
          targetHexPrefix.startsWith(matchedPrefix) || matchedPrefix.startsWith(targetHexPrefix.slice(0, 12));
        if (!isSameOrder) continue;

        const gatewayTransId =
          String(tx.reference_number || tx.referenceCode || tx.id || '').trim() ||
          `SEPAYAPI-${Date.now()}`;

        const outcome = await confirmOrderByHexPrefix({
          hexPrefix: matchedPrefix,
          gatewayTransId,
          receivedAmount: incomingAmount,
        });
        if (outcome && ['confirmed', 'already_paid'].includes(outcome.resultStatus)) {
          return true;
        }
      }
      return false;
    } catch {
      return false;
    }
  },

  async syncOrderWithSepayPg(orderId, expectedAmount) {
    const client = getSepayPgClient();
    if (!client) return false;
    let timer;
    try {
      const invoiceNumber = buildTransferContent(orderId);
      const resp = await Promise.race([
        client.order.retrieve(invoiceNumber),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('SEPAY_SYNC_TIMEOUT')), 3500);
        }),
      ]);
      const orderData = resp?.data?.data || resp?.data || {};
      const orderStatus = String(orderData.order_status || '').toUpperCase();
      const currency = String(orderData.order_currency || 'VND').toUpperCase();
      const paidAmount = Number(orderData.order_amount ?? 0);

      if (orderStatus !== 'CAPTURED' || currency !== 'VND' || paidAmount < resolveRequiredTransferAmount(expectedAmount)) {
        return false;
      }

      const outcome = await confirmOrderByHexPrefix({
        hexPrefix: String(orderId).replace(/-/g, '').toLowerCase(),
        gatewayTransId: String(orderData.order_id || orderData.id || `SEPAYPG-${invoiceNumber}`),
        receivedAmount: paidAmount,
      });
      return Boolean(outcome && ['confirmed', 'already_paid'].includes(outcome.resultStatus));
    } catch {
      return false;
    } finally {
      if (timer) clearTimeout(timer);
    }
  },

  async getOrderPaymentStatus(userId, orderId, { sync = false } = {}) {
    if (!orderId || typeof orderId !== 'string' || !UUID_PATTERN.test(orderId)) {
      throw createHttpError(400, 'Mã đơn hàng không hợp lệ');
    }

    const fetchStatusRow = async () => {
      const res = await sqlQuery(
        `
        /* ORDER_PAYMENT_STATUS */
        SELECT TOP 1
          dh.ma_don_hang,
          dh.tong_tien,
          dh.so_tien_giam,
          dh.so_tien_phai_tra,
          dh.trang_thai,
          dh.ngay_tao,
          ctdh.ma_khoa_hoc,
          kh.ten_khoa_hoc,
          tt.ma_giao_dich_cong,
          tt.thoi_gian_xac_nhan,
          dk.trang_thai AS trang_thai_dang_ky
        FROM dbo.don_hang dh
        LEFT JOIN dbo.chi_tiet_don_hang ctdh ON ctdh.ma_don_hang = dh.ma_don_hang
        LEFT JOIN dbo.khoa_hoc kh ON kh.id = ctdh.ma_khoa_hoc
        LEFT JOIN dbo.thanh_toan tt ON tt.ma_don_hang = dh.ma_don_hang
        LEFT JOIN dbo.dang_ky_khoa_hoc dk
          ON dk.ma_hoc_vien = dh.ma_hoc_vien
         AND dk.ma_khoa_hoc = ctdh.ma_khoa_hoc
         AND dk.trang_thai IN (N'dang hoc', N'hoan thanh')
        WHERE dh.ma_don_hang = @orderId
          AND dh.ma_hoc_vien = @userId
        `,
        { orderId, userId }
      );
      return res.rows[0] || null;
    };

    let row = await fetchStatusRow();
    if (!row) {
      throw createHttpError(404, 'Không tìm thấy đơn hàng');
    }

    if (
      sync &&
      ['cho thanh toan', 'pending'].includes(String(row.trang_thai || '').toLowerCase())
    ) {
      const synced =
        (await this.syncOrderWithSepayBankApi(row.ma_don_hang, row.so_tien_phai_tra)) ||
        (await this.syncOrderWithSepayPg(row.ma_don_hang, row.so_tien_phai_tra));
      if (synced) {
        row = (await fetchStatusRow()) || row;
      }
    }

    const rawStatus = String(row.trang_thai || '').toLowerCase();
    const paid = ['da thanh toan', 'paid'].includes(rawStatus);
    const unlocked = ['dang hoc', 'hoan thanh'].includes(String(row.trang_thai_dang_ky || '').toLowerCase());
    const finalAmount = Number(row.so_tien_phai_tra || 0);
    const status = paid
      ? 'paid'
      : rawStatus === 'da huy'
        ? 'cancelled'
        : rawStatus === 'that bai'
          ? 'failed'
          : 'pending';

    return {
      orderId: row.ma_don_hang,
      courseId: row.ma_khoa_hoc,
      courseTitle: row.ten_khoa_hoc || null,
      amount: Number(row.tong_tien || 0),
      discountAmount: Number(row.so_tien_giam || 0),
      finalAmount,
      status,
      rawStatus: row.trang_thai,
      paid,
      unlocked,
      transactionCode: row.ma_giao_dich_cong || null,
      paidAt: row.thoi_gian_xac_nhan || null,
      paymentInfo: buildPaymentInfo(row.ma_don_hang, finalAmount),
      sepayCheckout: buildSepayPgCheckout(row.ma_don_hang, {
        amount: finalAmount,
        courseTitle: row.ten_khoa_hoc,
      }),
    };
  },

  async confirmQRPayment(userId, orderId) {
    const statusInfo = await this.getOrderPaymentStatus(userId, orderId, { sync: true });
    if (statusInfo.paid && statusInfo.unlocked) {
      return statusInfo;
    }
    throw createHttpError(
      409,
      'Hệ thống chưa nhận được xác nhận chuyển khoản từ ngân hàng/cổng SePay; đơn hàng vẫn đang chờ thanh toán.'
    );
  },

  async notifyOrderPaid(userId, orderId) {
    if (!orderId || typeof orderId !== 'string' || !UUID_PATTERN.test(orderId)) {
      throw createHttpError(400, 'Mã đơn hàng không hợp lệ');
    }

    const orderRes = await sqlQuery(
      `
      SELECT TOP 1
        dh.ma_don_hang,
        dh.so_tien_phai_tra,
        dh.trang_thai,
        nd.ho_ten,
        nd.email,
        kh.ten_khoa_hoc
      FROM dbo.don_hang dh
      JOIN dbo.nguoi_dung nd ON nd.id = dh.ma_hoc_vien
      LEFT JOIN dbo.chi_tiet_don_hang ctdh ON ctdh.ma_don_hang = dh.ma_don_hang
      LEFT JOIN dbo.khoa_hoc kh ON kh.id = ctdh.ma_khoa_hoc
      WHERE dh.ma_don_hang = @orderId AND dh.ma_hoc_vien = @userId
      `,
      { orderId, userId }
    );
    const order = orderRes.rows[0];
    if (!order) {
      throw createHttpError(404, 'Không tìm thấy đơn hàng');
    }
    const rawStatus = String(order.trang_thai || '').toLowerCase();
    if (['da thanh toan', 'paid'].includes(rawStatus)) {
      return { notified: false, alreadyPaid: true, orderId };
    }
    if (!['cho thanh toan', 'pending'].includes(rawStatus)) {
      throw createHttpError(400, 'Đơn hàng không còn ở trạng thái chờ thanh toán');
    }

    const transferContent = buildTransferContent(orderId);
    const amountFormatted = `${Math.round(Number(order.so_tien_phai_tra || 0)).toLocaleString('vi-VN')} ₫`;
    const title = `Yêu cầu duyệt thanh toán: ${transferContent}`;
    const content = `Học viên ${order.ho_ten || 'Học viên'} (${order.email || ''}) đã bấm "Tôi đã thanh toán" ${amountFormatted} cho khóa học "${order.ten_khoa_hoc || 'Khóa học'}". Nội dung CK: ${transferContent}. Vui lòng kiểm tra và xác nhận tại /admin/thanh-toan.`;

    await sqlQuery(
      `
      INSERT INTO dbo.thong_bao (nguoi_dung_id, tieu_de, noi_dung)
      SELECT id, @title, @content
      FROM dbo.nguoi_dung
      WHERE vai_tro = N'quan tri vien' AND trang_thai = N'dang hoat dong'
      `,
      { title, content }
    );

    return { notified: true, alreadyPaid: false, orderId, transferContent };
  },

  async processPaymentWebhook({ headers = {}, body = {} } = {}) {
    const candidateSecrets = [ENV.PAYMENT?.webhookSecret, ENV.PAYMENT?.sepaySecretKey].filter(Boolean);
    if (candidateSecrets.length === 0) {
      throw createHttpError(
        503,
        'Webhook thanh toán chưa được cấu hình PAYMENT_WEBHOOK_SECRET hoặc SEPAY_SECRET_KEY trên máy chủ.'
      );
    }

    const providedSecret = extractIncomingWebhookSecret(headers);
    const secretMatched = candidateSecrets.some((sec) => timingSafeSecretEqual(providedSecret, sec));
    if (!secretMatched) {
      throw createHttpError(401, 'Webhook signature/secret không hợp lệ.');
    }

    const matched = [];
    const skipped = [];

    // 1. Hỗ trợ IPN chính thức của SePay Payment Gateway (sepay-pg-node)
    if (body && typeof body === 'object' && body.notification_type) {
      const notificationType = String(body.notification_type || '').toUpperCase();
      const orderStatus = String(body.order?.order_status || '').toUpperCase();
      const currency = String(body.order?.order_currency || 'VND').toUpperCase();

      if (notificationType !== 'ORDER_PAID' || orderStatus !== 'CAPTURED') {
        skipped.push({
          reason: 'ignored_pg_notification',
          notificationType,
          orderStatus,
        });
        return { success: true, processed: 0, matched, skipped };
      }

      if (currency !== 'VND') {
        skipped.push({ reason: 'invalid_currency', currency });
        return { success: true, processed: 0, matched, skipped };
      }

      const receivedAmount = Number(body.transaction?.transaction_amount ?? body.order?.order_amount ?? 0);
      if (!Number.isFinite(receivedAmount) || receivedAmount <= 0) {
        skipped.push({ reason: 'invalid_amount' });
        return { success: true, processed: 0, matched, skipped };
      }

      const hexPrefix = extractOrderHexPrefix(
        body.order?.order_invoice_number || body.order?.order_description || ''
      );
      if (!hexPrefix) {
        skipped.push({ reason: 'no_order_reference' });
        return { success: true, processed: 0, matched, skipped };
      }

      const gatewayTransId =
        String(
          body.transaction?.transaction_id ||
            body.transaction?.id ||
            body.order?.order_id ||
            body.order?.id ||
            ''
        ).trim() || `SEPAYPG-${Date.now()}`;

      const outcome = await confirmOrderByHexPrefix({
        hexPrefix,
        gatewayTransId,
        receivedAmount,
      });
      if (!outcome || outcome.resultStatus === 'not_found') {
        skipped.push({ reason: 'order_not_found', hexPrefix, gatewayTransId });
      } else if (outcome.resultStatus === 'already_paid') {
        matched.push({ orderId: outcome.orderId, status: 'already_paid', transactionCode: gatewayTransId });
      } else if (outcome.resultStatus === 'confirmed') {
        matched.push({
          orderId: outcome.orderId,
          status: 'confirmed',
          unlocked: true,
          transactionCode: gatewayTransId,
          receivedAmount,
        });
      } else {
        skipped.push({
          reason: outcome.resultStatus,
          orderId: outcome.orderId,
          expectedAmount: Number(outcome.expectedAmount || 0),
          receivedAmount,
        });
      }

      return { success: true, processed: matched.length, matched, skipped };
    }

    // 2. Hỗ trợ Webhook biến động số dư (SePay Bank Webhook / Casso)
    const transactions = normalizeWebhookTransactions(body);
    if (transactions.length === 0) {
      return { success: true, processed: 0, matched: [], skipped: [] };
    }

    const expectedAccountDigits = normalizeBankDigits(ENV.PAYMENT?.accountNumber);

    for (const tx of transactions) {
      if (!tx || typeof tx !== 'object') {
        skipped.push({ reason: 'invalid_item' });
        continue;
      }

      if (tx.transferType !== undefined && String(tx.transferType).trim().toLowerCase() !== 'in') {
        skipped.push({ reason: 'outgoing_transfer', id: tx.id ?? null });
        continue;
      }

      const receivedAmount = Number(tx.transferAmount ?? tx.amount ?? 0);
      if (!Number.isFinite(receivedAmount) || receivedAmount <= 0) {
        skipped.push({ reason: 'invalid_amount', id: tx.id ?? null });
        continue;
      }

      const txAccount = tx.accountNumber ?? tx.bankSubAccId ?? tx.subAccId ?? '';
      if (txAccount && expectedAccountDigits && normalizeBankDigits(txAccount) !== expectedAccountDigits) {
        skipped.push({ reason: 'account_mismatch', id: tx.id ?? null });
        continue;
      }

      const memoText = [tx.code, tx.content, tx.description, tx.transferContent].filter(Boolean).join(' ');
      const hexPrefix = extractOrderHexPrefix(memoText);
      if (!hexPrefix) {
        skipped.push({ reason: 'no_order_reference', id: tx.id ?? null });
        continue;
      }

      const gatewayTransId =
        String(tx.referenceCode || tx.tid || tx.reference || tx.id || '').trim() ||
        `WEBHOOK-${Date.now()}`;

      const outcome = await confirmOrderByHexPrefix({
        hexPrefix,
        gatewayTransId,
        receivedAmount,
      });
      if (!outcome || outcome.resultStatus === 'not_found') {
        skipped.push({ reason: 'order_not_found', hexPrefix, gatewayTransId });
      } else if (outcome.resultStatus === 'already_paid') {
        matched.push({
          orderId: outcome.orderId,
          status: 'already_paid',
          transactionCode: gatewayTransId,
        });
      } else if (outcome.resultStatus === 'confirmed') {
        matched.push({
          orderId: outcome.orderId,
          status: 'confirmed',
          unlocked: true,
          transactionCode: gatewayTransId,
          receivedAmount,
        });
      } else {
        skipped.push({
          reason: outcome.resultStatus,
          orderId: outcome.orderId,
          expectedAmount: Number(outcome.expectedAmount || 0),
          receivedAmount,
        });
      }
    }

    return {
      success: true,
      processed: matched.length,
      matched,
      skipped,
    };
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

    return res.rows.map((o) => {
      const finalAmount = Number(o.so_tien_phai_tra);
      return {
        id: o.ma_don_hang,
        maDonHang: o.so_hoa_don || o.ma_don_hang,
        khoaHoc: {
          id: o.ma_khoa_hoc,
          tieuDe: o.ten_khoa_hoc || null,
          hinhAnh: o.anh_dai_dien,
        },
        tongTien: Number(o.tong_tien),
        giamGia: Number(o.so_tien_giam),
        thanhTien: finalAmount,
        phuongThucThanhToan: o.ten_cong || null,
        trangThai: o.trang_thai,
        ngayTao: o.ngay_tao,
        transferContent: buildTransferContent(o.ma_don_hang),
        paymentInfo: buildPaymentInfo(o.ma_don_hang, finalAmount),
      };
    });
  },

  async cancelOrder(userId, orderId) {
    if (!orderId || typeof orderId !== 'string' || !UUID_PATTERN.test(orderId)) {
      throw createHttpError(400, 'Mã đơn hàng không hợp lệ');
    }
    const res = await withTransaction((txQuery) =>
      txQuery(
        `
        /* CANCEL_PENDING_ORDER */
        DECLARE @orderStatus NVARCHAR(30);
        SELECT TOP 1 @orderStatus = trang_thai
        FROM dbo.don_hang WITH (UPDLOCK, HOLDLOCK)
        WHERE ma_don_hang = @orderId AND ma_hoc_vien = @userId;

        IF @orderStatus IS NULL
          THROW 50011, 'Không tìm thấy đơn hàng', 1;

        IF @orderStatus NOT IN (N'cho thanh toan', N'pending')
          THROW 50012, 'Chỉ có thể hủy đơn hàng đang ở trạng thái chờ thanh toán', 1;

        UPDATE dbo.don_hang
        SET trang_thai = N'da huy',
            ngay_cap_nhat = SYSDATETIME()
        WHERE ma_don_hang = @orderId AND ma_hoc_vien = @userId;

        UPDATE dbo.thanh_toan
        SET trang_thai = N'huy'
        WHERE ma_don_hang = @orderId AND trang_thai = N'cho xu ly';

        SELECT @orderId AS orderId, N'cancelled' AS status;
        `,
        { orderId, userId }
      )
    );
    return {
      orderId: res.rows[0]?.orderId || orderId,
      status: 'cancelled',
      sqlServerSynced: isLiveSqlConnected(),
    };
  },

  async requestRefund(userId, orderId, { reason, lyDo } = {}) {
    if (!orderId || typeof orderId !== 'string' || !UUID_PATTERN.test(orderId)) {
      throw createHttpError(400, 'Mã đơn hàng không hợp lệ');
    }
    const rawReason = reason ?? lyDo;
    if (typeof rawReason !== 'string') throw new Error('Vui lòng nhập lý do hoàn tiền');
    const finalReason = rawReason.trim();
    if (finalReason.length < 5 || finalReason.length > 1000) {
      throw new Error('Lý do hoàn tiền phải từ 5 đến 1.000 ký tự');
    }

    const request = await withTransaction((txQuery) => txQuery(
      `
      /* REQUEST_REFUND */
      DECLARE @paymentId UNIQUEIDENTIFIER;
      DECLARE @refundAmount DECIMAL(12,2);

      SELECT TOP 1
        @paymentId = tt.ma_thanh_toan,
        @refundAmount = dh.so_tien_phai_tra
      FROM dbo.don_hang dh WITH (UPDLOCK, HOLDLOCK)
      JOIN dbo.thanh_toan tt WITH (UPDLOCK, HOLDLOCK) ON tt.ma_don_hang = dh.ma_don_hang
      WHERE dh.ma_don_hang = @orderId
        AND dh.ma_hoc_vien = @userId
        AND dh.trang_thai IN (N'paid', N'da thanh toan')
        AND tt.trang_thai = N'thanh cong'
      ORDER BY tt.thoi_gian_tao DESC;

      IF @paymentId IS NULL
        THROW 50001, 'Chỉ đơn đã thanh toán của bạn mới đủ điều kiện yêu cầu hoàn tiền', 1;

      IF EXISTS (
        SELECT 1 FROM dbo.yeu_cau_hoan_tien WITH (UPDLOCK, HOLDLOCK)
        WHERE ma_thanh_toan = @paymentId
          AND trang_thai IN (N'cho xu ly', N'da chap nhan', N'da hoan tien')
      )
        THROW 50002, 'Đơn hàng này đang có hoặc đã được xử lý hoàn tiền', 1;

      DECLARE @refundId UNIQUEIDENTIFIER = NEWID();
      INSERT INTO dbo.yeu_cau_hoan_tien (ma_yeu_cau, ma_thanh_toan, ma_hoc_vien, ly_do, so_tien_hoan, trang_thai)
      VALUES (@refundId, @paymentId, @userId, @reason, @refundAmount, N'cho xu ly');

      SELECT TOP 1 ma_yeu_cau, ma_thanh_toan, ma_hoc_vien, ly_do, so_tien_hoan, trang_thai, ngay_yeu_cau
      FROM dbo.yeu_cau_hoan_tien
      WHERE ma_yeu_cau = @refundId;
      `,
      { orderId, userId, reason: finalReason }
    ));
    if (!request.rows[0]) throw new Error('Không thể lưu yêu cầu hoàn tiền');
    return { ...request.rows[0], orderId, sqlServerSynced: isLiveSqlConnected() };
  },
};
