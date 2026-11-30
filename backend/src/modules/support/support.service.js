// backend/src/modules/support/support.service.js
import { sqlQuery, withTransaction, isLiveSqlConnected } from '../../config/sqlServer.js';

function mapRequestTypeToCategory(requestType = '') {
  const lower = String(requestType).toLowerCase();
  if (lower.includes('kỹ thuật') || lower.includes('phòng thi') || lower.includes('bài học')) return 'ky thuat';
  if (lower.includes('tài khoản')) return 'tai khoan';
  if (lower.includes('khóa học')) return 'khoa hoc';
  return 'khac';
}

export const supportService = {
  // 1. Lấy danh sách thông báo từ dbo.thong_bao (SQL Server)
  async getNotifications(userId) {
    const res = await sqlQuery(
      `SELECT id, tieu_de, noi_dung, da_doc, ngay_tao
       FROM dbo.thong_bao
       WHERE nguoi_dung_id = @userId
       ORDER BY ngay_tao DESC`,
      { userId }
    );
    return res.rows.map((n) => ({
      id: n.id,
      title: n.tieu_de,
      message: n.noi_dung,
      isRead: Boolean(n.da_doc),
      createdAt: n.ngay_tao,
    }));
  },

  // 2. Đánh dấu thông báo đã đọc trong dbo.thong_bao (SQL Server)
  async markNotificationRead(userId, notifId) {
    const result = await sqlQuery(
      `UPDATE dbo.thong_bao SET da_doc = 1 WHERE id = @notifId AND nguoi_dung_id = @userId`,
      { notifId, userId }
    );
    if (!result.rowsAffected) {
      const error = new Error('Không tìm thấy thông báo của học viên');
      error.status = 404;
      throw error;
    }
    return { updated: true, sqlServerSynced: isLiveSqlConnected() };
  },

  // 3. Tự động lưu yêu cầu hỗ trợ vào dbo.yeu_cau_ho_tro & dbo.phan_hoi_ho_tro trong SQL Server
  async createTicket(userId, { subject, message, tieuDe, noiDung, requestType = 'Hỗ trợ tài khoản & khóa học' } = {}) {
    const rawSubject = subject ?? tieuDe;
    const rawMessage = message ?? noiDung;
    if (typeof rawSubject !== 'string' || typeof rawMessage !== 'string') {
      throw new Error('Tiêu đề và nội dung yêu cầu phải là văn bản');
    }
    const finalSubject = rawSubject.trim();
    const finalMessage = rawMessage.trim();

    if (!finalSubject || !finalMessage) {
      throw new Error('Vui lòng nhập đầy đủ tiêu đề và nội dung cần hỗ trợ');
    }
    if (finalSubject.length > 200 || finalMessage.length > 5000) {
      throw new Error('Tiêu đề tối đa 200 ký tự và nội dung tối đa 5.000 ký tự');
    }

    const danhMuc = mapRequestTypeToCategory(requestType);

    const res = await withTransaction((txQuery) => txQuery(
      `
      DECLARE @ticketId UNIQUEIDENTIFIER = NEWID();
      INSERT INTO dbo.yeu_cau_ho_tro (id, nguoi_dung_id, tieu_de, danh_muc, trang_thai, do_uu_tien)
      VALUES (@ticketId, @userId, @tieuDe, @danhMuc, N'moi', N'trung binh');

      INSERT INTO dbo.phan_hoi_ho_tro (id, yeu_cau_id, nguoi_gui_id, noi_dung)
      VALUES (NEWID(), @ticketId, @userId, @noiDung);

      SELECT id, tieu_de, danh_muc, trang_thai, ngay_tao
      FROM dbo.yeu_cau_ho_tro
      WHERE id = @ticketId;
      `,
      {
        userId,
        tieuDe: finalSubject,
        danhMuc,
        noiDung: finalMessage,
      }
    ));

    if (!res.rows[0]) throw new Error('Không thể lưu yêu cầu hỗ trợ');
    return {
      ...res.rows[0],
      sqlServerSynced: isLiveSqlConnected(),
    };
  },

  // 4. Lấy danh sách ticket của học viên từ dbo.yeu_cau_ho_tro
  async getMyTickets(userId) {
    const res = await sqlQuery(
      `SELECT id, tieu_de, danh_muc, trang_thai, do_uu_tien, ngay_tao
       FROM dbo.yeu_cau_ho_tro
       WHERE nguoi_dung_id = @userId
       ORDER BY ngay_tao DESC`,
      { userId }
    );
    return res.rows;
  },

  // 5. Lấy danh sách chứng chỉ của học viên từ dbo.chung_chi
  async getMyCertificates(userId) {
    const res = await sqlQuery(
      `
      SELECT cc.id, cc.so_chung_chi, cc.ngay_cap, cc.trang_thai, kh.ten_khoa_hoc
      FROM dbo.chung_chi cc
      JOIN dbo.dang_ky_khoa_hoc dk ON dk.ma_dang_ky = cc.ma_dang_ky
      JOIN dbo.khoa_hoc kh ON kh.id = dk.ma_khoa_hoc
      WHERE dk.ma_hoc_vien = @userId
      ORDER BY cc.ngay_cap DESC
      `,
      { userId }
    );
    return res.rows;
  },

  // 6. Tự động lưu đánh giá sao khóa học vào dbo.danh_gia_khoa_hoc trong SQL Server
  async reviewCourse(userId, courseId, { rating, comment, diemSo, binhLuan } = {}) {
    if (!courseId) throw new Error('Thiếu mã khóa học cần đánh giá');
    const rawScore = rating ?? diemSo;
    const score = Number(rawScore);
    if (!Number.isInteger(score) || score < 1 || score > 5) {
      throw new Error('Số sao phải là số nguyên từ 1 đến 5');
    }
    const rawText = comment ?? binhLuan ?? '';
    if (typeof rawText !== 'string') throw new Error('Nhận xét phải là văn bản');
    const text = rawText.trim();
    if (text.length > 2000) throw new Error('Nhận xét tối đa 2.000 ký tự');

    const review = await withTransaction(async (txQuery) => {
      const enrollmentRes = await txQuery(
        `SELECT TOP 1 ma_dang_ky FROM dbo.dang_ky_khoa_hoc WITH (UPDLOCK, HOLDLOCK)
         WHERE ma_hoc_vien = @userId AND ma_khoa_hoc = @courseId AND trang_thai = N'hoan thanh'
         ORDER BY ngay_bat_dau DESC`,
        { userId, courseId }
      );
      const enrollmentId = enrollmentRes.rows[0]?.ma_dang_ky;
      if (!enrollmentId) throw new Error('Chỉ có thể đánh giá khóa học đã hoàn thành');

      const result = await txQuery(
        `
        IF EXISTS (SELECT 1 FROM dbo.danh_gia_khoa_hoc WHERE ma_dang_ky = @enrollmentId)
        BEGIN
          UPDATE dbo.danh_gia_khoa_hoc
          SET so_sao = @score, nhan_xet = @text, ngay_cap_nhat = SYSDATETIME()
          WHERE ma_dang_ky = @enrollmentId;
        END
        ELSE
        BEGIN
          INSERT INTO dbo.danh_gia_khoa_hoc (id, ma_dang_ky, ma_khoa_hoc, ma_hoc_vien, so_sao, nhan_xet)
          VALUES (NEWID(), @enrollmentId, @courseId, @userId, @score, @text);
        END

        SELECT TOP 1 id, so_sao, nhan_xet, ngay_danh_gia, ngay_cap_nhat
        FROM dbo.danh_gia_khoa_hoc
        WHERE ma_dang_ky = @enrollmentId;
        `,
        { userId, courseId, enrollmentId, score, text }
      );
      if (!result.rows[0]) throw new Error('Không thể lưu đánh giá khóa học');
      return result.rows[0];
    });

    return { review, sqlServerSynced: isLiveSqlConnected() };
  },
};
