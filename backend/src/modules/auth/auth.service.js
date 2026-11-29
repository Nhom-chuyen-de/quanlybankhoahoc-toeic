// backend/src/modules/auth/auth.service.js
import crypto from 'crypto';
import { sqlQuery } from '../../config/sqlServer.js';
import { hashPassword, comparePassword } from '../../utils/password.js';
import { signToken } from '../../utils/jwt.js';
import { ROLES } from '../../constants/roles.js';
import { ENV } from '../../config/env.js';
import { sendPasswordResetEmail } from '../../utils/mailer.js';

// Lưu trữ mã OTP và Token khôi phục mật khẩu (hiệu lực 15 phút)
const passwordResetStore = new Map();

function normalizeRole(dbRole, email = '') {
  if (dbRole) {
    const r = String(dbRole).toLowerCase().trim();
    if (r === 'quan tri vien' || r === 'admin') return ROLES.ADMIN;
    if (r === 'giang vien' || r === 'teacher') return ROLES.TEACHER;
    if (r === 'hoc vien' || r === 'student') return ROLES.STUDENT;
  }
  const lowerEmail = String(email).toLowerCase();
  if (lowerEmail.includes('admin')) return ROLES.ADMIN;
  if (lowerEmail.includes('teacher') || lowerEmail.includes('giangvien')) return ROLES.TEACHER;
  return ROLES.STUDENT;
}

function sanitizePhoneForSql(phone) {
  if (!phone) return null;
  const cleaned = String(phone).replace(/[^0-9+()-]/g, '').trim();
  return cleaned.length > 0 ? cleaned : null;
}

// Tự động khởi tạo ghi danh khóa học & lớp học mẫu trong SQL Server cho học viên mới để có dữ liệu học tập thật
async function ensureStudentDefaultEnrollments(studentId) {
  try {
    await sqlQuery(
      `
      -- 1. Ghi danh khóa học mẫu nếu học viên chưa có khóa học nào trong dbo.dang_ky_khoa_hoc
      IF NOT EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien = @studentId)
      BEGIN
        INSERT INTO dbo.dang_ky_khoa_hoc (ma_dang_ky, ma_hoc_vien, ma_khoa_hoc, trang_thai)
        SELECT NEWID(), @studentId, id, N'dang hoc'
        FROM dbo.khoa_hoc
        WHERE trang_thai = N'da xuat ban';
      END

      -- 2. Ghi danh lớp học đang diễn ra nếu học viên chưa có lớp trong dbo.ghi_danh
      IF NOT EXISTS (SELECT 1 FROM dbo.ghi_danh WHERE hoc_vien_id = @studentId)
      BEGIN
        DECLARE @firstClassId UNIQUEIDENTIFIER = (
          SELECT TOP 1 id FROM dbo.lop_hoc WHERE trang_thai IN (N'dang dien ra', N'sap dien ra') ORDER BY ngay_bat_dau ASC
        );
        IF @firstClassId IS NOT NULL
        BEGIN
          INSERT INTO dbo.ghi_danh (lop_hoc_id, hoc_vien_id, trang_thai, diem_muc_tieu)
          VALUES (@firstClassId, @studentId, N'dang hoc', 850.00);
        END
      END
      `,
      { studentId }
    );
  } catch (err) {
    console.warn('[SQL Server] Không thể tự động ghi danh mẫu:', err.message);
  }
}

