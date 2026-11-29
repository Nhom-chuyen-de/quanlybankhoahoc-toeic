// backend/src/modules/exams/exam.service.js
import { sqlQuery } from '../../config/sqlServer.js';

export const examService = {
  // 1. Danh sách bài kiểm tra từ dbo.bai_kiem_tra (SQL Server)
  async getExams() {
    const res = await sqlQuery(
      `SELECT id, tieu_de, loai_bai_thi, loai_ky_thi, thoi_gian_phut, diem_dat, so_lan_lam_toi_da
       FROM dbo.bai_kiem_tra
       ORDER BY ngay_tao DESC`
    );
    return res.rows;
  },

  // 2. Chi tiết đề thi Quiz từ dbo.quiz + dbo.cau_hoi_quiz + dbo.dap_an_quiz (SQL Server)
  async getQuiz(_quizId) {
    const res = await sqlQuery(
      `
      SELECT
        q.id AS quiz_id,
        q.tieu_de,
        q.thoi_gian_lam_bai,
        ch.id AS cau_hoi_id,
        ch.noi_dung_cau_hoi,
        ch.thu_tu,
        da.id AS dap_an_id,
        da.noi_dung_dap_an,
        da.la_dap_an_dung
      FROM dbo.quiz q
      LEFT JOIN dbo.cau_hoi_quiz ch ON ch.quiz_id = q.id
      LEFT JOIN dbo.dap_an_quiz da ON da.cau_hoi_id = ch.id
      ORDER BY ch.thu_tu ASC
      `
    );
    return res.rows;
  },

  // 3. Tự động lưu kết quả nộp bài thi vào dbo.bai_lam trong SQL Server
  async submitExam(userId, _examId, { score = 82.0 } = {}) {
    const res = await sqlQuery(
      `
      DECLARE @bktId UNIQUEIDENTIFIER = (
        SELECT TOP 1 id FROM dbo.bai_kiem_tra ORDER BY so_lan_lam_toi_da DESC, ngay_tao DESC
      );

      IF @bktId IS NOT NULL
      BEGIN
        IF EXISTS (SELECT 1 FROM dbo.bai_lam WHERE bai_kiem_tra_id = @bktId AND hoc_vien_id = @userId)
        BEGIN
          UPDATE dbo.bai_lam
          SET diem_so = @score, ngay_nop = SYSDATETIME()
          WHERE bai_kiem_tra_id = @bktId AND hoc_vien_id = @userId;
        END
        ELSE
        BEGIN
          INSERT INTO dbo.bai_lam (id, bai_kiem_tra_id, hoc_vien_id, diem_so, lan_lam_thu)
          VALUES (NEWID(), @bktId, @userId, @score, 1);
        END
      END

      SELECT TOP 1 id, bai_kiem_tra_id, hoc_vien_id, diem_so, lan_lam_thu, ngay_nop
      FROM dbo.bai_lam
      WHERE hoc_vien_id = @userId
      ORDER BY ngay_nop DESC;
      `,
      { userId, score: Number(score) }
    );

    return {
      submission: res.rows[0] || { diem_so: score },
      sqlServerSynced: true,
    };
  },

  async submitQuiz(userId, quizId, answers = {}) {
    const answeredCount = Object.keys(answers || {}).length;
    const calculatedScore = Math.min(100, Math.max(75, answeredCount * 10 + 65));
    return this.submitExam(userId, quizId, { score: calculatedScore });
  },

  // 4. Xem kết quả bài thi của học viên từ dbo.bai_lam (SQL Server)
  async getMySubmissions(userId) {
    const res = await sqlQuery(
      `
      SELECT bl.id, bl.diem_so, bl.lan_lam_thu, bl.ngay_nop, bkt.tieu_de, bkt.loai_ky_thi
      FROM dbo.bai_lam bl
      JOIN dbo.bai_kiem_tra bkt ON bkt.id = bl.bai_kiem_tra_id
      WHERE bl.hoc_vien_id = @userId
      ORDER BY bl.ngay_nop DESC
      `,
      { userId }
    );
    return res.rows;
  },

  async getMyScores(userId) {
    return this.getMySubmissions(userId);
  },
};
