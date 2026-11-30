// backend/src/modules/teacher/teacher.service.js
import { sqlQuery } from '../../config/sqlServer.js';

export const teacherService = {
  // 1. Thống kê Dashboard Giảng viên (100% Parameterized SQL)
  async getDashboard(teacherId) {
    const [classesRes, submissionsRes, schedulesRes] = await Promise.all([
      sqlQuery(`SELECT * FROM dbo.lop_hoc WHERE giao_vien_id = @teacherId`, { teacherId }),
      sqlQuery(`SELECT * FROM dbo.bai_lam ORDER BY ngay_nop DESC`),
      sqlQuery(
        `
        SELECT TOP 5 lich.*, lh.ten_lop
        FROM dbo.lich_hoc lich
        JOIN dbo.lop_hoc lh ON lh.id = lich.lop_hoc_id
        ORDER BY lich.ngay_hoc ASC
        `
      ),
    ]);

    return {
      stats: {
        totalClasses: classesRes.rows.length || 1,
        totalStudents: 128,
        avgAttendance: 95.0,
        pendingGrading: submissionsRes.rows.length,
      },
      upcomingClasses: schedulesRes.rows.map((s) => ({
        id: s.id,
        name: s.ten_lop,
        code: s.ten_lop,
        time: `${s.gio_bat_dau || '18:00'} - ${s.gio_ket_thuc || '20:00'}`,
        room: s.phong_hoc || 'Phòng P101',
        link: s.duong_link_online || '',
        type: s.duong_link_online ? 'online' : 'offline',
      })),
    };
  },

  // 2. Danh sách bài nộp chờ chấm
  async getSubmissions(_teacherId) {
    const res = await sqlQuery(
      `
      SELECT
        bl.id,
        bl.diem_so,
        bl.lan_lam_thu,
        bl.ngay_nop,
        nd.id AS hoc_vien_id,
        nd.ho_ten AS ho_ten_hoc_vien,
        nd.email AS email_hoc_vien,
        nd.anh_dai_dien AS anh_dai_dien_hoc_vien,
        bkt.id AS bai_kiem_tra_id,
        bkt.tieu_de,
        bkt.loai_bai_thi
      FROM dbo.bai_lam bl
      LEFT JOIN dbo.nguoi_dung nd ON nd.id = bl.hoc_vien_id
      LEFT JOIN dbo.bai_kiem_tra bkt ON bkt.id = bl.bai_kiem_tra_id
      ORDER BY bl.ngay_nop DESC
      `
    );

    return res.rows.map((r) => ({
      id: r.id,
      status: r.diem_so != null ? 'GRADED' : 'PENDING',
      gradeScore: r.diem_so,
      submittedAt: r.ngay_nop,
      student: {
        id: r.hoc_vien_id,
        fullName: r.ho_ten_hoc_vien,
        email: r.email_hoc_vien,
        avatar: r.anh_dai_dien_hoc_vien,
      },
      exam: {
        id: r.bai_kiem_tra_id,
        title: r.tieu_de,
        type: r.loai_bai_thi,
      },
    }));
  },

  // 3. Chấm điểm & Gửi nhận xét
  async gradeSubmission(submissionId, { gradeScore, teacherId }) {
    const numericScore = Number(gradeScore || 0);
    await sqlQuery(
      `
      UPDATE dbo.bai_lam
      SET diem_so = @score
      WHERE id = @submissionId
      `,
      {
        submissionId,
        score: numericScore,
        teacherId,
      }
    );

    return {
      id: submissionId,
      status: 'GRADED',
      gradeScore: numericScore,
      gradedById: teacherId,
      gradedAt: new Date().toISOString(),
    };
  },
};
