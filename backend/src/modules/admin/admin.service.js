// backend/src/modules/admin/admin.service.js
import { sqlQuery } from '../../config/sqlServer.js';
import { hashPassword } from '../../utils/password.js';
import { ROLES, USER_STATUS } from '../../constants/roles.js';

function mapAdminRoleInput(roleInput) {
  const r = String(roleInput || '').toLowerCase().trim();
  if (r === 'admin' || r === ROLES.ADMIN) return ROLES.ADMIN;
  if (r === 'teacher' || r === ROLES.TEACHER) return ROLES.TEACHER;
  return ROLES.STUDENT;
}

function mapAdminStatusInput(statusInput) {
  const s = String(statusInput || '').toLowerCase().trim();
  if (s === 'banned' || s === USER_STATUS.BANNED) return USER_STATUS.BANNED;
  if (s === 'inactive' || s === USER_STATUS.INACTIVE) return USER_STATUS.INACTIVE;
  if (s === 'deleted' || s === USER_STATUS.DELETED) return USER_STATUS.DELETED;
  return USER_STATUS.ACTIVE;
}

export const adminService = {
  // 1. Thống kê Dashboard
  async getDashboardStats() {
    const [usersRes, coursesRes, ordersRes] = await Promise.all([
      sqlQuery(`SELECT id, ho_ten, email, vai_tro, trang_thai FROM dbo.nguoi_dung WHERE trang_thai <> N'da xoa'`),
      sqlQuery(`SELECT id, ten_khoa_hoc, gia, trang_thai FROM dbo.khoa_hoc`),
      sqlQuery(
        `
        SELECT
          dh.ma_don_hang,
          dh.tong_tien,
          dh.so_tien_giam,
          dh.so_tien_phai_tra,
          dh.trang_thai,
          dh.ngay_tao,
          nd.ho_ten AS ho_ten_hoc_vien,
          nd.email AS email_hoc_vien,
          kh.ten_khoa_hoc
        FROM dbo.don_hang dh
        LEFT JOIN dbo.nguoi_dung nd ON nd.id = dh.ma_hoc_vien
        LEFT JOIN dbo.chi_tiet_don_hang ctdh ON ctdh.ma_don_hang = dh.ma_don_hang
        LEFT JOIN dbo.khoa_hoc kh ON kh.id = ctdh.ma_khoa_hoc
        ORDER BY dh.ngay_tao DESC
        `
      ),
    ]);

    const paidOrders = ordersRes.rows.filter((o) => o.trang_thai === 'da thanh toan');
    const totalRevenue = paidOrders.reduce((sum, ord) => sum + Number(ord.so_tien_phai_tra || 0), 0);

    return {
      stats: {
        totalUsers: usersRes.rows.length,
        totalCourses: coursesRes.rows.length,
        totalOrders: ordersRes.rows.length,
        totalRevenue,
      },
      recentOrders: ordersRes.rows.slice(0, 5).map((o) => ({
        id: o.ma_don_hang,
        finalAmount: Number(o.so_tien_phai_tra || 0),
        status: o.trang_thai,
        createdAt: o.ngay_tao,
        student: { fullName: o.ho_ten_hoc_vien, email: o.email_hoc_vien },
        course: { title: o.ten_khoa_hoc },
      })),
    };
  },

  // 2. Quản lý Người dùng (Users CRUD - 100% Parameterized SQL)
  async getUsers({ role, status, search, page = 1, limit = 20 } = {}) {
    const res = await sqlQuery(
      `SELECT id, ho_ten, email, so_dien_thoai, anh_dai_dien, vai_tro, trang_thai, ngay_tao
       FROM dbo.nguoi_dung
       WHERE trang_thai <> N'da xoa'
       ORDER BY ngay_tao DESC`
    );

    let rows = res.rows;
    if (role) {
      const targetRole = mapAdminRoleInput(role);
      rows = rows.filter((u) => u.vai_tro === targetRole);
    }
    if (status) {
      const targetStatus = mapAdminStatusInput(status);
      rows = rows.filter((u) => u.trang_thai === targetStatus);
    }
    if (search) {
      const kw = String(search).toLowerCase().trim();
      rows = rows.filter(
        (u) =>
          String(u.ho_ten || '').toLowerCase().includes(kw) ||
          String(u.email || '').toLowerCase().includes(kw)
      );
    }

    const total = rows.length;
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Number(limit) || 20);
    const paged = rows.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    return {
      users: paged.map((u) => ({
        id: u.id,
        email: u.email,
        fullName: u.ho_ten,
        hoTen: u.ho_ten,
        phoneNumber: u.so_dien_thoai,
        soDienThoai: u.so_dien_thoai,
        role: u.vai_tro,
        vaiTro: u.vai_tro,
        status: u.trang_thai,
        trangThai: u.trang_thai,
        avatar: u.anh_dai_dien,
        createdAt: u.ngay_tao,
      })),
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    };
  },

  async createUser(userData) {
    const hoTen = String(userData.fullName || userData.hoTen || '').trim();
    const email = String(userData.email || '').toLowerCase().trim();
    if (!hoTen || !email) {
      throw new Error('Vui lòng cung cấp đầy đủ họ tên và email');
    }

    const passwordHash = await hashPassword(userData.password || '12345678@');
    const vaiTro = mapAdminRoleInput(userData.role || userData.vaiTro);
    const trangThai = mapAdminStatusInput(userData.status || userData.trangThai);
    const soDienThoai = userData.phoneNumber || userData.soDienThoai || null;

    const insertRes = await sqlQuery(
      `
      DECLARE @newId UNIQUEIDENTIFIER = NEWID();
      INSERT INTO dbo.nguoi_dung (id, ho_ten, email, mat_khau_hash, so_dien_thoai, vai_tro, trang_thai)
      VALUES (@newId, @hoTen, @email, @passwordHash, @soDienThoai, @vaiTro, @trangThai);
      SELECT id, ho_ten, email, so_dien_thoai, vai_tro, trang_thai, ngay_tao
      FROM dbo.nguoi_dung
      WHERE id = @newId;
      `,
      {
        hoTen,
        email,
        passwordHash,
        soDienThoai,
        vaiTro,
        trangThai,
      }
    );

    return insertRes.rows[0];
  },

  async updateUserStatus(userId, status) {
    const trangThai = mapAdminStatusInput(status);
    const res = await sqlQuery(
      `
      UPDATE dbo.nguoi_dung
      SET trang_thai = @trangThai
      WHERE id = @userId;
      SELECT id, ho_ten, email, vai_tro, trang_thai FROM dbo.nguoi_dung WHERE id = @userId;
      `,
      { userId, trangThai }
    );
    return res.rows[0];
  },

  // 3. Quản lý Khóa học
  async getCourses({ search } = {}) {
    const res = await sqlQuery(
      `
      SELECT kh.*, dm.ten_danh_muc, nd.ho_ten AS ten_giang_vien
      FROM dbo.khoa_hoc kh
      LEFT JOIN dbo.danh_muc_khoa_hoc dm ON dm.id = kh.danh_muc_id
      LEFT JOIN dbo.nguoi_dung nd ON nd.id = kh.nguoi_tao_id
      ORDER BY kh.ngay_tao DESC
      `
    );
    let rows = res.rows;
    if (search) {
      const kw = String(search).toLowerCase().trim();
      rows = rows.filter((c) => String(c.ten_khoa_hoc || '').toLowerCase().includes(kw));
    }
    return rows;
  },

  // 4. Quản lý Đơn hàng
  async getOrders() {
    const res = await sqlQuery(
      `
      SELECT
        dh.ma_don_hang,
        dh.tong_tien,
        dh.so_tien_giam,
        dh.so_tien_phai_tra,
        dh.trang_thai,
        dh.ngay_tao,
        nd.id AS ma_hoc_vien,
        nd.ho_ten AS ho_ten_hoc_vien,
        nd.email AS email_hoc_vien,
        nd.so_dien_thoai AS so_dien_thoai_hoc_vien,
        kh.id AS ma_khoa_hoc,
        kh.ten_khoa_hoc,
        kh.anh_dai_dien
      FROM dbo.don_hang dh
      LEFT JOIN dbo.nguoi_dung nd ON nd.id = dh.ma_hoc_vien
      LEFT JOIN dbo.chi_tiet_don_hang ctdh ON ctdh.ma_don_hang = dh.ma_don_hang
      LEFT JOIN dbo.khoa_hoc kh ON kh.id = ctdh.ma_khoa_hoc
      ORDER BY dh.ngay_tao DESC
      `
    );
    return res.rows;
  },
};
