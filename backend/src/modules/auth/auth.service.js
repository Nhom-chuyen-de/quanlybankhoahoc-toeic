// backend/src/modules/auth/auth.service.js
import crypto from 'crypto';
import { sqlQuery } from '../../config/sqlServer.js';
import { hashPassword, comparePassword } from '../../utils/password.js';
import { signToken } from '../../utils/jwt.js';
import { ROLES, normalizeRole } from '../../constants/roles.js';
export { normalizeRole };
import { ENV } from '../../config/env.js';
import { sendPasswordResetEmail } from '../../utils/mailer.js';

// Lưu trữ mã OTP và Token khôi phục mật khẩu (hiệu lực 15 phút)
const passwordResetStore = new Map();

function safeCompare(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// normalizeRole được import & re-export từ constants/roles.js

function sanitizePhoneForSql(phone) {
  if (!phone) return null;
  const cleaned = String(phone).replace(/[^0-9+()-]/g, '').trim();
  return cleaned.length > 0 ? cleaned : null;
}

export const authService = {
  // 1. Đăng ký tài khoản học viên trực tiếp vào bảng dbo.nguoi_dung
  async register({ hoTen, email, soDienThoai, matKhau, dongYDieuKhoan }) {
    if (!hoTen || !email || !matKhau) {
      throw new Error('Vui lòng điền đầy đủ họ tên, email và mật khẩu');
    }

    if (!dongYDieuKhoan) {
      throw new Error('Bạn cần đồng ý với điều khoản dịch vụ để đăng ký');
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      throw new Error('Địa chỉ email không đúng định dạng');
    }

    if (String(matKhau).length < 6) {
      throw new Error('Mật khẩu phải có tối thiểu 6 ký tự');
    }
    if (Buffer.byteLength(String(matKhau), 'utf8') > 72) {
      throw new Error('Mật khẩu không được vượt quá 72 byte');
    }

    const passwordHash = await hashPassword(matKhau);
    const cleanPhone = sanitizePhoneForSql(soDienThoai);

    const existingRes = await sqlQuery(
      `SELECT TOP 1 id, trang_thai FROM dbo.nguoi_dung WHERE email = @email`,
      { email: normalizedEmail }
    );

    if (existingRes.rows.length > 0) {
      const existingStatus = String(existingRes.rows[0].trang_thai || '').toLowerCase().trim();
      if (existingStatus === 'da xoa') {
        throw new Error('Email này thuộc tài khoản đã bị xóa. Vui lòng sử dụng email khác.');
      }
      throw new Error('Email này đã được sử dụng, vui lòng chọn email khác');
    }

    const insertRes = await sqlQuery(
      `
      DECLARE @newId UNIQUEIDENTIFIER = NEWID();
      INSERT INTO dbo.nguoi_dung (id, ho_ten, email, mat_khau_hash, so_dien_thoai, vai_tro, trang_thai, lan_dang_nhap_cuoi)
      VALUES (@newId, @hoTen, @email, @passwordHash, @soDienThoai, N'hoc vien', N'dang hoat dong', SYSDATETIME());
      SELECT id, ho_ten, email, so_dien_thoai, anh_dai_dien, vai_tro, trang_thai
      FROM dbo.nguoi_dung
      WHERE id = @newId;
      `,
      {
        hoTen: String(hoTen).trim(),
        email: normalizedEmail,
        passwordHash,
        soDienThoai: cleanPhone,
      }
    );

    const dbUser = insertRes.rows[0];
    const vaiTro = ROLES.STUDENT;
    const token = signToken({
      id: dbUser.id,
      email: dbUser.email,
      vaiTro,
      hoTen: dbUser.ho_ten,
    });

    return {
      user: {
        id: dbUser.id,
        hoTen: dbUser.ho_ten,
        email: dbUser.email,
        soDienThoai: dbUser.so_dien_thoai,
        anhDaiDien: dbUser.anh_dai_dien,
        vaiTro,
      },
      token,
    };
  },

  // 2. Đăng nhập trực tiếp từ bảng dbo.nguoi_dung
  async login({ email, password, rememberMe = false }) {
    if (!email || !password) {
      throw new Error('Vui lòng nhập đầy đủ email và mật khẩu');
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    const userRes = await sqlQuery(
      `SELECT TOP 1 * FROM dbo.nguoi_dung WHERE email = @email AND trang_thai <> N'da xoa'`,
      { email: normalizedEmail }
    );

    const user = userRes.rows[0];
    if (!user) {
      throw new Error('Email hoặc mật khẩu không chính xác');
    }

    const status = String(user.trang_thai || '').toLowerCase().trim();
    if (status === 'bi khoa' || status === 'ngung hoat dong' || status === 'da xoa') {
      throw new Error('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ ban quản trị để được hỗ trợ.');
    }

    const isMatch = await comparePassword(password, user.mat_khau_hash);
    if (!isMatch) {
      throw new Error('Email hoặc mật khẩu không chính xác');
    }

    const vaiTro = normalizeRole(user.vai_tro);
    if (!vaiTro) throw new Error('Vai trò tài khoản không hợp lệ. Vui lòng liên hệ quản trị viên.');
    if (status !== 'dang hoat dong') {
      throw new Error('Tài khoản chưa được kích hoạt hoặc đang tạm khóa. Vui lòng liên hệ ban quản trị.');
    }

    const storedHash = String(user.mat_khau_hash || '');
    const isBcrypt =
      storedHash.startsWith('$2a$') || storedHash.startsWith('$2b$') || storedHash.startsWith('$2y$');
    if (!isBcrypt) {
      const upgradedHash = await hashPassword(password);
      await sqlQuery(
        `UPDATE dbo.nguoi_dung SET lan_dang_nhap_cuoi = SYSDATETIME(), mat_khau_hash = @passwordHash WHERE id = @id`,
        { id: user.id, passwordHash: upgradedHash }
      );
    } else {
      await sqlQuery(
        `UPDATE dbo.nguoi_dung SET lan_dang_nhap_cuoi = SYSDATETIME() WHERE id = @id`,
        { id: user.id }
      );
    }

    const token = signToken(
      {
        id: user.id,
        email: user.email,
        vaiTro,
        hoTen: user.ho_ten,
      },
      rememberMe ? { expiresIn: '30d' } : {}
    );

    return {
      user: {
        id: user.id,
        hoTen: user.ho_ten,
        email: user.email,
        vaiTro,
        anhDaiDien: user.anh_dai_dien,
        soDienThoai: user.so_dien_thoai,
      },
      token,
    };
  },

  // 3. Đăng nhập bằng tài khoản Google -> Bắt buộc xác thực accessToken trực tiếp với Google OAuth2 API
  async googleLogin({ accessToken }) {
    if (!accessToken || typeof accessToken !== 'string' || !accessToken.trim()) {
      throw new Error('Thiếu mã xác thực Google OAuth (accessToken)');
    }

    const cleanToken = accessToken.trim();
    let googleProfile = null;
    try {
      const googleRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${cleanToken}` },
      });
      if (!googleRes.ok) {
        throw new Error('Token xác thực Google không hợp lệ hoặc đã hết hạn');
      }
      googleProfile = await googleRes.json();

      const expectedClientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
      if (expectedClientId) {
        const infoRes = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(cleanToken)}`
        );
        if (!infoRes.ok) {
          throw new Error('Không thể kiểm chứng Google OAuth tokeninfo');
        }
        const tokenInfo = await infoRes.json();
        const audienceMatch = tokenInfo.aud === expectedClientId || tokenInfo.azp === expectedClientId;
        if (!audienceMatch) {
          throw new Error('Token Google không khớp với ứng dụng hệ thống');
        }
      }
    } catch (error) {
      throw new Error(error.message || 'Không thể xác thực tài khoản với máy chủ Google OAuth');
    }

    if (!googleProfile?.email || googleProfile.email_verified !== true) {
      throw new Error('Tài khoản Google chưa xác thực địa chỉ email hợp lệ');
    }

    const normalizedEmail = String(googleProfile.email).toLowerCase().trim();
    const displayName = String(googleProfile.name || normalizedEmail.split('@')[0]).trim();
    const avatarUrl =
      googleProfile.picture ||
      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName)}`;

    const existingRes = await sqlQuery(
      `SELECT TOP 1 * FROM dbo.nguoi_dung WHERE email = @email`,
      { email: normalizedEmail }
    );

    let dbUser = existingRes.rows[0];

    if (dbUser) {
      const status = String(dbUser.trang_thai || '').toLowerCase().trim();
      if (status === 'bi khoa' || status === 'ngung hoat dong' || status === 'da xoa') {
        throw new Error('Tài khoản của bạn đã bị khóa hoặc đã ngừng hoạt động.');
      }
      if (status !== 'dang hoat dong') {
        throw new Error('Tài khoản chưa được kích hoạt.');
      }
      if (!normalizeRole(dbUser.vai_tro)) throw new Error('Vai trò tài khoản không hợp lệ. Vui lòng liên hệ quản trị viên.');
      await sqlQuery(
        `
        UPDATE dbo.nguoi_dung
        SET anh_dai_dien = COALESCE(@avatarUrl, anh_dai_dien),
            lan_dang_nhap_cuoi = SYSDATETIME()
        WHERE id = @id
        `,
        { id: dbUser.id, avatarUrl }
      );
      dbUser.anh_dai_dien = avatarUrl || dbUser.anh_dai_dien;
    } else {
      // Tài khoản mới đăng nhập qua Google luôn mặc định là học viên (ROLES.STUDENT)
      const randomSecret = crypto.randomBytes(32).toString('hex');
      const defaultHash = await hashPassword(randomSecret);
      const insertRes = await sqlQuery(
        `
        DECLARE @newId UNIQUEIDENTIFIER = NEWID();
        INSERT INTO dbo.nguoi_dung (id, ho_ten, email, mat_khau_hash, anh_dai_dien, vai_tro, trang_thai, lan_dang_nhap_cuoi)
        VALUES (@newId, @hoTen, @email, @passwordHash, @avatarUrl, @vaiTro, N'dang hoat dong', SYSDATETIME());
        SELECT * FROM dbo.nguoi_dung WHERE id = @newId;
        `,
        {
          hoTen: displayName,
          email: normalizedEmail,
          passwordHash: defaultHash,
          avatarUrl,
          vaiTro: ROLES.STUDENT,
        }
      );
      dbUser = insertRes.rows[0];
    }

    const vaiTro = normalizeRole(dbUser.vai_tro);
    const token = signToken({
      id: dbUser.id,
      email: dbUser.email,
      vaiTro,
      hoTen: dbUser.ho_ten,
    });

    return {
      user: {
        id: dbUser.id,
        hoTen: dbUser.ho_ten,
        email: dbUser.email,
        vaiTro,
        anhDaiDien: dbUser.anh_dai_dien || avatarUrl,
        soDienThoai: dbUser.so_dien_thoai,
        authProvider: 'Google',
      },
      token,
    };
  },

  // 4. Lấy thông tin cá nhân hiện tại từ dbo.nguoi_dung
  async getMe(userId) {
    const res = await sqlQuery(
      `SELECT TOP 1 * FROM dbo.nguoi_dung WHERE id = @id AND trang_thai <> N'da xoa'`,
      { id: userId }
    );
    const user = res.rows[0];
    if (!user) throw new Error('Không tìm thấy thông tin tài khoản');
    const vaiTro = normalizeRole(user.vai_tro);
    if (!vaiTro) throw new Error('Vai trò tài khoản không hợp lệ. Vui lòng liên hệ quản trị viên.');

    return {
      id: user.id,
      hoTen: user.ho_ten,
      email: user.email,
      soDienThoai: user.so_dien_thoai,
      vaiTro,
      anhDaiDien: user.anh_dai_dien,
      trangThai: user.trang_thai,
      ngayTao: user.ngay_tao,
    };
  },

  // 5. Quên mật khẩu - Gửi email xác nhận yêu cầu đổi mật khẩu
  async forgotPassword(email) {
    if (!email || !String(email).trim()) {
      throw new Error('Vui lòng nhập địa chỉ email');
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      throw new Error('Địa chỉ email không đúng định dạng');
    }

    const otpCode = String(crypto.randomInt(100000, 999999));
    const resetToken = crypto.randomBytes(32).toString('hex');
    const pollToken = crypto.randomBytes(32).toString('hex');
    const expiresInMinutes = 15;
    const expiresAt = Date.now() + expiresInMinutes * 60 * 1000;

    const existingRes = await sqlQuery(
      `SELECT TOP 1 id, ho_ten, trang_thai FROM dbo.nguoi_dung WHERE email = @email AND trang_thai <> N'da xoa'`,
      { email: normalizedEmail }
    );

    const dbUser = existingRes.rows[0];
    if (!dbUser) {
      // Không tiết lộ email có tồn tại hay không ra ngoài
      return {
        sentTo: normalizedEmail,
        pollToken,
      };
    }

    const accountStatus = String(dbUser.trang_thai || '').toLowerCase().trim();
    if (accountStatus !== 'dang hoat dong') {
      // Không tiết lộ trạng thái tài khoản qua forgot-password (anti-enumeration)
      return {
        sentTo: normalizedEmail,
        pollToken,
      };
    }

    const fullName = dbUser.ho_ten || normalizedEmail.split('@')[0];

    passwordResetStore.set(normalizedEmail, {
      email: normalizedEmail,
      otpCode,
      resetToken,
      pollToken,
      confirmedInEmail: false,
      expiresAt,
      verified: false,
      attempts: 0,
    });

    const primaryFrontendUrl = String(ENV.FRONTEND_URL || 'http://localhost:5173')
      .split(',')[0]
      .trim()
      .replace(/\/+$/, '');
    const resetUrl = `${primaryFrontendUrl}/reset-password?token=${encodeURIComponent(resetToken)}&email=${encodeURIComponent(normalizedEmail)}`;

    try {
      await sendPasswordResetEmail({
        to: normalizedEmail,
        fullName,
        resetUrl,
        otpCode,
        expiresInMinutes,
      });
    } catch (error) {
      passwordResetStore.delete(normalizedEmail);
      throw error;
    }

    return {
      sentTo: normalizedEmail,
      pollToken,
    };
  },

  // Xác nhận từ liên kết trong Email rằng người dùng đồng ý đổi mật khẩu
  async confirmReset({ email, token }) {
    if (!email || !token) {
      throw new Error('Liên kết xác nhận không hợp lệ');
    }
    const normalizedEmail = String(email).toLowerCase().trim();
    const record = passwordResetStore.get(normalizedEmail);
    if (!record || !safeCompare(record.resetToken, String(token).trim())) {
      throw new Error('Liên kết xác nhận không hợp lệ hoặc đã hết hạn');
    }
    if (Date.now() > record.expiresAt) {
      passwordResetStore.delete(normalizedEmail);
      throw new Error('Liên kết xác nhận đã hết hạn');
    }
    record.confirmedInEmail = true;
    record.verified = true;
    passwordResetStore.set(normalizedEmail, record);
    return {
      confirmed: true,
      email: normalizedEmail,
    };
  },

  // Kiểm tra trạng thái xác nhận email (yêu cầu pollToken khớp với phiên trình duyệt đã khởi tạo yêu cầu)
  async getResetStatus(email, pollToken = '') {
    if (!email || !pollToken) return { confirmed: false };
    const normalizedEmail = String(email).toLowerCase().trim();
    const record = passwordResetStore.get(normalizedEmail);
    if (!record || Date.now() > record.expiresAt) {
      return { confirmed: false };
    }
    if (!safeCompare(record.pollToken, String(pollToken).trim())) {
      return { confirmed: false };
    }
    return {
      confirmed: Boolean(record.confirmedInEmail),
      token: record.confirmedInEmail ? record.resetToken : undefined,
    };
  },

  // 6. Xác thực mã OTP 6 số từ Email
  async verifyResetOtp({ email, otp }) {
    if (!email || !otp) {
      throw new Error('Vui lòng nhập đầy đủ email và mã xác thực OTP');
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const cleanOtp = String(otp).trim();
    const record = passwordResetStore.get(normalizedEmail);

    if (!record) {
      throw new Error('Yêu cầu khôi phục không tồn tại hoặc đã hết hạn. Vui lòng gửi lại mã mới.');
    }

    if (Date.now() > record.expiresAt) {
      passwordResetStore.delete(normalizedEmail);
      throw new Error('Mã OTP đã hết hạn (quá 15 phút). Vui lòng yêu cầu gửi lại mã mới.');
    }

    if (!safeCompare(record.otpCode, cleanOtp)) {
      record.attempts += 1;
      if (record.attempts >= 5) {
        passwordResetStore.delete(normalizedEmail);
        throw new Error('Bạn đã nhập sai mã OTP quá 5 lần. Vui lòng yêu cầu gửi mã mới.');
      }
      throw new Error(`Mã OTP không chính xác (còn ${5 - record.attempts} lần thử).`);
    }

    record.verified = true;
    passwordResetStore.set(normalizedEmail, record);

    return {
      verified: true,
      email: normalizedEmail,
      resetToken: record.resetToken,
    };
  },

  // 7. Đặt lại mật khẩu mới (bắt buộc phải có record khôi phục hợp lệ và tài khoản tồn tại)
  async resetPassword({ email, token, otp, newPassword }) {
    if (!email || !newPassword) {
      throw new Error('Vui lòng cung cấp email và mật khẩu mới');
    }

    if (String(newPassword).length < 6) {
      throw new Error('Mật khẩu mới phải có tối thiểu 6 ký tự');
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const record = passwordResetStore.get(normalizedEmail);

    if (!record) {
      throw new Error('Yêu cầu đặt lại mật khẩu không tồn tại hoặc đã hết hạn. Vui lòng gửi lại yêu cầu mới.');
    }

    if (Date.now() > record.expiresAt) {
      passwordResetStore.delete(normalizedEmail);
      throw new Error('Liên kết hoặc mã khôi phục đã hết hạn (quá 15 phút). Vui lòng gửi lại yêu cầu.');
    }

    const isTokenValid = Boolean(token && safeCompare(record.resetToken, String(token).trim()));
    const isOtpValid = Boolean(otp && safeCompare(record.otpCode, String(otp).trim()));

    if (!isTokenValid && !isOtpValid) {
      record.attempts += 1;
      if (record.attempts >= 5) {
        passwordResetStore.delete(normalizedEmail);
      }
      throw new Error('Liên kết hoặc mã xác thực đặt lại mật khẩu không hợp lệ.');
    }

    const existingRes = await sqlQuery(
      `SELECT TOP 1 id, trang_thai FROM dbo.nguoi_dung WHERE email = @email AND trang_thai <> N'da xoa'`,
      { email: normalizedEmail }
    );

    const existingUser = existingRes.rows[0];
    if (!existingUser) {
      passwordResetStore.delete(normalizedEmail);
      throw new Error('Không tìm thấy tài khoản hợp lệ để đặt lại mật khẩu.');
    }

    const accountStatus = String(existingUser.trang_thai || '').toLowerCase().trim();
    if (accountStatus === 'bi khoa' || accountStatus === 'ngung hoat dong' || accountStatus === 'da xoa') {
      passwordResetStore.delete(normalizedEmail);
      throw new Error('Tài khoản đang bị khóa, không thể đặt lại mật khẩu.');
    }

    const passwordHash = await hashPassword(newPassword);

    await sqlQuery(
      `UPDATE dbo.nguoi_dung SET mat_khau_hash = @passwordHash WHERE id = @id`,
      { id: existingUser.id, passwordHash }
    );

    passwordResetStore.delete(normalizedEmail);

    return {
      email: normalizedEmail,
      updated: true,
    };
  },
};
