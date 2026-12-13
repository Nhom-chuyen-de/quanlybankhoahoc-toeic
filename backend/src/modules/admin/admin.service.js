// backend/src/modules/admin/admin.service.js
import crypto from 'node:crypto';
import { sqlQuery, withTransaction } from '../../config/sqlServer.js';
import { hashPassword } from '../../utils/password.js';
import { ROLES, USER_STATUS } from '../../constants/roles.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CLASS_STATUS_IN = {
  upcoming: 'sap dien ra',
  'sap dien ra': 'sap dien ra',
  ongoing: 'dang dien ra',
  'dang dien ra': 'dang dien ra',
  completed: 'da hoan thanh',
  'da hoan thanh': 'da hoan thanh',
  cancelled: 'da huy',
  'da huy': 'da huy',
};
const CLASS_STATUS_OUT = {
  'sap dien ra': 'upcoming',
  'dang dien ra': 'ongoing',
  'da hoan thanh': 'completed',
  'da huy': 'cancelled',
};
const ORDER_STATUS_OUT = {
  'cho thanh toan': 'pending',
  pending: 'pending',
  'da thanh toan': 'paid',
  paid: 'paid',
  'that bai': 'failed',
  failed: 'failed',
  'da huy': 'cancelled',
  cancelled: 'cancelled',
  'hoan tien mot phan': 'partial_refunded',
  'da hoan tien': 'refunded',
};
const PAYMENT_STATUS_OUT = {
  'thanh cong': 'success',
  success: 'success',
  'cho xu ly': 'pending',
  pending: 'pending',
  huy: 'cancelled',
  cancelled: 'cancelled',
  'that bai': 'failed',
  failed: 'failed',
};

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function assertUuid(id, label = 'ID') {
  if (!UUID_REGEX.test(String(id || '').trim())) {
    throw createHttpError(400, `${label} không hợp lệ.`);
  }
  return String(id).trim();
}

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

  // 4. Quản lý Đơn hàng & Thanh toán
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
        kh.anh_dai_dien,
        hd.so_hoa_don
      FROM dbo.don_hang dh
      LEFT JOIN dbo.nguoi_dung nd ON nd.id = dh.ma_hoc_vien
      LEFT JOIN dbo.chi_tiet_don_hang ctdh ON ctdh.ma_don_hang = dh.ma_don_hang
      LEFT JOIN dbo.khoa_hoc kh ON kh.id = ctdh.ma_khoa_hoc
      LEFT JOIN dbo.hoa_don hd ON hd.ma_don_hang = dh.ma_don_hang
      ORDER BY dh.ngay_tao DESC
      `
    );
    return res.rows.map((x) => ({
      id: x.ma_don_hang,
      user: x.ho_ten_hoc_vien || '—',
      userEmail: x.email_hoc_vien || '',
      email: x.email_hoc_vien || '',
      userPhone: x.so_dien_thoai_hoc_vien || '—',
      courseName: x.ten_khoa_hoc || '—',
      amount: Number(x.so_tien_phai_tra || 0),
      finalAmount: Number(x.so_tien_phai_tra || 0),
      totalAmount: Number(x.tong_tien || 0),
      discountAmount: Number(x.so_tien_giam || 0),
      status: ORDER_STATUS_OUT[x.trang_thai] || 'pending',
      createdAt: x.ngay_tao,
      invoice: x.so_hoa_don ? { number: x.so_hoa_don } : null,
      items: x.ten_khoa_hoc
        ? [{ id: x.ma_khoa_hoc, courseName: x.ten_khoa_hoc, course: x.ten_khoa_hoc, unitPrice: Number(x.tong_tien || 0), amount: Number(x.tong_tien || 0) }]
        : [],
      payments: [],
    }));
  },

  async getOrderById(orderId) {
    const id = assertUuid(orderId, 'Mã đơn hàng');
    const orderRes = await sqlQuery(
      `
      SELECT
        dh.ma_don_hang,
        dh.tong_tien,
        dh.so_tien_giam,
        dh.so_tien_phai_tra,
        dh.trang_thai,
        dh.ngay_tao,
        nd.ho_ten,
        nd.email,
        nd.so_dien_thoai,
        hd.so_hoa_don
      FROM dbo.don_hang dh
      JOIN dbo.nguoi_dung nd ON nd.id = dh.ma_hoc_vien
      LEFT JOIN dbo.hoa_don hd ON hd.ma_don_hang = dh.ma_don_hang
      WHERE dh.ma_don_hang = @id
      `,
      { id }
    );
    const x = orderRes.rows[0];
    if (!x) throw createHttpError(404, 'Không tìm thấy đơn hàng.');

    const [itemsRes, paymentsRes] = await Promise.all([
      sqlQuery(
        `
        SELECT ct.ma_chi_tiet, kh.ten_khoa_hoc, ct.don_gia
        FROM dbo.chi_tiet_don_hang ct
        JOIN dbo.khoa_hoc kh ON kh.id = ct.ma_khoa_hoc
        WHERE ct.ma_don_hang = @id
        `,
        { id }
      ),
      sqlQuery(
        `
        SELECT
          t.ma_thanh_toan,
          t.so_tien,
          t.ma_giao_dich_cong,
          t.trang_thai,
          t.thoi_gian_tao,
          g.ten_cong,
          adm.ho_ten AS confirmed_by
        FROM dbo.thanh_toan t
        JOIN dbo.cong_thanh_toan g ON g.ma_cong = t.ma_cong
        LEFT JOIN dbo.nguoi_dung adm ON adm.id = t.ma_admin_xac_nhan
        WHERE t.ma_don_hang = @id
        ORDER BY t.thoi_gian_tao DESC
        `,
        { id }
      ),
    ]);

    return {
      id: x.ma_don_hang,
      user: x.ho_ten,
      userPhone: x.so_dien_thoai || '—',
      userEmail: x.email,
      email: x.email,
      total: Number(x.tong_tien || 0),
      totalAmount: Number(x.tong_tien || 0),
      discount: Number(x.so_tien_giam || 0),
      discountAmount: Number(x.so_tien_giam || 0),
      amount: Number(x.so_tien_phai_tra || 0),
      finalAmount: Number(x.so_tien_phai_tra || 0),
      status: ORDER_STATUS_OUT[x.trang_thai] || 'pending',
      createdAt: x.ngay_tao,
      invoice: x.so_hoa_don ? { number: x.so_hoa_don } : null,
      items: itemsRes.rows.map((y) => ({
        id: y.ma_chi_tiet,
        courseName: y.ten_khoa_hoc,
        course: y.ten_khoa_hoc,
        unitPrice: Number(y.don_gia || 0),
        amount: Number(y.don_gia || 0),
      })),
      payments: paymentsRes.rows.map((y) => {
        const mappedStatus = PAYMENT_STATUS_OUT[y.trang_thai] || 'pending';
        return {
          id: y.ma_thanh_toan,
          amount: Number(y.so_tien || 0),
          status: mappedStatus,
          transactionCode: y.ma_giao_dich_cong || '—',
          method: y.ten_cong,
          gateway: y.ten_cong,
          createdAt: y.thoi_gian_tao,
          time: y.thoi_gian_tao,
          confirmedBy: y.confirmed_by || (mappedStatus === 'success' ? 'Tự động' : null),
        };
      }),
    };
  },

  async createInvoice(orderId, adminId) {
    const id = assertUuid(orderId, 'Mã đơn hàng');
    const invoiceNumber = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const res = await withTransaction((txQuery) =>
      txQuery(
        `
        IF NOT EXISTS (SELECT 1 FROM dbo.don_hang WHERE ma_don_hang = @id AND trang_thai = N'da thanh toan')
          THROW 51000, 'ORDER_NOT_PAID', 1;
        IF NOT EXISTS (SELECT 1 FROM dbo.hoa_don WHERE ma_don_hang = @id)
          INSERT INTO dbo.hoa_don (ma_hoa_don, so_hoa_don, ma_don_hang, ma_admin_xuat)
          VALUES (NEWID(), @inv, @id, @admin);
        SELECT TOP 1 so_hoa_don FROM dbo.hoa_don WHERE ma_don_hang = @id;
        `,
        { id, inv: invoiceNumber, admin: adminId }
      )
    );
    return { invoiceNumber: res.rows[0]?.so_hoa_don || invoiceNumber };
  },

  async getPayments() {
    const res = await sqlQuery(
      `
      SELECT
        t.ma_thanh_toan,
        t.ma_don_hang,
        t.so_tien,
        t.ma_giao_dich_cong,
        t.trang_thai,
        t.thoi_gian_tao,
        g.ten_cong,
        nd.ho_ten,
        adm.ho_ten AS confirmed_by
      FROM dbo.thanh_toan t
      JOIN dbo.cong_thanh_toan g ON g.ma_cong = t.ma_cong
      JOIN dbo.don_hang dh ON dh.ma_don_hang = t.ma_don_hang
      JOIN dbo.nguoi_dung nd ON nd.id = dh.ma_hoc_vien
      LEFT JOIN dbo.nguoi_dung adm ON adm.id = t.ma_admin_xac_nhan
      ORDER BY t.thoi_gian_tao DESC
      `
    );
    return res.rows.map((x) => {
      const mappedStatus = PAYMENT_STATUS_OUT[x.trang_thai] || 'pending';
      return {
        id: x.ma_thanh_toan,
        orderId: x.ma_don_hang,
        user: x.ho_ten,
        amount: Number(x.so_tien || 0),
        gatewayTransId: x.ma_giao_dich_cong || '—',
        transactionId: x.ma_giao_dich_cong || null,
        method: x.ten_cong,
        gatewayName: x.ten_cong,
        gatewayCode: x.ten_cong,
        status: mappedStatus,
        createdAt: x.thoi_gian_tao,
        confirmedBy: x.confirmed_by || (mappedStatus === 'success' ? 'Tự động' : null),
      };
    });
  },

  async manualConfirmPayment(paymentId, adminId) {
    const id = assertUuid(paymentId, 'Mã giao dịch');
    const res = await withTransaction((txQuery) =>
      txQuery(
        `
        DECLARE @order UNIQUEIDENTIFIER;
        SELECT @order = t.ma_don_hang
        FROM dbo.thanh_toan t
        JOIN dbo.don_hang dh ON dh.ma_don_hang = t.ma_don_hang
        WHERE t.ma_thanh_toan = @id
          AND t.trang_thai = N'cho xu ly'
          AND dh.trang_thai IN (N'cho thanh toan', N'pending');

        IF @order IS NULL
          THROW 51002, 'Giao dịch không còn ở trạng thái chờ xác nhận.', 1;

        UPDATE dbo.thanh_toan
        SET trang_thai = N'thanh cong',
            ma_admin_xac_nhan = @admin,
            thoi_gian_xac_nhan = SYSDATETIME()
        WHERE ma_thanh_toan = @id;

        UPDATE dbo.don_hang
        SET trang_thai = N'da thanh toan',
            ngay_cap_nhat = SYSDATETIME()
        WHERE ma_don_hang = @order;

        MERGE dbo.dang_ky_khoa_hoc AS target
        USING (
          SELECT
            dh.ma_hoc_vien,
            ct.ma_khoa_hoc,
            dh.ma_don_hang,
            CASE
              WHEN kh.so_ngay_truy_cap IS NOT NULL THEN DATEADD(DAY, kh.so_ngay_truy_cap, SYSDATETIME())
              ELSE NULL
            END AS ngay_het_han
          FROM dbo.don_hang dh
          JOIN dbo.chi_tiet_don_hang ct ON ct.ma_don_hang = dh.ma_don_hang
          JOIN dbo.khoa_hoc kh ON kh.id = ct.ma_khoa_hoc
          WHERE dh.ma_don_hang = @order
        ) AS source
        ON (target.ma_hoc_vien = source.ma_hoc_vien AND target.ma_khoa_hoc = source.ma_khoa_hoc)
        WHEN MATCHED AND target.trang_thai <> N'dang hoc' THEN
          UPDATE SET
            target.trang_thai = N'dang hoc',
            target.ma_don_hang = source.ma_don_hang,
            target.ngay_bat_dau = SYSDATETIME(),
            target.ngay_het_han = source.ngay_het_han
        WHEN NOT MATCHED THEN
          INSERT (ma_dang_ky, ma_hoc_vien, ma_khoa_hoc, ma_don_hang, ngay_bat_dau, ngay_het_han, trang_thai)
          VALUES (NEWID(), source.ma_hoc_vien, source.ma_khoa_hoc, source.ma_don_hang, SYSDATETIME(), source.ngay_het_han, N'dang hoc');

        SELECT @order AS orderId;
        `,
        { id, admin: adminId }
      )
    );
    return {
      id,
      orderId: res.rows[0]?.orderId || null,
      status: 'success',
    };
  },

  async getPaymentGateways() {
    const res = await sqlQuery(
      `
      SELECT
        g.ma_cong,
        g.ten_cong,
        g.phi_giao_dich,
        g.kich_hoat,
        (SELECT COUNT(*) FROM dbo.thanh_toan t WHERE t.ma_cong = g.ma_cong) AS transaction_count
      FROM dbo.cong_thanh_toan g
      ORDER BY g.ten_cong ASC
      `
    );
    return res.rows.map((x) => ({
      id: x.ma_cong,
      name: x.ten_cong,
      code: x.ten_cong,
      feePercent: Number(x.phi_giao_dich || 0),
      isActive: Boolean(x.kich_hoat),
      transactionCount: Number(x.transaction_count || 0),
      description: '',
    }));
  },

  async createPaymentGateway({ name, feePercent = 0, isActive = true } = {}) {
    const cleanName = String(name || '').trim();
    const fee = Number(feePercent);
    if (!cleanName || !Number.isFinite(fee) || fee < 0 || fee > 100) {
      throw createHttpError(400, 'Tên cổng thanh toán và phí 0–100% hợp lệ là bắt buộc.');
    }
    const res = await sqlQuery(
      `
      DECLARE @newId UNIQUEIDENTIFIER = NEWID();
      INSERT INTO dbo.cong_thanh_toan (ma_cong, ten_cong, phi_giao_dich, kich_hoat)
      VALUES (@newId, @name, @fee, @active);
      SELECT ma_cong, ten_cong, phi_giao_dich, kich_hoat FROM dbo.cong_thanh_toan WHERE ma_cong = @newId;
      `,
      { name: cleanName, fee, active: isActive ? 1 : 0 }
    );
    const x = res.rows[0];
    return {
      id: x.ma_cong,
      name: x.ten_cong,
      code: x.ten_cong,
      feePercent: Number(x.phi_giao_dich || 0),
      isActive: Boolean(x.kich_hoat),
      transactionCount: 0,
    };
  },

  async updatePaymentGateway(gatewayId, { name, feePercent = 0, isActive = true } = {}) {
    const id = assertUuid(gatewayId, 'Mã cổng thanh toán');
    const cleanName = String(name || '').trim();
    const fee = Number(feePercent);
    if (!cleanName || !Number.isFinite(fee) || fee < 0 || fee > 100) {
      throw createHttpError(400, 'Thông tin cổng thanh toán không hợp lệ.');
    }
    const res = await sqlQuery(
      `
      UPDATE dbo.cong_thanh_toan
      SET ten_cong = @name, phi_giao_dich = @fee, kich_hoat = @active
      WHERE ma_cong = @id;
      SELECT ma_cong, ten_cong, phi_giao_dich, kich_hoat FROM dbo.cong_thanh_toan WHERE ma_cong = @id;
      `,
      { id, name: cleanName, fee, active: isActive ? 1 : 0 }
    );
    if (!res.rows[0]) throw createHttpError(404, 'Không tìm thấy cổng thanh toán.');
    const x = res.rows[0];
    return {
      id: x.ma_cong,
      name: x.ten_cong,
      code: x.ten_cong,
      feePercent: Number(x.phi_giao_dich || 0),
      isActive: Boolean(x.kich_hoat),
    };
  },

  async togglePaymentGateway(gatewayId) {
    const id = assertUuid(gatewayId, 'Mã cổng thanh toán');
    const res = await sqlQuery(
      `
      UPDATE dbo.cong_thanh_toan
      SET kich_hoat = 1 - kich_hoat
      WHERE ma_cong = @id;
      SELECT ma_cong, kich_hoat FROM dbo.cong_thanh_toan WHERE ma_cong = @id;
      `,
      { id }
    );
    if (!res.rows[0]) throw createHttpError(404, 'Không tìm thấy cổng thanh toán.');
    return { id: res.rows[0].ma_cong, isActive: Boolean(res.rows[0].kich_hoat) };
  },

  async getUserScoreStats() {
    // Tổng hợp điểm thật từ cả dbo.bai_lam (điểm bài kiểm tra) và dbo.bai_tap_nop (điểm bài tập)
    const distRes = await sqlQuery(`
      WITH AllScores AS (
        SELECT hoc_vien_id, CAST(diem_so AS FLOAT) AS score FROM dbo.bai_lam WHERE diem_so IS NOT NULL
        UNION ALL
        SELECT hoc_vien_id, CAST(diem AS FLOAT) AS score FROM dbo.bai_tap_nop WHERE diem IS NOT NULL
      )
      SELECT
        SUM(CASE WHEN score < 50 THEN 1 ELSE 0 END) AS range_0_49,
        SUM(CASE WHEN score >= 50 AND score < 70 THEN 1 ELSE 0 END) AS range_50_69,
        SUM(CASE WHEN score >= 70 AND score < 85 THEN 1 ELSE 0 END) AS range_70_84,
        SUM(CASE WHEN score >= 85 THEN 1 ELSE 0 END) AS range_85_plus,
        COUNT(*) AS totalGraded,
        ROUND(AVG(score), 1) AS avgScore
      FROM AllScores;
    `);

    const topRes = await sqlQuery(`
      WITH AllScores AS (
        SELECT hoc_vien_id, CAST(diem_so AS FLOAT) AS score FROM dbo.bai_lam WHERE diem_so IS NOT NULL
        UNION ALL
        SELECT hoc_vien_id, CAST(diem AS FLOAT) AS score FROM dbo.bai_tap_nop WHERE diem IS NOT NULL
      )
      SELECT TOP 8
        u.id,
        u.ho_ten AS hoTen,
        u.email,
        ROUND(AVG(s.score), 1) AS avgScore,
        COUNT(*) AS submissionsCount
      FROM AllScores s
      JOIN dbo.nguoi_dung u ON u.id = s.hoc_vien_id
      GROUP BY u.id, u.ho_ten, u.email
      ORDER BY avgScore DESC, submissionsCount DESC;
    `);

    const row = distRes.rows[0] || {};
    return {
      totalGraded: Number(row.totalGraded || 0),
      avgScore: Number(row.avgScore || 0),
      distribution: [
        { range: '0 - 49', count: Number(row.range_0_49 || 0) },
        { range: '50 - 69', count: Number(row.range_50_69 || 0) },
        { range: '70 - 84', count: Number(row.range_70_84 || 0) },
        { range: '85+', count: Number(row.range_85_plus || 0) },
      ],
      topStudents: (topRes.rows || []).map((s) => ({
        id: s.id,
        hoTen: s.hoTen,
        email: s.email,
        avgScore: Number(s.avgScore || 0),
        submissionsCount: Number(s.submissionsCount || 0),
      })),
    };
  },

  async getModerationItems({ scope = 'all' } = {}) {
    const normalizedScope = String(scope || 'all').toLowerCase().trim();
    const includeLessons = normalizedScope === 'all' || normalizedScope === 'lesson' || normalizedScope === 'lessons';
    const includeCourses = normalizedScope === 'all' || normalizedScope === 'course' || normalizedScope === 'courses';

    const [contentRes, courseRes] = await Promise.all([
      includeLessons
        ? sqlQuery(`
            SELECT
              nd.ma_noi_dung AS id,
              nd.tieu_de AS title,
              nd.loai_noi_dung AS rawType,
              nd.noi_dung AS previewContent,
              nd.duong_dan_video AS mediaUrl,
              nd.tai_lieu_dinh_kem AS attachmentUrl,
              nd.thoi_luong_phut AS durationMinutes,
              nd.trang_thai_duyet AS rawStatus,
              nd.ly_do_tu_choi AS reviewReason,
              nd.ngay_tao AS submittedAt,
              nd.ngay_duyet AS reviewedAt,
              c.ten_chuong AS chapterTitle,
              k.ten_khoa_hoc AS courseTitle,
              teacher.ho_ten AS teacher,
              reviewer.ho_ten AS reviewedBy
            FROM dbo.noi_dung_khoa_hoc nd
            INNER JOIN dbo.chuong_khoa_hoc c ON c.ma_chuong = nd.ma_chuong
            INNER JOIN dbo.khoa_hoc k ON k.id = c.ma_khoa_hoc
            LEFT JOIN dbo.nguoi_dung teacher ON teacher.id = k.nguoi_tao_id
            LEFT JOIN dbo.nguoi_dung reviewer ON reviewer.id = nd.ma_admin_duyet
            ORDER BY nd.ngay_tao DESC;
          `)
        : Promise.resolve({ rows: [] }),
      includeCourses
        ? sqlQuery(`
            SELECT
              k.id,
              k.ten_khoa_hoc AS title,
              k.mo_ta AS previewContent,
              k.anh_dai_dien AS mediaUrl,
              k.thoi_luong_gio AS durationHours,
              k.gia AS price,
              k.loai_ky_thi AS examType,
              k.trang_thai_duyet AS rawStatus,
              k.ngay_tao AS submittedAt,
              k.ngay_cap_nhat AS reviewedAt,
              dm.ten_danh_muc AS categoryName,
              teacher.ho_ten AS teacher
            FROM dbo.khoa_hoc k
            LEFT JOIN dbo.danh_muc_khoa_hoc dm ON dm.id = k.danh_muc_id
            LEFT JOIN dbo.nguoi_dung teacher ON teacher.id = k.nguoi_tao_id
            WHERE k.trang_thai <> N'da luu tru'
            ORDER BY k.ngay_tao DESC;
          `)
        : Promise.resolve({ rows: [] }),
    ]);

    const typeMap = {
      'bai doc': { typeKey: 'reading', type: 'Bài đọc' },
      video: { typeKey: 'video', type: 'Video bài giảng' },
      'tai lieu': { typeKey: 'document', type: 'Tài liệu' },
      'am thanh': { typeKey: 'audio', type: 'Âm thanh' },
      'bai tap': { typeKey: 'exercise', type: 'Bài tập' },
    };
    const statusMap = { 'cho duyet': 'pending', 'da duyet': 'approved', 'tu choi': 'rejected' };

    const lessonItems = (contentRes.rows || []).map((content) => {
      const { typeKey = 'document', type = 'Nội dung' } = typeMap[content.rawType] || {};
      const sortTs = content.submittedAt ? new Date(content.submittedAt).getTime() : 0;
      return {
        id: content.id,
        itemType: 'lesson',
        title: content.title,
        typeKey,
        type,
        courseOrChapter: [content.courseTitle, content.chapterTitle].filter(Boolean).join(' / '),
        teacher: content.teacher || 'Giảng viên',
        submittedAt: content.submittedAt ? new Date(content.submittedAt).toLocaleDateString('vi-VN') : '',
        duration: content.durationMinutes != null ? `${content.durationMinutes} phút` : '',
        status: statusMap[content.rawStatus] || 'pending',
        previewType: typeKey,
        previewContent: content.previewContent || '',
        mediaUrl: content.mediaUrl || '',
        attachmentUrl: content.attachmentUrl || '',
        reviewedBy: content.reviewedBy || '',
        reviewedAt: content.reviewedAt ? new Date(content.reviewedAt).toLocaleDateString('vi-VN') : '',
        reviewReason: content.reviewReason || '',
        _sortTs: sortTs,
      };
    });

    const courseItems = (courseRes.rows || []).map((course) => {
      const sortTs = course.submittedAt ? new Date(course.submittedAt).getTime() : 0;
      const mappedStatus = statusMap[course.rawStatus] || 'pending';
      const priceLabel = course.price == null
        ? 'Chưa đặt giá'
        : Number(course.price) === 0
          ? 'Miễn phí'
          : `${Number(course.price).toLocaleString('vi-VN')} ₫`;
      return {
        id: course.id,
        itemType: 'course',
        title: course.title,
        typeKey: 'course',
        type: 'Khóa học',
        courseOrChapter: [course.categoryName, course.examType === 'khong ap dung' ? null : course.examType, priceLabel]
          .filter(Boolean)
          .join(' • '),
        teacher: course.teacher || 'Giảng viên',
        submittedAt: course.submittedAt ? new Date(course.submittedAt).toLocaleDateString('vi-VN') : '',
        duration: course.durationHours != null ? `${course.durationHours} giờ` : '',
        status: mappedStatus,
        previewType: 'course',
        previewContent: course.previewContent || '',
        mediaUrl: course.mediaUrl || '',
        attachmentUrl: '',
        reviewedBy: mappedStatus === 'pending' ? '' : 'Quản trị viên',
        reviewedAt: mappedStatus !== 'pending' && course.reviewedAt ? new Date(course.reviewedAt).toLocaleDateString('vi-VN') : '',
        reviewReason: '',
        _sortTs: sortTs,
      };
    });

    return [...courseItems, ...lessonItems]
      .sort((a, b) => b._sortTs - a._sortTs)
      .map(({ _sortTs, ...item }) => item);
  },

  async approveModerationItem(itemId, adminId) {
    const id = assertUuid(itemId, 'Mã nội dung kiểm duyệt');
    return withTransaction(async (txQuery) => {
      const lessonRes = await txQuery(
        `UPDATE dbo.noi_dung_khoa_hoc
         SET trang_thai_duyet = N'da duyet', ma_admin_duyet = @adminId,
             ngay_duyet = SYSDATETIME(), ly_do_tu_choi = NULL
         OUTPUT inserted.ma_noi_dung AS id
         WHERE ma_noi_dung = @id AND trang_thai_duyet = N'cho duyet';`,
        { id, adminId }
      );
      if (lessonRes.rows[0]) {
        return { id, status: 'approved', itemType: 'lesson' };
      }

      const courseRes = await txQuery(
        `DECLARE @out TABLE (id UNIQUEIDENTIFIER, nguoi_tao_id UNIQUEIDENTIFIER, ten_khoa_hoc NVARCHAR(200));
         UPDATE dbo.khoa_hoc
         SET trang_thai_duyet = N'da duyet'
         OUTPUT inserted.id, inserted.nguoi_tao_id, inserted.ten_khoa_hoc INTO @out
         WHERE id = @id AND trang_thai_duyet = N'cho duyet';
         SELECT id, nguoi_tao_id, ten_khoa_hoc FROM @out;`,
        { id }
      );
      if (!courseRes.rows[0]) {
        throw createHttpError(404, 'Không tìm thấy nội dung hoặc khóa học đang chờ duyệt.');
      }
      const course = courseRes.rows[0];
      if (course.nguoi_tao_id) {
        await txQuery(
          `INSERT INTO dbo.thong_bao (nguoi_dung_id, tieu_de, noi_dung)
           VALUES (@uid, N'Khóa học đã được phê duyệt', @content);`,
          {
            uid: course.nguoi_tao_id,
            content: `Khóa học "${course.ten_khoa_hoc}" của bạn đã được quản trị viên phê duyệt.`,
          }
        );
      }
      return { id, status: 'approved', itemType: 'course' };
    });
  },

  async rejectModerationItem(itemId, reason, adminId) {
    const id = assertUuid(itemId, 'Mã nội dung kiểm duyệt');
    const cleanReason = String(reason || '').trim();
    if (!cleanReason) throw createHttpError(400, 'Cần có lý do từ chối.');
    if (cleanReason.length > 500) throw createHttpError(400, 'Lý do từ chối tối đa 500 ký tự.');

    return withTransaction(async (txQuery) => {
      const lessonRes = await txQuery(
        `UPDATE dbo.noi_dung_khoa_hoc
         SET trang_thai_duyet = N'tu choi', ma_admin_duyet = @adminId,
             ngay_duyet = SYSDATETIME(), ly_do_tu_choi = @reason
         OUTPUT inserted.ma_noi_dung AS id
         WHERE ma_noi_dung = @id AND trang_thai_duyet = N'cho duyet';`,
        { id, adminId, reason: cleanReason }
      );
      if (lessonRes.rows[0]) {
        return { id, status: 'rejected', reason: cleanReason, itemType: 'lesson' };
      }

      const courseRes = await txQuery(
        `DECLARE @out TABLE (id UNIQUEIDENTIFIER, nguoi_tao_id UNIQUEIDENTIFIER, ten_khoa_hoc NVARCHAR(200));
         UPDATE dbo.khoa_hoc
         SET trang_thai_duyet = N'tu choi', hien_thi = 0
         OUTPUT inserted.id, inserted.nguoi_tao_id, inserted.ten_khoa_hoc INTO @out
         WHERE id = @id AND trang_thai_duyet = N'cho duyet';
         SELECT id, nguoi_tao_id, ten_khoa_hoc FROM @out;`,
        { id }
      );
      if (!courseRes.rows[0]) {
        throw createHttpError(404, 'Không tìm thấy nội dung hoặc khóa học đang chờ duyệt.');
      }
      const course = courseRes.rows[0];
      if (course.nguoi_tao_id) {
        await txQuery(
          `INSERT INTO dbo.thong_bao (nguoi_dung_id, tieu_de, noi_dung)
           VALUES (@uid, N'Khóa học bị từ chối kiểm duyệt', @content);`,
          {
            uid: course.nguoi_tao_id,
            content: `Khóa học "${course.ten_khoa_hoc}" chưa được duyệt. Lý do: ${cleanReason}`,
          }
        );
      }
      return { id, status: 'rejected', reason: cleanReason, itemType: 'course' };
    });
  },

  async getClasses() {
    const res = await sqlQuery(`
      SELECT
        lh.id,
        lh.ten_lop AS name,
        lh.khoa_hoc_id AS courseId,
        kh.ten_khoa_hoc AS courseName,
        lh.giao_vien_id AS teacherId,
        nd.ho_ten AS teacherName,
        lh.si_so_toi_da AS maxStudents,
        lh.ngay_bat_dau AS startDate,
        lh.ngay_ket_thuc AS endDate,
        lh.trang_thai AS rawStatus,
        (SELECT COUNT(*) FROM dbo.ghi_danh gd WHERE gd.lop_hoc_id = lh.id AND gd.trang_thai = N'dang hoc') AS currentStudents
      FROM dbo.lop_hoc lh
      LEFT JOIN dbo.khoa_hoc kh ON kh.id = lh.khoa_hoc_id
      LEFT JOIN dbo.nguoi_dung nd ON nd.id = lh.giao_vien_id
      ORDER BY lh.ngay_tao DESC;
    `);
    return (res.rows || []).map((x) => {
      const cap = Number(x.maxStudents || 0);
      const count = Number(x.currentStudents || 0);
      return {
        id: x.id,
        name: x.name,
        courseId: x.courseId,
        courseName: x.courseName || '—',
        teacherId: x.teacherId,
        teacherName: x.teacherName || '—',
        capacity: cap,
        maxStudents: cap,
        studentsCount: count,
        currentStudents: count,
        startDate: x.startDate,
        endDate: x.endDate,
        status: CLASS_STATUS_OUT[x.rawStatus] || 'upcoming',
      };
    });
  },

  async getClassById(classId) {
    const id = assertUuid(classId, 'Mã lớp học');
    const [classRes, studentRes, sessionRes] = await Promise.all([
      sqlQuery(
        `
        SELECT
          lh.id, lh.ten_lop, lh.khoa_hoc_id, kh.ten_khoa_hoc,
          lh.giao_vien_id, nd.ho_ten AS ten_giao_vien,
          lh.si_so_toi_da, lh.ngay_bat_dau, lh.ngay_ket_thuc, lh.trang_thai
        FROM dbo.lop_hoc lh
        JOIN dbo.khoa_hoc kh ON kh.id = lh.khoa_hoc_id
        JOIN dbo.nguoi_dung nd ON nd.id = lh.giao_vien_id
        WHERE lh.id = @id;
        `,
        { id }
      ),
      sqlQuery(
        `
        SELECT
          u.id, u.ho_ten, u.email, u.so_dien_thoai,
          gd.diem_muc_tieu, gd.trang_thai,
          COUNT(DISTINCT lhc.id) AS attendance_count,
          SUM(CASE WHEN dd.trang_thai IN (N'co mat', N'di tre') THEN 1 ELSE 0 END) AS attended_count
        FROM dbo.ghi_danh gd
        JOIN dbo.nguoi_dung u ON u.id = gd.hoc_vien_id
        LEFT JOIN dbo.lich_hoc lhc ON lhc.lop_hoc_id = gd.lop_hoc_id
        LEFT JOIN dbo.diem_danh dd ON dd.lich_hoc_id = lhc.id AND dd.hoc_vien_id = u.id
        WHERE gd.lop_hoc_id = @id
        GROUP BY u.id, u.ho_ten, u.email, u.so_dien_thoai, gd.diem_muc_tieu, gd.trang_thai
        ORDER BY u.ho_ten ASC;
        `,
        { id }
      ),
      sqlQuery(
        `
        SELECT id, ngay_hoc, gio_bat_dau, gio_ket_thuc, phong_hoc, duong_link_online
        FROM dbo.lich_hoc
        WHERE lop_hoc_id = @id
        ORDER BY ngay_hoc, gio_bat_dau;
        `,
        { id }
      ),
    ]);

    const c = classRes.rows[0];
    if (!c) throw createHttpError(404, 'Không tìm thấy lớp học.');

    const students = (studentRes.rows || []).map((s) => ({
      id: s.id,
      name: s.ho_ten,
      email: s.email,
      phone: s.so_dien_thoai || '—',
      targetScore: s.diem_muc_tieu ?? '—',
      status: s.trang_thai === 'dang hoc' ? 'studying' : 'dropped',
      attendanceRate: s.attendance_count ? Math.round((s.attended_count / s.attendance_count) * 100) : 0,
    }));

    const sessions = (sessionRes.rows || []).map((s) => ({
      id: s.id,
      date: s.ngay_hoc,
      startsAt: s.gio_bat_dau,
      endsAt: s.gio_ket_thuc,
      room: s.phong_hoc,
      onlineLink: s.duong_link_online,
    }));

    return {
      id: c.id,
      name: c.ten_lop,
      courseId: c.khoa_hoc_id,
      courseName: c.ten_khoa_hoc,
      teacherId: c.giao_vien_id,
      teacher: c.ten_giao_vien,
      teacherName: c.ten_giao_vien,
      capacity: Number(c.si_so_toi_da || 0),
      maxStudents: Number(c.si_so_toi_da || 0),
      enrolled: students.filter((s) => s.status === 'studying').length,
      startDate: c.ngay_bat_dau ? String(c.ngay_bat_dau).slice(0, 10) : '',
      endDate: c.ngay_ket_thuc ? String(c.ngay_ket_thuc).slice(0, 10) : '',
      status: CLASS_STATUS_OUT[c.trang_thai] || 'upcoming',
      room: sessions.find((s) => s.room)?.room || null,
      onlineLink: sessions.find((s) => s.onlineLink)?.onlineLink || null,
      students,
      sessions,
    };
  },

  async createClass(payload = {}) {
    const tenLop = String(payload.name || payload.ten_lop || payload.tenLop || '').trim();
    if (!tenLop) throw createHttpError(400, 'Tên lớp học không được để trống.');
    if (tenLop.length > 100) throw createHttpError(400, 'Tên lớp học không được vượt quá 100 ký tự.');

    let courseId = payload.courseId || payload.khoa_hoc_id || null;
    if (courseId) {
      courseId = assertUuid(courseId, 'Mã khóa học');
    } else {
      const cRes = await sqlQuery('SELECT TOP 1 id FROM dbo.khoa_hoc ORDER BY ngay_tao DESC;');
      courseId = cRes.rows[0]?.id;
    }
    if (!courseId) throw createHttpError(400, 'Chưa có khóa học nào để tạo lớp.');

    let teacherId = payload.teacherId || payload.giao_vien_id || null;
    if (teacherId) {
      teacherId = assertUuid(teacherId, 'Mã giảng viên');
    } else {
      const tRes = await sqlQuery(
        `SELECT TOP 1 id FROM dbo.nguoi_dung WHERE vai_tro = N'giang vien' AND trang_thai = N'dang hoat dong' ORDER BY ngay_tao DESC;`
      );
      teacherId = tRes.rows[0]?.id;
    }
    if (!teacherId) throw createHttpError(400, 'Chưa có giảng viên nào đang hoạt động trong hệ thống.');

    const rawCap = payload.capacity ?? payload.maxStudents ?? payload.si_so_toi_da ?? 30;
    const maxStudents = Number(rawCap);
    if (!Number.isInteger(maxStudents) || maxStudents < 1 || maxStudents > 500) {
      throw createHttpError(400, 'Sĩ số tối đa phải là số nguyên từ 1 đến 500.');
    }

    const startDate = String(payload.startDate || payload.ngay_bat_dau || new Date().toISOString().slice(0, 10)).slice(0, 10);
    const endDate = String(payload.endDate || payload.ngay_ket_thuc || new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10)).slice(0, 10);
    const startObj = new Date(`${startDate}T00:00:00`);
    const endObj = new Date(`${endDate}T00:00:00`);
    if (Number.isNaN(startObj.getTime()) || Number.isNaN(endObj.getTime()) || endObj <= startObj) {
      throw createHttpError(400, 'Ngày kết thúc lớp học phải sau ngày bắt đầu.');
    }

    const trangThai = payload.status ? CLASS_STATUS_IN[String(payload.status).toLowerCase().trim()] : 'sap dien ra';
    if (!trangThai) throw createHttpError(400, 'Trạng thái lớp học không hợp lệ.');

    const [courseCheck, teacherCheck] = await Promise.all([
      sqlQuery('SELECT id FROM dbo.khoa_hoc WHERE id = @courseId;', { courseId }),
      sqlQuery(`SELECT id FROM dbo.nguoi_dung WHERE id = @teacherId AND vai_tro = N'giang vien' AND trang_thai = N'dang hoat dong';`, { teacherId }),
    ]);
    if (!courseCheck.rows[0]) throw createHttpError(404, 'Không tìm thấy khóa học.');
    if (!teacherCheck.rows[0]) throw createHttpError(404, 'Không tìm thấy giảng viên đang hoạt động.');

    const newId = crypto.randomUUID();
    await sqlQuery(
      `
      INSERT INTO dbo.lop_hoc (id, khoa_hoc_id, ten_lop, giao_vien_id, si_so_toi_da, ngay_bat_dau, ngay_ket_thuc, trang_thai)
      VALUES (@id, @courseId, @tenLop, @teacherId, @maxStudents, @startDate, @endDate, @trangThai);
      `,
      { id: newId, courseId, tenLop, teacherId, maxStudents, startDate, endDate, trangThai }
    );
    return {
      id: newId,
      name: tenLop,
      courseId,
      teacherId,
      capacity: maxStudents,
      maxStudents,
      studentsCount: 0,
      startDate,
      endDate,
      status: CLASS_STATUS_OUT[trangThai] || 'upcoming',
    };
  },

  async updateClass(classId, payload = {}) {
    const id = assertUuid(classId, 'Mã lớp học');
    const tenLop = String(payload.name || payload.ten_lop || payload.tenLop || '').trim();
    if (!tenLop) throw createHttpError(400, 'Tên lớp học không được để trống.');
    if (tenLop.length > 100) throw createHttpError(400, 'Tên lớp học không được vượt quá 100 ký tự.');

    const courseId = assertUuid(payload.courseId || payload.khoa_hoc_id, 'Mã khóa học');
    const teacherId = assertUuid(payload.teacherId || payload.giao_vien_id, 'Mã giảng viên');
    const maxStudents = Number(payload.capacity ?? payload.maxStudents ?? payload.si_so_toi_da);
    if (!Number.isInteger(maxStudents) || maxStudents < 1 || maxStudents > 500) {
      throw createHttpError(400, 'Sĩ số tối đa phải là số nguyên từ 1 đến 500.');
    }

    const startDate = String(payload.startDate || payload.ngay_bat_dau || '').slice(0, 10);
    const endDate = String(payload.endDate || payload.ngay_ket_thuc || '').slice(0, 10);
    const startObj = new Date(`${startDate}T00:00:00`);
    const endObj = new Date(`${endDate}T00:00:00`);
    if (Number.isNaN(startObj.getTime()) || Number.isNaN(endObj.getTime()) || endObj <= startObj) {
      throw createHttpError(400, 'Ngày kết thúc lớp học phải sau ngày bắt đầu.');
    }

    const mappedStatus = payload.status ? CLASS_STATUS_IN[String(payload.status).toLowerCase().trim()] : null;
    if (payload.status && !mappedStatus) {
      throw createHttpError(400, 'Trạng thái lớp học không hợp lệ.');
    }

    const res = await sqlQuery(
      `
      DECLARE @out TABLE (id UNIQUEIDENTIFIER, trang_thai NVARCHAR(20));
      UPDATE dbo.lop_hoc
      SET khoa_hoc_id = @courseId,
          ten_lop = @tenLop,
          giao_vien_id = @teacherId,
          si_so_toi_da = @maxStudents,
          ngay_bat_dau = @startDate,
          ngay_ket_thuc = @endDate,
          trang_thai = COALESCE(@trangThai, trang_thai)
      OUTPUT inserted.id, inserted.trang_thai INTO @out
      WHERE id = @id;
      SELECT id, trang_thai FROM @out;
      `,
      { id, courseId, tenLop, teacherId, maxStudents, startDate, endDate, trangThai: mappedStatus }
    );
    if (!res.rows[0]) throw createHttpError(404, 'Không tìm thấy lớp học.');
    return {
      id,
      name: tenLop,
      courseId,
      teacherId,
      capacity: maxStudents,
      maxStudents,
      startDate,
      endDate,
      status: CLASS_STATUS_OUT[res.rows[0].trang_thai] || 'upcoming',
    };
  },

  async deleteClass(classId) {
    const id = assertUuid(classId, 'Mã lớp học');
    const res = await sqlQuery(
      `DELETE FROM dbo.lop_hoc WHERE id = @id; SELECT @@ROWCOUNT AS affected;`,
      { id }
    );
    if (!res.rows[0]?.affected) throw createHttpError(404, 'Không tìm thấy lớp học.');
    return { id, deleted: true };
  },

  async updateClassStatus(classId, statusInput) {
    const id = assertUuid(classId, 'Mã lớp học');
    const trangThai = CLASS_STATUS_IN[String(statusInput || '').toLowerCase().trim()];
    if (!trangThai) throw createHttpError(400, 'Trạng thái lớp học không hợp lệ.');
    const res = await sqlQuery(
      `
      DECLARE @out TABLE (id UNIQUEIDENTIFIER, trang_thai NVARCHAR(20));
      UPDATE dbo.lop_hoc
      SET trang_thai = @trangThai
      OUTPUT inserted.id, inserted.trang_thai INTO @out
      WHERE id = @id;
      SELECT id, trang_thai FROM @out;
      `,
      { id, trangThai }
    );
    if (!res.rows[0]) throw createHttpError(404, 'Không tìm thấy lớp học.');
    return { id, status: CLASS_STATUS_OUT[res.rows[0].trang_thai] || 'upcoming' };
  },

  async addStudentToClass(classId, { email, targetScore } = {}) {
    const id = assertUuid(classId, 'Mã lớp học');
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) throw createHttpError(400, 'Vui lòng nhập email học viên.');

    const rawScore = String(targetScore ?? '').split('/')[0].trim();
    const score = rawScore ? Number(rawScore) : null;
    if (rawScore && !Number.isFinite(score)) {
      throw createHttpError(400, 'Điểm mục tiêu không hợp lệ.');
    }

    return withTransaction(async (txQuery) => {
      const clsRes = await txQuery(
        `
        SELECT l.id, l.si_so_toi_da,
               (SELECT COUNT(*) FROM dbo.ghi_danh gd WHERE gd.lop_hoc_id = l.id AND gd.trang_thai = N'dang hoc') AS currentCount
        FROM dbo.lop_hoc l
        WHERE l.id = @id;
        `,
        { id }
      );
      const cls = clsRes.rows[0];
      if (!cls) throw createHttpError(404, 'Không tìm thấy lớp học.');

      const stuRes = await txQuery(
        `SELECT id, ho_ten, email, so_dien_thoai FROM dbo.nguoi_dung WHERE email = @email AND vai_tro = N'hoc vien' AND trang_thai = N'dang hoat dong';`,
        { email: cleanEmail }
      );
      const student = stuRes.rows[0];
      if (!student) throw createHttpError(404, 'Không tìm thấy học viên đang hoạt động với email này.');

      const existingRes = await txQuery(
        `SELECT trang_thai FROM dbo.ghi_danh WHERE lop_hoc_id = @classId AND hoc_vien_id = @studentId;`,
        { classId: id, studentId: student.id }
      );
      const existing = existingRes.rows[0];

      if (!existing || existing.trang_thai !== 'dang hoc') {
        if (Number(cls.currentCount || 0) >= Number(cls.si_so_toi_da || 0)) {
          throw createHttpError(409, 'Lớp học đã đạt sĩ số tối đa.');
        }
      }

      if (existing) {
        await txQuery(
          `UPDATE dbo.ghi_danh SET trang_thai = N'dang hoc', diem_muc_tieu = @score WHERE lop_hoc_id = @classId AND hoc_vien_id = @studentId;`,
          { classId: id, studentId: student.id, score }
        );
      } else {
        await txQuery(
          `INSERT INTO dbo.ghi_danh (lop_hoc_id, hoc_vien_id, trang_thai, diem_muc_tieu) VALUES (@classId, @studentId, N'dang hoc', @score);`,
          { classId: id, studentId: student.id, score }
        );
      }

      return {
        id: student.id,
        name: student.ho_ten,
        email: student.email,
        phone: student.so_dien_thoai || '—',
        targetScore: score ?? '—',
        status: 'studying',
        attendanceRate: 0,
      };
    });
  },

  async updateStudentInClass(classId, studentId, status) {
    const cid = assertUuid(classId, 'Mã lớp học');
    const sid = assertUuid(studentId, 'Mã học viên');
    if (!['studying', 'dropped'].includes(status)) {
      throw createHttpError(400, 'Trạng thái ghi danh không hợp lệ.');
    }
    const trangThai = status === 'studying' ? 'dang hoc' : 'da nghi';
    if (status === 'studying') {
      const capRes = await sqlQuery(
        `
        SELECT l.si_so_toi_da,
               (SELECT COUNT(*) FROM dbo.ghi_danh gd WHERE gd.lop_hoc_id = l.id AND gd.trang_thai = N'dang hoc' AND gd.hoc_vien_id <> @sid) AS otherStudying
        FROM dbo.lop_hoc l
        WHERE l.id = @cid;
        `,
        { cid, sid }
      );
      const row = capRes.rows[0];
      if (!row) throw createHttpError(404, 'Không tìm thấy lớp học.');
      if (Number(row.otherStudying || 0) >= Number(row.si_so_toi_da || 0)) {
        throw createHttpError(409, 'Lớp học đã đạt sĩ số tối đa.');
      }
    }

    const res = await sqlQuery(
      `
      UPDATE dbo.ghi_danh
      SET trang_thai = @trangThai
      WHERE lop_hoc_id = @cid AND hoc_vien_id = @sid;
      SELECT @@ROWCOUNT AS affected;
      `,
      { cid, sid, trangThai }
    );
    if (!res.rows[0]?.affected) throw createHttpError(404, 'Không tìm thấy học viên trong lớp học.');
    return { classId: cid, studentId: sid, status };
  },
};
