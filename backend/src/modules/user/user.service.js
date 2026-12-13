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
    if (hoTen && hoTen.length > 120) {
      throw new Error('Họ và tên không được vượt quá 120 ký tự');
    }

    const hasPhoneField =
      Object.prototype.hasOwnProperty.call(updateData || {}, 'soDienThoai') ||
      Object.prototype.hasOwnProperty.call(updateData || {}, 'phoneNumber') ||
      Object.prototype.hasOwnProperty.call(updateData || {}, 'phone');
    const rawPhone = updateData.soDienThoai ?? updateData.phoneNumber ?? updateData.phone;
    const soDienThoai = sanitizePhoneForSql(rawPhone);
    const clearPhone = hasPhoneField && !soDienThoai ? 1 : 0;

    if (rawPhone && String(rawPhone).trim() && !soDienThoai) {
      throw new Error('Số điện thoại không hợp lệ (cần 8-20 chữ số)');
    }

    const rawAvatar = updateData.anhDaiDien ?? updateData.avatar;
    let anhDaiDien = null;
    if (rawAvatar) {
      const candidate = String(rawAvatar).trim();
      const isSafeUrl =
        /^https?:\/\//i.test(candidate) ||
        candidate.startsWith('/uploads/') ||
        /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(candidate);
      if (!isSafeUrl || candidate.length > 500000) {
        throw new Error('Ảnh đại diện không hợp lệ hoặc vượt quá kích thước cho phép');
      }
      anhDaiDien = candidate;
    }

    await sqlQuery(
      `
      UPDATE dbo.nguoi_dung
      SET ho_ten = COALESCE(NULLIF(@hoTen, N''), ho_ten),
          so_dien_thoai = CASE WHEN @clearPhone = 1 THEN NULL ELSE COALESCE(@soDienThoai, so_dien_thoai) END,
          anh_dai_dien = COALESCE(@anhDaiDien, anh_dai_dien)
      WHERE id = @userId
      `,
      {
        userId,
        hoTen,
        soDienThoai,
        clearPhone,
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
    if (Buffer.byteLength(String(newPwd), 'utf8') > 72) {
      throw new Error('Mật khẩu mới không được vượt quá 72 byte');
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