export const authService = {
  // 1. Đăng ký tài khoản học viên trực tiếp vào bảng dbo.nguoi_dung (SQL Server)
  async register({ hoTen, email, soDienThoai, matKhau, dongYDieuKhoan }) {
    if (!hoTen || !email || !matKhau) {
      throw new Error('Vui lòng điền đầy đủ họ tên, email và mật khẩu');
    }

    if (!dongYDieuKhoan) {
      throw new Error('Bạn cần đồng ý với điều khoản dịch vụ để đăng ký');
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const passwordHash = await hashPassword(matKhau);
    const cleanPhone = sanitizePhoneForSql(soDienThoai);

    const existingRes = await sqlQuery(
      `SELECT TOP 1 id FROM dbo.nguoi_dung WHERE email = @email AND trang_thai <> N'da xoa'`,
      { email: normalizedEmail }
    );

    if (existingRes.rows.length > 0) {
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
        hoTen: hoTen.trim(),
        email: normalizedEmail,
        passwordHash,
        soDienThoai: cleanPhone,
      }
    );

    const dbUser = insertRes.rows[0];
    await ensureStudentDefaultEnrollments(dbUser.id);

    const vaiTro = normalizeRole(dbUser.vai_tro, dbUser.email);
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

  // 2. Đăng nhập trực tiếp từ bảng dbo.nguoi_dung (SQL Server)
  async login({ email, password }) {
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

    if (user.trang_thai === 'bi khoa' || user.trang_thai === 'ngung hoat dong') {
      throw new Error('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ ban quản trị để được hỗ trợ.');
    }

    const isMatch = await comparePassword(password, user.mat_khau_hash);
    if (!isMatch) {
      throw new Error('Email hoặc mật khẩu không chính xác');
    }

    await sqlQuery(
      `UPDATE dbo.nguoi_dung SET lan_dang_nhap_cuoi = SYSDATETIME() WHERE id = @id`,
      { id: user.id }
    );

    const vaiTro = normalizeRole(user.vai_tro, user.email);
    if (vaiTro === ROLES.STUDENT) {
      await ensureStudentDefaultEnrollments(user.id);
    }

    const token = signToken({
      id: user.id,
      email: user.email,
      vaiTro,
      hoTen: user.ho_ten,
    });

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

  // 3. Đăng nhập bằng tài khoản Google -> Lưu / Đồng bộ trực tiếp vào dbo.nguoi_dung (SQL Server)
  async googleLogin({ email, name, picture, googleId, accessToken }) {
    let verifiedEmail = email;
    let verifiedName = name;
    let verifiedPicture = picture;

    if (accessToken) {
      try {
        const googleRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (googleRes.ok) {
          const googleProfile = await googleRes.json();
          verifiedEmail = googleProfile.email || verifiedEmail;
          verifiedName = googleProfile.name || verifiedName;
          verifiedPicture = googleProfile.picture || verifiedPicture;
        }
      } catch {
        // Sử dụng thông tin từ client nếu mạng bị giới hạn
      }
    }

    if (!verifiedEmail) throw new Error('Không nhận diện được địa chỉ email Google');

    const normalizedEmail = String(verifiedEmail).toLowerCase().trim();
    const displayName = verifiedName || normalizedEmail.split('@')[0];
    const avatarUrl =
      verifiedPicture ||
      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName)}`;
    const targetRole = normalizeRole(null, normalizedEmail);

    const existingRes = await sqlQuery(
      `SELECT TOP 1 * FROM dbo.nguoi_dung WHERE email = @email AND trang_thai <> N'da xoa'`,
      { email: normalizedEmail }
    );

    let dbUser = existingRes.rows[0];

    if (dbUser) {
      if (dbUser.trang_thai === 'bi khoa') {
        throw new Error('Tài khoản của bạn đã bị khóa.');
      }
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
      const defaultHash = await hashPassword('GoogleAuth@' + (googleId || Date.now()));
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
          vaiTro: targetRole,
        }
      );
      dbUser = insertRes.rows[0];
    }

    const vaiTro = normalizeRole(dbUser.vai_tro, dbUser.email);
    if (vaiTro === ROLES.STUDENT) {
      await ensureStudentDefaultEnrollments(dbUser.id);
    }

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

    return {
      id: user.id,
      hoTen: user.ho_ten,
      email: user.email,
      soDienThoai: user.so_dien_thoai,
      vaiTro: normalizeRole(user.vai_tro, user.email),
      anhDaiDien: user.anh_dai_dien,
      trangThai: user.trang_thai,
      ngayTao: user.ngay_tao,
    };
  },

  // 5. Quên mật khẩu - Gửi email xác nhận yêu cầu đổi mật khẩu (chưa đổi mật khẩu cho tới khi user xác nhận và nhập mật khẩu mới trên web)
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
    const expiresInMinutes = 15;
    const expiresAt = Date.now() + expiresInMinutes * 60 * 1000;

    const existingRes = await sqlQuery(
      `SELECT TOP 1 id, ho_ten, trang_thai FROM dbo.nguoi_dung WHERE email = @email AND trang_thai <> N'da xoa'`,
      { email: normalizedEmail }
    );

    const dbUser = existingRes.rows[0];
    if (dbUser && dbUser.trang_thai === 'bi khoa') {
      throw new Error('Tài khoản của bạn đã bị khóa, không thể khôi phục mật khẩu.');
    }

    const fullName = dbUser?.ho_ten || normalizedEmail.split('@')[0];

    passwordResetStore.set(normalizedEmail, {
      email: normalizedEmail,
      otpCode,
      resetToken,
      confirmedInEmail: false,
      expiresAt,
      verified: false,
      attempts: 0,
    });

    const resetUrl = `${ENV.FRONTEND_URL}/reset-password?token=${encodeURIComponent(resetToken)}&email=${encodeURIComponent(normalizedEmail)}`;

    await sendPasswordResetEmail({
      to: normalizedEmail,
      fullName,
      resetUrl,
      expiresInMinutes,
    });

    return {
      sentTo: normalizedEmail,
    };
  },

  // Xác nhận từ liên kết trong Email rằng người dùng đồng ý đổi mật khẩu
  async confirmReset({ email, token }) {
    if (!email || !token) {
      throw new Error('Liên kết xác nhận không hợp lệ');
    }
    const normalizedEmail = String(email).toLowerCase().trim();
    const record = passwordResetStore.get(normalizedEmail);
    if (!record || record.resetToken !== String(token).trim()) {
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
      token: record.resetToken,
    };
  },

  // Kiểm tra ngầm xem người dùng đã bấm xác nhận trong Email chưa
  async getResetStatus(email) {
    if (!email) return { confirmed: false };
    const normalizedEmail = String(email).toLowerCase().trim();
    const record = passwordResetStore.get(normalizedEmail);
    if (!record || Date.now() > record.expiresAt) {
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

    if (record.otpCode !== cleanOtp) {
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

  // 7. Đặt lại mật khẩu mới trên trang web và lưu ngầm vào bảng dbo.nguoi_dung trong SQL Server
  async resetPassword({ email, token, otp, newPassword }) {
    if (!email || !newPassword) {
      throw new Error('Vui lòng cung cấp email và mật khẩu mới');
    }

    if (String(newPassword).length < 6) {
      throw new Error('Mật khẩu mới phải có tối thiểu 6 ký tự');
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const record = passwordResetStore.get(normalizedEmail);

    if (record) {
      if (Date.now() > record.expiresAt) {
        passwordResetStore.delete(normalizedEmail);
        throw new Error('Liên kết hoặc mã khôi phục đã hết hạn (quá 15 phút). Vui lòng gửi lại yêu cầu.');
      }
      const isTokenValid = token && record.resetToken === String(token).trim();
      const isOtpValid = otp && record.otpCode === String(otp).trim();
      if (!isTokenValid && !isOtpValid) {
        throw new Error('Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.');
      }
    }

    const passwordHash = await hashPassword(newPassword);

    const existingRes = await sqlQuery(
      `SELECT TOP 1 id FROM dbo.nguoi_dung WHERE email = @email AND trang_thai <> N'da xoa'`,
      { email: normalizedEmail }
    );

    if (existingRes.rows.length > 0) {
      await sqlQuery(
        `UPDATE dbo.nguoi_dung SET mat_khau_hash = @passwordHash WHERE id = @id`,
        { id: existingRes.rows[0].id, passwordHash }
      );
    } else {
      const targetRole = normalizeRole(null, normalizedEmail);
      const fullName = normalizedEmail.split('@')[0];
      const insertRes = await sqlQuery(
        `
        DECLARE @newId UNIQUEIDENTIFIER = NEWID();
        INSERT INTO dbo.nguoi_dung (id, ho_ten, email, mat_khau_hash, vai_tro, trang_thai)
        VALUES (@newId, @hoTen, @email, @passwordHash, @vaiTro, N'dang hoat dong');
        SELECT id FROM dbo.nguoi_dung WHERE id = @newId;
        `,
        {
          hoTen: fullName,
          email: normalizedEmail,
          passwordHash,
          vaiTro: targetRole,
        }
      );
      if (targetRole === ROLES.STUDENT && insertRes.rows[0]?.id) {
        await ensureStudentDefaultEnrollments(insertRes.rows[0].id);
      }
    }

    passwordResetStore.delete(normalizedEmail);

    return {
      email: normalizedEmail,
      updated: true,
    };
  },
};
