// backend/src/modules/user/user.service.js
import { sqlQuery, isLiveSqlConnected } from '../../config/sqlServer.js';
import { hashPassword, comparePassword } from '../../utils/password.js';

function sanitizePhoneForSql(phone) {
  if (!phone) return null;
  const cleaned = String(phone).replace(/[^0-9+()-]/g, '').trim();
  return cleaned.length > 0 ? cleaned : null;
}

export const userService = {
  async getProfile(userId) {
    const res = await sqlQuery(
      `SELECT TOP 1 id, ho_ten, email, so_dien_thoai, anh_dai_dien, vai_tro, trang_thai, ngay_tao, ngay_cap_nhat
       FROM dbo.nguoi_dung
       WHERE id = @userId AND trang_thai <> N'da xoa'`,
      { userId }
    );
    const user = res.rows[0];
    if (!user) throw new Error('Không tìm thấy người dùng trong SQL Server');

    return {
      id: user.id,
      hoTen: user.ho_ten,
      fullName: user.ho_ten,
      email: user.email,
      soDienThoai: user.so_dien_thoai,
      phoneNumber: user.so_dien_thoai,
      anhDaiDien: user.anh_dai_dien,
      avatar: user.anh_dai_dien,
      vaiTro: user.vai_tro,
      role: user.vai_tro,
      trangThai: user.trang_thai,
      status: user.trang_thai,
      createdAt: user.ngay_tao,
    };
  },

  async updateProfile(userId, updateData) {
    const hoTen = String(updateData.hoTen || updateData.fullName || updateData.name || '').trim();
    const email = String(updateData.email || '').toLowerCase().trim();
    const soDienThoai = sanitizePhoneForSql(
      updateData.soDienThoai || updateData.phoneNumber || updateData.phone
    );
    const anhDaiDien = updateData.anhDaiDien || updateData.avatar || null;

    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new Error('Địa chỉ email không đúng định dạng');
      }
      const dupRes = await sqlQuery(
        `SELECT TOP 1 id FROM dbo.nguoi_dung WHERE email = @email AND id <> @userId AND trang_thai <> N'da xoa'`,
        { email, userId }
      );
      if (dupRes.rows.length > 0) {
        throw new Error('Email này đã được sử dụng bởi một tài khoản khác');
      }
    }

    await sqlQuery(
      `
      UPDATE dbo.nguoi_dung
      SET ho_ten = COALESCE(NULLIF(@hoTen, N''), ho_ten),
          email = COALESCE(NULLIF(@email, N''), email),
          so_dien_thoai = COALESCE(@soDienThoai, so_dien_thoai),
          anh_dai_dien = COALESCE(@anhDaiDien, anh_dai_dien)
      WHERE id = @userId
      `,
      {
        userId,
        hoTen,
        email,
        soDienThoai,
        anhDaiDien,
      }
    );

    return this.getProfile(userId);
  },

  async changePassword(userId, { matKhauCu, matKhauMoi, currentPassword, newPassword }) {
    const oldPwd = matKhauCu || currentPassword;
    const newPwd = matKhauMoi || newPassword;

    if (!oldPwd || !newPwd) {
      throw new Error('Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới');
    }
    if (String(newPwd).length < 6) {
      throw new Error('Mật khẩu mới phải có ít nhất 6 ký tự');
    }

    const res = await sqlQuery(
      `SELECT TOP 1 id, mat_khau_hash FROM dbo.nguoi_dung WHERE id = @userId AND trang_thai <> N'da xoa'`,
      { userId }
    );
    const user = res.rows[0];
    if (!user) throw new Error('Không tìm thấy tài khoản trong SQL Server');

    const isMatch = await comparePassword(oldPwd, user.mat_khau_hash);
    if (!isMatch) throw new Error('Mật khẩu hiện tại không chính xác');

    const passwordHash = await hashPassword(newPwd);
    await sqlQuery(
      `UPDATE dbo.nguoi_dung SET mat_khau_hash = @passwordHash WHERE id = @userId`,
      { userId, passwordHash }
    );

    return { updated: true, sqlServerSynced: isLiveSqlConnected() };
  },
};
