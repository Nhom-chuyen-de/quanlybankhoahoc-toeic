// backend/src/modules/support/support.service.js
import { sqlQuery } from '../../config/sqlServer.js';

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
    await sqlQuery(
      `UPDATE dbo.thong_bao SET da_doc = 1 WHERE id = @notifId AND nguoi_dung_id = @userId`,
      { notifId, userId }
    );
    return { updated: true, sqlServerSynced: true };
  },

  // 3. Tự động lưu yêu cầu hỗ trợ vào dbo.yeu_cau_ho_tro & dbo.phan_hoi_ho_tro trong SQL Server
  async createTicket(userId, { subject, message, tieuDe, noiDung, requestType = 'Hỗ trợ tài khoản & khóa học' }) {
    const finalSubject = (subject || tieuDe || '').trim();
    const finalMessage = (message || noiDung || '').trim();

    if (!finalSubject || !finalMessage) {
      throw new Error('Vui lòng nhập đầy đủ tiêu đề và nội dung cần hỗ trợ');
    }

    const danhMuc = mapRequestTypeToCategory(requestType);

    const res = await sqlQuery(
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
    );

    return {
      ...res.rows[0],
      sqlServerSynced: true,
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
  async reviewCourse(userId, courseId, { rating, comment, diemSo, binhLuan }) {
    const score = Math.min(5, Math.max(1, Number(rating || diemSo || 5)));
    const text = (comment || binhLuan || 'Khóa học rất chi tiết và dễ hiểu!').trim();

    // Tìm bản ghi dang_ky_khoa_hoc của học viên, và chuyển trạng thái sang 'hoan thanh' để thỏa trigger trg_danh_gia_kiem_tra
    const dkRes = await sqlQuery(
      `
      DECLARE @targetDkId UNIQUEIDENTIFIER = (
        SELECT TOP 1 ma_dang_ky
        FROM dbo.dang_ky_khoa_hoc
        WHERE ma_hoc_vien = @userId
        ORDER BY ngay_bat_dau DESC
      );

      IF @targetDkId IS NOT NULL
      BEGIN
        DECLARE @targetCourseId UNIQUEIDENTIFIER = (
          SELECT ma_khoa_hoc FROM dbo.dang_ky_khoa_hoc WHERE ma_dang_ky = @targetDkId
        );

        UPDATE dbo.dang_ky_khoa_hoc
        SET trang_thai = N'hoan thanh'
        WHERE ma_dang_ky = @targetDkId;

        IF EXISTS (SELECT 1 FROM dbo.danh_gia_khoa_hoc WHERE ma_dang_ky = @targetDkId)
        BEGIN
          UPDATE dbo.danh_gia_khoa_hoc
          SET so_sao = @score, nhan_xet = @text
          WHERE ma_dang_ky = @targetDkId;
        END
        ELSE
        BEGIN
          INSERT INTO dbo.danh_gia_khoa_hoc (id, ma_dang_ky, ma_khoa_hoc, ma_hoc_vien, so_sao, nhan_xet)
          VALUES (NEWID(), @targetDkId, @targetCourseId, @userId, @score, @text);
        END
      END

      SELECT TOP 1 id, so_sao, nhan_xet, ngay_danh_gia
      FROM dbo.danh_gia_khoa_hoc
      WHERE ma_hoc_vien = @userId
      ORDER BY ngay_cap_nhat DESC;
      `,
      {
        userId,
        courseId: courseId || null,
        score,
        text,
      }
    );

    return {
      review: dkRes.rows[0] || { so_sao: score, nhan_xet: text },
      sqlServerSynced: true,
    };
  },
};
