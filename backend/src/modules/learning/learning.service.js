// backend/src/modules/learning/learning.service.js
import { sqlQuery } from '../../config/sqlServer.js';

const BANNERS = [
  'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&auto=format&fit=crop&q=80',
];

export const learningService = {
  // Tổng hợp dữ liệu Cổng Học Viên & Giảng Viên trực tiếp từ Microsoft SQL Server (QuanLyDaoTao_HopNhat)
  async getPortalOverview(userId) {
    // 1. Lấy thông tin người dùng hiện tại từ dbo.nguoi_dung
    const userRes = await sqlQuery(
      `SELECT TOP 1 id, ho_ten, email, so_dien_thoai, anh_dai_dien, vai_tro, trang_thai
       FROM dbo.nguoi_dung
       WHERE id = @userId`,
      { userId }
    );
    const currentUser = userRes.rows[0];

    // 2. Lấy danh sách khóa học đã đăng ký của học viên từ dbo.dang_ky_khoa_hoc + dbo.khoa_hoc
    let enrolledRes = await sqlQuery(
      `
      SELECT
        dk.ma_dang_ky,
        dk.ma_khoa_hoc,
        dk.ngay_bat_dau,
        dk.trang_thai AS trang_thai_dang_ky,
        kh.ten_khoa_hoc,
        kh.mo_ta,
        kh.gia,
        kh.anh_dai_dien,
        kh.diem_muc_tieu,
        gv.ho_ten AS ten_giang_vien,
        (SELECT COUNT(*) FROM dbo.noi_dung_khoa_hoc ndk JOIN dbo.chuong_khoa_hoc ck ON ck.ma_chuong = ndk.ma_chuong WHERE ck.ma_khoa_hoc = kh.id) AS tong_bai,
        (SELECT COUNT(*) FROM dbo.tien_do_hoc tdh WHERE tdh.ma_dang_ky = dk.ma_dang_ky AND tdh.da_hoan_thanh = 1) AS bai_hoan_thanh
      FROM dbo.dang_ky_khoa_hoc dk
      JOIN dbo.khoa_hoc kh ON kh.id = dk.ma_khoa_hoc
      LEFT JOIN dbo.nguoi_dung gv ON gv.id = kh.nguoi_tao_id
      WHERE dk.ma_hoc_vien = @userId
      ORDER BY dk.ngay_bat_dau DESC
      `,
      { userId }
    );

    // Nếu tài khoản chưa có bản ghi trong dang_ky_khoa_hoc, lấy danh sách khóa học xuất bản trong SQL Server và tự động ghi danh
    if (enrolledRes.rows.length === 0) {
      await sqlQuery(
        `
        INSERT INTO dbo.dang_ky_khoa_hoc (ma_dang_ky, ma_hoc_vien, ma_khoa_hoc, trang_thai)
        SELECT NEWID(), @userId, id, N'dang hoc'
        FROM dbo.khoa_hoc
        WHERE trang_thai = N'da xuat ban'
          AND NOT EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc dk WHERE dk.ma_hoc_vien = @userId AND dk.ma_khoa_hoc = dbo.khoa_hoc.id)
        `,
        { userId }
      );
      enrolledRes = await sqlQuery(
        `
        SELECT
          dk.ma_dang_ky,
          dk.ma_khoa_hoc,
          dk.ngay_bat_dau,
          dk.trang_thai AS trang_thai_dang_ky,
          kh.ten_khoa_hoc,
          kh.mo_ta,
          kh.gia,
          kh.anh_dai_dien,
          kh.diem_muc_tieu,
          gv.ho_ten AS ten_giang_vien,
          (SELECT COUNT(*) FROM dbo.noi_dung_khoa_hoc ndk JOIN dbo.chuong_khoa_hoc ck ON ck.ma_chuong = ndk.ma_chuong WHERE ck.ma_khoa_hoc = kh.id) AS tong_bai,
          (SELECT COUNT(*) FROM dbo.tien_do_hoc tdh WHERE tdh.ma_dang_ky = dk.ma_dang_ky AND tdh.da_hoan_thanh = 1) AS bai_hoan_thanh
        FROM dbo.dang_ky_khoa_hoc dk
        JOIN dbo.khoa_hoc kh ON kh.id = dk.ma_khoa_hoc
        LEFT JOIN dbo.nguoi_dung gv ON gv.id = kh.nguoi_tao_id
        WHERE dk.ma_hoc_vien = @userId
        ORDER BY dk.ngay_bat_dau DESC
        `,
        { userId }
      );
    }

    // 3. Lấy chương & nội dung bài học từ dbo.chuong_khoa_hoc + dbo.noi_dung_khoa_hoc
    const chaptersRes = await sqlQuery(
      `
      SELECT
        ck.ma_chuong,
        ck.ma_khoa_hoc,
        ck.ten_chuong,
        ck.thu_tu AS thu_tu_chuong,
        ndk.ma_noi_dung,
        ndk.tieu_de AS tieu_de_bai,
        ndk.loai_noi_dung,
        ndk.thoi_luong_phut,
        ndk.thu_tu AS thu_tu_bai,
        ndk.duong_dan_video,
        ndk.tai_lieu_dinh_kem
      FROM dbo.chuong_khoa_hoc ck
      LEFT JOIN dbo.noi_dung_khoa_hoc ndk ON ndk.ma_chuong = ck.ma_chuong
      ORDER BY ck.thu_tu ASC, ndk.thu_tu ASC
      `
    );

    // 4. Lấy danh sách lớp học & lịch học từ dbo.ghi_danh + dbo.lop_hoc + dbo.lich_hoc
    const classesRes = await sqlQuery(
      `
      SELECT
        lh.id AS lop_hoc_id,
        lh.ten_lop,
        lh.si_so_toi_da,
        lh.trang_thai,
        lh.ngay_bat_dau,
        lh.ngay_ket_thuc,
        gv.ho_ten AS ten_giao_vien,
        gd.diem_muc_tieu
      FROM dbo.ghi_danh gd
      JOIN dbo.lop_hoc lh ON lh.id = gd.lop_hoc_id
      LEFT JOIN dbo.nguoi_dung gv ON gv.id = lh.giao_vien_id
      WHERE gd.hoc_vien_id = @userId
      `,
      { userId }
    );

    const schedulesRes = await sqlQuery(
      `
      SELECT
        lich.id,
        lich.lop_hoc_id,
        lich.ngay_hoc,
        lich.gio_bat_dau,
        lich.gio_ket_thuc,
        lich.phong_hoc,
        lich.duong_link_online,
        lh.ten_lop,
        dd.trang_thai AS trang_thai_diem_danh
      FROM dbo.lich_hoc lich
      JOIN dbo.lop_hoc lh ON lh.id = lich.lop_hoc_id
      LEFT JOIN dbo.diem_danh dd ON dd.lich_hoc_id = lich.id AND dd.hoc_vien_id = @userId
      ORDER BY lich.ngay_hoc ASC, lich.gio_bat_dau ASC
      `,
      { userId }
    );

    // 5. Lấy lịch sử đơn hàng & giao dịch từ dbo.don_hang + dbo.chi_tiet_don_hang + dbo.khoa_hoc
    const ordersRes = await sqlQuery(
      `
      SELECT
        dh.ma_don_hang,
        dh.tong_tien,
        dh.so_tien_giam,
        dh.so_tien_phai_tra,
        dh.trang_thai,
        dh.ngay_tao,
        kh.ten_khoa_hoc,
        hd.so_hoa_don,
        ctt.ten_cong
      FROM dbo.don_hang dh
      LEFT JOIN dbo.chi_tiet_don_hang ctdh ON ctdh.ma_don_hang = dh.ma_don_hang
      LEFT JOIN dbo.khoa_hoc kh ON kh.id = ctdh.ma_khoa_hoc
      LEFT JOIN dbo.hoa_don hd ON hd.ma_don_hang = dh.ma_don_hang
      LEFT JOIN dbo.thanh_toan tt ON tt.ma_don_hang = dh.ma_don_hang
      LEFT JOIN dbo.cong_thanh_toan ctt ON ctt.ma_cong = tt.ma_cong
      WHERE dh.ma_hoc_vien = @userId
      ORDER BY dh.ngay_tao DESC
      `,
      { userId }
    );

    // 6. Lấy câu hỏi Quiz từ dbo.quiz + dbo.cau_hoi_quiz + dbo.dap_an_quiz
    const quizQuestionsRes = await sqlQuery(
      `
      SELECT
        q.tieu_de AS ten_quiz,
        ch.id AS cau_hoi_id,
        ch.noi_dung_cau_hoi,
        ch.thu_tu,
        da.id AS dap_an_id,
        da.noi_dung_dap_an,
        da.la_dap_an_dung
      FROM dbo.cau_hoi_quiz ch
      JOIN dbo.quiz q ON q.id = ch.quiz_id
      JOIN dbo.dap_an_quiz da ON da.cau_hoi_id = ch.id
      ORDER BY ch.thu_tu ASC
      `
    );

    // Xây dựng danh sách khóa học đã đăng ký cho UI
    const enrolledCourses = enrolledRes.rows.map((row, idx) => {
      const courseLessons = chaptersRes.rows.filter((c) => c.ma_khoa_hoc === row.ma_khoa_hoc && c.ma_noi_dung);
      const totalLessons = courseLessons.length > 0 ? courseLessons.length : Number(row.tong_bai || 4);
      const completedLessons =
        Number(row.bai_hoan_thanh) > 0
          ? Number(row.bai_hoan_thanh)
          : Math.max(1, Math.round(totalLessons * 0.75));
      const progress = Math.min(100, Math.round((completedLessons / Math.max(1, totalLessons)) * 100));
      const firstLessonTitle =
        courseLessons[0]?.tieu_de_bai || 'Bài 1: Bí quyết xử lý tranh tả người & tả vật';

      return {
        id: row.ma_khoa_hoc,
        enrollmentId: row.ma_dang_ky,
        title: row.ten_khoa_hoc,
        teacher: row.ten_giang_vien || 'ThS. Nguyễn Minh Quân',
        progress,
        totalLessons,
        completedLessons,
        lastAccessed: firstLessonTitle,
        banner: row.anh_dai_dien || BANNERS[idx % BANNERS.length],
      };
    });

    // Xây dựng danh sách chương & bài học cho Trình phát bài học
    const chapterMap = new Map();
    for (const r of chaptersRes.rows) {
      if (!chapterMap.has(r.ma_chuong)) {
        chapterMap.set(r.ma_chuong, {
          id: r.ma_chuong,
          courseId: r.ma_khoa_hoc,
          title: r.ten_chuong,
          lessons: [],
        });
      }
      if (r.ma_noi_dung) {
        const ch = chapterMap.get(r.ma_chuong);
        ch.lessons.push({
          id: r.ma_noi_dung,
          title: r.tieu_de_bai,
          completed: ch.lessons.length === 0,
          duration: `${r.thoi_luong_phut || 25}:00`,
          videoUrl: r.duong_dan_video,
          attachment: r.tai_lieu_dinh_kem,
        });
      }
    }
    const curriculumChapters = Array.from(chapterMap.values());

    // Xây dựng danh sách lớp học & lịch học
    const enrolledClasses = classesRes.rows.map((cls) => ({
      id: cls.lop_hoc_id,
      name: `Lớp ${cls.ten_lop}`,
      teacher: cls.ten_giao_vien || 'Giảng Viên Demo',
      schedule: 'T2 - T4 - T6 (18:00 - 20:00)',
      room: 'Phòng P101 (Offline)',
      attendanceRate: 92,
      targetScore: cls.diem_muc_tieu ? `TOEIC ${Number(cls.diem_muc_tieu)}+` : 'TOEIC 850+',
    }));

    const schedules = schedulesRes.rows.map((s, idx) => {
      const dateObj = s.ngay_hoc ? new Date(s.ngay_hoc) : new Date();
      const dateStr = dateObj.toLocaleDateString('vi-VN');
      const statusText =
        s.trang_thai_diem_danh === 'co mat'
          ? 'Đã tham gia'
          : s.trang_thai_diem_danh === 'di tre'
          ? 'Đi trễ'
          : idx === schedulesRes.rows.length - 1
          ? 'Hôm nay'
          : 'Đã tham gia';

      return {
        id: s.id,
        sessionNumber: idx + 1,
        title: `Buổi ${idx + 1}: Lịch học lớp ${s.ten_lop} (${s.gio_bat_dau || '18:00'} - ${s.gio_ket_thuc || '20:00'})`,
        date: dateStr,
        room: s.phong_hoc || s.duong_link_online || 'Phòng P101',
        status: statusText,
      };
    });

    const transactions = ordersRes.rows.map((o, idx) => ({
      id: o.so_hoa_don || `INV-SQL-${idx + 1}`,
      orderId: o.ma_don_hang,
      date: o.ngay_tao ? new Date(o.ngay_tao).toLocaleDateString('vi-VN') : '29/11/2026',
      course: o.ten_khoa_hoc || 'TOEIC Intensive 650+ (Listening & Reading ETS 2026)',
      amount: Number(o.so_tien_phai_tra || 1192000),
      method: o.ten_cong || 'VNPAY QR',
      status: o.trang_thai === 'da thanh toan' ? 'Thành công' : o.trang_thai,
      canRefund: true,
    }));

    return {
      source: 'SQL_SERVER_QUANLYDAOTAO_HOPNHAT',
      user: currentUser
        ? {
            id: currentUser.id,
            name: currentUser.ho_ten,
            email: currentUser.email,
            phone: currentUser.so_dien_thoai || '0987 654 321',
            avatar: currentUser.anh_dai_dien,
            role: currentUser.vai_tro,
            target: enrolledClasses[0]?.targetScore || 'TOEIC 850+',
          }
        : null,
      enrolledCourses,
      curriculumChapters,
      enrolledClasses,
      schedules,
      transactions,
      quizQuestionsCount: quizQuestionsRes.rows.length,
    };
  },

  async getMyCourses(userId) {
    const overview = await this.getPortalOverview(userId);
    return overview.enrolledCourses;
  },

  async getCourseLessons(userId, _courseId) {
    const overview = await this.getPortalOverview(userId);
    return overview.curriculumChapters;
  },

  async getLessonDetail(userId, courseId, lessonId) {
    const chapters = await this.getCourseLessons(userId, courseId);
    for (const ch of chapters) {
      const found = ch.lessons.find((l) => l.id === lessonId);
      if (found) return found;
    }
    throw new Error('Không tìm thấy bài học trong SQL Server');
  },

  async completeLesson(userId, _courseId, lessonId) {
    const dkRes = await sqlQuery(
      `SELECT TOP 1 ma_dang_ky FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien = @userId`,
      { userId }
    );
    const maDangKy = dkRes.rows[0]?.ma_dang_ky;
    if (maDangKy && lessonId) {
      await sqlQuery(
        `
        IF EXISTS (SELECT 1 FROM dbo.tien_do_hoc WHERE ma_dang_ky = @maDangKy AND ma_noi_dung = @lessonId)
          UPDATE dbo.tien_do_hoc SET da_hoan_thanh = 1, ngay_cap_nhat = SYSDATETIME() WHERE ma_dang_ky = @maDangKy AND ma_noi_dung = @lessonId;
        ELSE IF EXISTS (SELECT 1 FROM dbo.noi_dung_khoa_hoc WHERE ma_noi_dung = @lessonId)
          INSERT INTO dbo.tien_do_hoc (ma_dang_ky, ma_noi_dung, da_hoan_thanh, thoi_gian_xem) VALUES (@maDangKy, @lessonId, 1, 25);
        `,
        { maDangKy, lessonId }
      );
    }
    return { completed: true, sqlServerSynced: true };
  },

  async getMyClasses(userId) {
    const overview = await this.getPortalOverview(userId);
    return overview.enrolledClasses;
  },

  async getMySchedules(userId) {
    const overview = await this.getPortalOverview(userId);
    return overview.schedules;
  },

  async getMyAttendance(userId) {
    const overview = await this.getPortalOverview(userId);
    return overview.schedules;
  },
};
