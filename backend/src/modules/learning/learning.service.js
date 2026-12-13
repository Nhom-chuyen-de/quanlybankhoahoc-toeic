// backend/src/modules/learning/learning.service.js
import { sqlQuery, sameId, withTransaction, isLiveSqlConnected } from '../../config/sqlServer.js';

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
        (SELECT COUNT(DISTINCT tdh.ma_noi_dung)
         FROM dbo.tien_do_hoc tdh
         JOIN dbo.noi_dung_khoa_hoc ndk ON ndk.ma_noi_dung = tdh.ma_noi_dung
         JOIN dbo.chuong_khoa_hoc ck ON ck.ma_chuong = ndk.ma_chuong AND ck.ma_khoa_hoc = kh.id
         WHERE tdh.ma_dang_ky = dk.ma_dang_ky AND tdh.da_hoan_thanh = 1) AS bai_hoan_thanh
      FROM dbo.dang_ky_khoa_hoc dk
      JOIN dbo.khoa_hoc kh ON kh.id = dk.ma_khoa_hoc
      LEFT JOIN dbo.nguoi_dung gv ON gv.id = kh.nguoi_tao_id
      WHERE dk.ma_hoc_vien = @userId
        AND (
          dk.trang_thai = N'hoan thanh'
          OR (
            dk.trang_thai = N'dang hoc'
            AND (dk.ngay_het_han IS NULL OR dk.ngay_het_han >= SYSDATETIME())
          )
        )
      ORDER BY dk.ngay_bat_dau DESC
      `,
      { userId }
    );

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
        ndk.noi_dung AS noi_dung_bai,
        ndk.thoi_luong_phut,
        ndk.thu_tu AS thu_tu_bai,
        ndk.duong_dan_video,
        ndk.tai_lieu_dinh_kem,
        CASE WHEN EXISTS (
          SELECT 1
          FROM dbo.tien_do_hoc tdh
          JOIN dbo.dang_ky_khoa_hoc dk ON dk.ma_dang_ky = tdh.ma_dang_ky
          WHERE tdh.ma_noi_dung = ndk.ma_noi_dung
            AND tdh.da_hoan_thanh = 1
            AND dk.ma_hoc_vien = @userId
            AND dk.ma_khoa_hoc = ck.ma_khoa_hoc
            AND (
              dk.trang_thai = N'hoan thanh'
              OR (dk.trang_thai = N'dang hoc' AND (dk.ngay_het_han IS NULL OR dk.ngay_het_han >= SYSDATETIME()))
            )
        ) THEN 1 ELSE 0 END AS da_hoan_thanh
      FROM dbo.chuong_khoa_hoc ck
      LEFT JOIN dbo.noi_dung_khoa_hoc ndk
        ON ndk.ma_chuong = ck.ma_chuong
       AND ISNULL(ndk.trang_thai_duyet, N'da duyet') = N'da duyet'
      ORDER BY ck.thu_tu ASC, ndk.thu_tu ASC
      `,
      { userId }
    );

    // 4. Lấy danh sách lớp học & lịch học từ dbo.ghi_danh + dbo.lop_hoc + dbo.lich_hoc (chỉ cho ghi danh hợp lệ hoặc đăng ký còn hiệu lực)
    const classesRes = await sqlQuery(
      `
      SELECT DISTINCT
        lh.id AS lop_hoc_id,
        lh.khoa_hoc_id,
        lh.ten_lop,
        kh.ten_khoa_hoc,
        lh.si_so_toi_da,
        lh.trang_thai,
        lh.ngay_bat_dau,
        lh.ngay_ket_thuc,
        gv.ho_ten AS ten_giao_vien,
        gd.diem_muc_tieu
      FROM dbo.lop_hoc lh
      LEFT JOIN dbo.khoa_hoc kh ON kh.id = lh.khoa_hoc_id
      LEFT JOIN dbo.nguoi_dung gv ON gv.id = lh.giao_vien_id
      LEFT JOIN dbo.ghi_danh gd ON gd.lop_hoc_id = lh.id AND gd.hoc_vien_id = @userId
      WHERE lh.trang_thai <> N'da huy'
        AND (
          (gd.hoc_vien_id IS NOT NULL AND gd.trang_thai = N'dang hoc')
          OR EXISTS (
            SELECT 1
            FROM dbo.dang_ky_khoa_hoc dk
            WHERE dk.ma_hoc_vien = @userId
              AND dk.ma_khoa_hoc = lh.khoa_hoc_id
              AND (
                dk.trang_thai = N'hoan thanh'
                OR (dk.trang_thai = N'dang hoc' AND (dk.ngay_het_han IS NULL OR dk.ngay_het_han >= SYSDATETIME()))
              )
          )
        )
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
      WHERE lh.trang_thai <> N'da huy'
        AND (
          EXISTS (
            SELECT 1 FROM dbo.ghi_danh gd
            WHERE gd.lop_hoc_id = lich.lop_hoc_id
              AND gd.hoc_vien_id = @userId
              AND gd.trang_thai = N'dang hoc'
          )
          OR EXISTS (
            SELECT 1
            FROM dbo.dang_ky_khoa_hoc dk
            WHERE dk.ma_hoc_vien = @userId
              AND dk.ma_khoa_hoc = lh.khoa_hoc_id
              AND (
                dk.trang_thai = N'hoan thanh'
                OR (dk.trang_thai = N'dang hoc' AND (dk.ngay_het_han IS NULL OR dk.ngay_het_han >= SYSDATETIME()))
              )
          )
        )
      ORDER BY lich.ngay_hoc ASC, lich.gio_bat_dau ASC
      `,
      { userId }
    );

    // 5. Lấy lịch sử đơn hàng & giao dịch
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
        ctt.ten_cong,
        (
          SELECT TOP 1 yc.trang_thai
          FROM dbo.thanh_toan tt2
          JOIN dbo.yeu_cau_hoan_tien yc ON yc.ma_thanh_toan = tt2.ma_thanh_toan
          WHERE tt2.ma_don_hang = dh.ma_don_hang
          ORDER BY yc.ngay_yeu_cau DESC
        ) AS refund_status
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

    // 6. Lấy câu hỏi Quiz
    const quizQuestionsRes = await sqlQuery(
      `
      SELECT
        q.tieu_de AS ten_quiz,
        ch.id AS cau_hoi_id,
        ch.noi_dung_cau_hoi,
        ch.thu_tu,
        da.id AS dap_an_id,
        da.noi_dung_dap_an
      FROM dbo.cau_hoi_quiz ch
      JOIN dbo.quiz q ON q.id = ch.quiz_id
      JOIN dbo.dap_an_quiz da ON da.cau_hoi_id = ch.id
      ORDER BY ch.thu_tu ASC
      `
    );

    // Xây dựng danh sách khóa học đã đăng ký cho UI (so sánh UUID không phân biệt hoa/thường)
    const enrolledCourses = enrolledRes.rows.map((row, idx) => {
      const courseLessons = chaptersRes.rows.filter(
        (c) => sameId(c.ma_khoa_hoc, row.ma_khoa_hoc) && c.ma_noi_dung
      );
      const totalLessons = courseLessons.length;
      const completedLessons = Number(row.bai_hoan_thanh || 0);
      const progress = Math.min(100, Math.round((completedLessons / Math.max(1, totalLessons)) * 100));
      const firstLessonTitle = courseLessons[0]?.tieu_de_bai || null;

      return {
        id: row.ma_khoa_hoc,
        enrollmentId: row.ma_dang_ky,
        title: row.ten_khoa_hoc,
        status: row.trang_thai_dang_ky,
        teacher: row.ten_giang_vien || null,
        progress,
        totalLessons,
        completedLessons,
        lastAccessed: firstLessonTitle,
        banner: row.anh_dai_dien || BANNERS[idx % BANNERS.length],
      };
    });

    // Xây dựng danh sách chương & bài học
    const enrolledCourseIds = new Set(enrolledRes.rows.map((row) => String(row.ma_khoa_hoc).toLowerCase()));
    const chapterMap = new Map();
    for (const r of chaptersRes.rows) {
      if (!enrolledCourseIds.has(String(r.ma_khoa_hoc).toLowerCase())) continue;
      const chapKey = String(r.ma_chuong || '').toLowerCase();
      if (!chapterMap.has(chapKey)) {
        chapterMap.set(chapKey, {
          id: r.ma_chuong,
          courseId: r.ma_khoa_hoc,
          title: r.ten_chuong,
          lessons: [],
        });
      }
      if (r.ma_noi_dung) {
        const ch = chapterMap.get(chapKey);
        ch.lessons.push({
          id: r.ma_noi_dung,
          title: r.tieu_de_bai,
          contentType: r.loai_noi_dung || 'video',
          contentText: r.noi_dung_bai || '',
          completed: Number(r.da_hoan_thanh) === 1,
          duration: r.thoi_luong_phut == null ? null : `${r.thoi_luong_phut}:00`,
          videoUrl: r.duong_dan_video,
          attachment: r.tai_lieu_dinh_kem,
        });
      }
    }
    const curriculumChapters = Array.from(chapterMap.values());

    // Xây dựng danh sách lớp học & lịch học
    const enrolledClasses = classesRes.rows.map((cls) => {
      const clsSchedules = schedulesRes.rows.filter((s) => sameId(s.lop_hoc_id, cls.lop_hoc_id));
      const markedAttendance = clsSchedules.filter((s) => Boolean(s.trang_thai_diem_danh));
      const presentCount = markedAttendance.filter((s) =>
        ['co mat', 'di tre'].includes(String(s.trang_thai_diem_danh).toLowerCase())
      ).length;
      const attendanceRate =
        markedAttendance.length > 0 ? Math.round((presentCount / markedAttendance.length) * 100) : null;
      const firstSchedule = clsSchedules[0];
      const scheduleSummary = firstSchedule
        ? `${firstSchedule.gio_bat_dau || '18:00'} - ${firstSchedule.gio_ket_thuc || '20:00'}`
        : cls.ngay_bat_dau
          ? `Khai giảng ${new Date(cls.ngay_bat_dau).toLocaleDateString('vi-VN')}`
          : null;

      return {
        id: cls.lop_hoc_id,
        courseId: cls.khoa_hoc_id || null,
        courseTitle: cls.ten_khoa_hoc || null,
        name: `Lớp ${cls.ten_lop}`,
        teacher: cls.ten_giao_vien || null,
        targetScore: cls.diem_muc_tieu ? `TOEIC ${Number(cls.diem_muc_tieu)}+` : null,
        schedule: scheduleSummary,
        room: firstSchedule?.phong_hoc || null,
        onlineLink: firstSchedule?.duong_link_online || null,
        attendanceRate,
      };
    });

    const schedules = schedulesRes.rows.map((s, idx) => {
      const dateObj = s.ngay_hoc ? new Date(s.ngay_hoc) : new Date();
      const dateStr = dateObj.toLocaleDateString('vi-VN');
      const attLower = String(s.trang_thai_diem_danh || '').toLowerCase().trim();
      const statusText =
        attLower === 'co mat'
          ? 'Đã tham gia'
          : attLower === 'di tre'
          ? 'Đi trễ'
          : attLower === 'co phep'
          ? 'Nghỉ có phép'
          : attLower
          ? 'Vắng mặt'
          : 'Chưa điểm danh';

      return {
        id: s.id,
        classId: s.lop_hoc_id,
        sessionNumber: idx + 1,
        title: `Buổi ${idx + 1}: Lịch học lớp ${s.ten_lop} (${s.gio_bat_dau || '18:00'} - ${s.gio_ket_thuc || '20:00'})`,
        date: dateStr,
        room: s.phong_hoc || null,
        onlineLink: s.duong_link_online || null,
        status: statusText,
        attendanceStatus: attLower || null,
      };
    });

    const transactions = ordersRes.rows.map((o) => {
      const raw = String(o.trang_thai || '').toLowerCase();
      const isPaid = ['da thanh toan', 'paid'].includes(raw);
      const isPending = ['cho thanh toan', 'pending'].includes(raw);
      const refundRaw = String(o.refund_status || '').toLowerCase().trim();
      const statusLabel = isPaid
        ? 'Thành công'
        : isPending
          ? 'Chờ thanh toán'
          : raw === 'da huy'
            ? 'Đã hủy'
            : raw === 'that bai'
              ? 'Thất bại'
              : raw === 'da hoan tien'
                ? 'Đã hoàn tiền'
                : raw === 'hoan tien mot phan'
                  ? 'Hoàn tiền một phần'
                  : o.trang_thai;
      return {
        id: o.so_hoa_don || o.ma_don_hang,
        orderId: o.ma_don_hang,
        date: o.ngay_tao ? new Date(o.ngay_tao).toLocaleDateString('vi-VN') : null,
        course: o.ten_khoa_hoc || null,
        amount: Number(o.so_tien_phai_tra || 0),
        method: o.ten_cong || null,
        status: statusLabel,
        rawStatus: o.trang_thai,
        refundStatus: o.refund_status || null,
        canRefund: isPaid && !['cho xu ly', 'da chap nhan', 'da hoan tien'].includes(refundRaw),
      };
    });

    return {
      source: 'SQL_SERVER_QUANLYDAOTAO_HOPNHAT',
      user: currentUser
        ? {
            id: currentUser.id,
            name: currentUser.ho_ten,
            email: currentUser.email,
            phone: currentUser.so_dien_thoai || null,
            avatar: currentUser.anh_dai_dien,
            role: currentUser.vai_tro,
            target: enrolledClasses[0]?.targetScore || null,
          }
        : null,
      enrolledCourses,
      curriculumChapters,
      enrolledClasses,
      schedules,
      transactions,
      quizQuestionsCount: quizQuestionsRes.rows.length,
      certificates: await (async () => {
        try {
          const certRes = await sqlQuery(
            `SELECT cc.id, cc.so_chung_chi, cc.ngay_cap, cc.ngay_het_han, cc.trang_thai, kh.ten_khoa_hoc
             FROM dbo.chung_chi cc
             INNER JOIN dbo.dang_ky_khoa_hoc dk ON dk.ma_dang_ky = cc.ma_dang_ky
             INNER JOIN dbo.khoa_hoc kh ON kh.id = dk.ma_khoa_hoc
             WHERE dk.ma_hoc_vien = @userId
             ORDER BY cc.ngay_cap DESC`,
            { userId }
          );
          return certRes.rows.map((c) => ({
            id: c.id,
            code: c.so_chung_chi,
            course: c.ten_khoa_hoc,
            issuedDate: c.ngay_cap ? new Date(c.ngay_cap).toLocaleDateString('vi-VN') : '',
            expiryDate: c.ngay_het_han ? new Date(c.ngay_het_han).toLocaleDateString('vi-VN') : null,
            status: c.trang_thai || 'hieu luc',
          }));
        } catch {
          return [];
        }
      })(),
      assignments: await (async () => {
        try {
          const assignmentsRes = await sqlQuery(
            `
              SELECT
                bt.id,
                bt.lop_hoc_id,
                bt.tieu_de,
                bt.mo_ta,
                bt.han_nop,
                lh.ten_lop,
                btn.id AS submission_id,
                btn.duong_dan_file,
                btn.ngay_nop,
                btn.diem,
                btn.nhan_xet
              FROM dbo.bai_tap bt
              INNER JOIN dbo.lop_hoc lh ON lh.id = bt.lop_hoc_id
              LEFT JOIN dbo.bai_tap_nop btn ON btn.bai_tap_id = bt.id AND btn.hoc_vien_id = @userId
              WHERE EXISTS (
                SELECT 1 FROM dbo.ghi_danh gd
                WHERE gd.lop_hoc_id = lh.id
                  AND gd.hoc_vien_id = @userId
                  AND gd.trang_thai = N'dang hoc'
              )
              OR EXISTS (
                SELECT 1
                FROM dbo.dang_ky_khoa_hoc dk
                WHERE dk.ma_hoc_vien = @userId
                  AND dk.ma_khoa_hoc = lh.khoa_hoc_id
                  AND (
                    dk.trang_thai = N'hoan thanh'
                    OR (dk.trang_thai = N'dang hoc' AND (dk.ngay_het_han IS NULL OR dk.ngay_het_han >= SYSDATETIME()))
                  )
              )
              ORDER BY bt.han_nop ASC, bt.id DESC
            `,
            { userId }
          );
          return assignmentsRes.rows.map((a) => ({
            id: a.id,
            classId: a.lop_hoc_id,
            className: a.ten_lop,
            title: a.tieu_de,
            description: a.mo_ta || '',
            dueDate: a.han_nop ? new Date(a.han_nop).toLocaleString('vi-VN') : null,
            submissionId: a.submission_id || null,
            submittedFile: a.duong_dan_file || '',
            submittedAt: a.ngay_nop ? new Date(a.ngay_nop).toLocaleString('vi-VN') : null,
            score: a.diem !== null && a.diem !== undefined ? Number(a.diem) : null,
            feedback: a.nhan_xet || '',
          }));
        } catch {
          return [];
        }
      })(),
    };
  },

  async getMyCourses(userId) {
    const overview = await this.getPortalOverview(userId);
    return overview.enrolledCourses;
  },

  async getCourseLessons(userId, courseId) {
    const overview = await this.getPortalOverview(userId);
    const hasEnrollment = overview.enrolledCourses.some((course) => sameId(course.id, courseId));
    if (!hasEnrollment) throw new Error('Bạn chưa đăng ký khóa học này');
    return overview.curriculumChapters.filter((chapter) => sameId(chapter.courseId, courseId));
  },

  async getLessonDetail(userId, courseId, lessonId) {
    const chapters = await this.getCourseLessons(userId, courseId);
    for (const ch of chapters) {
      const found = sameId(ch.courseId, courseId) && ch.lessons.find((l) => sameId(l.id, lessonId));
      if (found) return found;
    }
    throw new Error('Không tìm thấy bài học trong SQL Server');
  },

  async completeLesson(userId, courseId, lessonId) {
    await this.getLessonDetail(userId, courseId, lessonId);
    const completion = await withTransaction(async (txQuery) => {
      const dkRes = await txQuery(
        `SELECT TOP 1 ma_dang_ky FROM dbo.dang_ky_khoa_hoc WITH (UPDLOCK, HOLDLOCK)
         WHERE ma_hoc_vien = @userId AND ma_khoa_hoc = @courseId
           AND (
             trang_thai = N'hoan thanh'
             OR (trang_thai = N'dang hoc' AND (ngay_het_han IS NULL OR ngay_het_han >= SYSDATETIME()))
           )
         ORDER BY ngay_bat_dau DESC`,
        { userId, courseId }
      );
      const maDangKy = dkRes.rows[0]?.ma_dang_ky;
      if (!maDangKy) throw new Error('Bạn chưa đăng ký khóa học này');

      await txQuery(
        `
        IF EXISTS (SELECT 1 FROM dbo.tien_do_hoc WHERE ma_dang_ky = @maDangKy AND ma_noi_dung = @lessonId)
          UPDATE dbo.tien_do_hoc SET da_hoan_thanh = 1, ngay_cap_nhat = SYSDATETIME() WHERE ma_dang_ky = @maDangKy AND ma_noi_dung = @lessonId;
        ELSE
          INSERT INTO dbo.tien_do_hoc (ma_dang_ky, ma_noi_dung, da_hoan_thanh, thoi_gian_xem) VALUES (@maDangKy, @lessonId, 1, 25);
        `,
        { maDangKy, lessonId }
      );
      await txQuery(
        `
        UPDATE dk SET trang_thai = N'hoan thanh'
        FROM dbo.dang_ky_khoa_hoc dk
        WHERE dk.ma_dang_ky = @maDangKy
          AND EXISTS (
            SELECT 1 FROM dbo.chuong_khoa_hoc ck
            JOIN dbo.noi_dung_khoa_hoc ndk ON ndk.ma_chuong = ck.ma_chuong
            WHERE ck.ma_khoa_hoc = dk.ma_khoa_hoc
          )
          AND NOT EXISTS (
            SELECT 1 FROM dbo.chuong_khoa_hoc ck
            JOIN dbo.noi_dung_khoa_hoc ndk ON ndk.ma_chuong = ck.ma_chuong
            WHERE ck.ma_khoa_hoc = dk.ma_khoa_hoc
              AND NOT EXISTS (
                SELECT 1 FROM dbo.tien_do_hoc tdh
                WHERE tdh.ma_dang_ky = dk.ma_dang_ky
                  AND tdh.ma_noi_dung = ndk.ma_noi_dung
                  AND tdh.da_hoan_thanh = 1
              )
          );
        `,
        { maDangKy }
      );
      return { completed: true };
    });
    return { ...completion, sqlServerSynced: isLiveSqlConnected() };
  },

  async uncompleteLesson(userId, courseId, lessonId) {
    await this.getLessonDetail(userId, courseId, lessonId);
    await withTransaction(async (txQuery) => {
      const dkRes = await txQuery(
        `SELECT TOP 1 ma_dang_ky FROM dbo.dang_ky_khoa_hoc WITH (UPDLOCK, HOLDLOCK)
         WHERE ma_hoc_vien = @userId AND ma_khoa_hoc = @courseId
           AND (
             trang_thai = N'hoan thanh'
             OR (trang_thai = N'dang hoc' AND (ngay_het_han IS NULL OR ngay_het_han >= SYSDATETIME()))
           )
         ORDER BY ngay_bat_dau DESC`,
        { userId, courseId }
      );
      const maDangKy = dkRes.rows[0]?.ma_dang_ky;
      if (!maDangKy) throw new Error('Bạn chưa đăng ký khóa học này');

      await txQuery(
        `UPDATE dbo.tien_do_hoc SET da_hoan_thanh = 0, ngay_cap_nhat = SYSDATETIME()
         WHERE ma_dang_ky = @maDangKy AND ma_noi_dung = @lessonId`,
        { maDangKy, lessonId }
      );
      await txQuery(
        `UPDATE dbo.dang_ky_khoa_hoc
         SET trang_thai = N'dang hoc'
         WHERE ma_dang_ky = @maDangKy AND trang_thai = N'hoan thanh'`,
        { maDangKy }
      );
    });
    return { completed: false, sqlServerSynced: isLiveSqlConnected() };
  },

  async getLessonNotes(userId, courseId, lessonId) {
    await this.getLessonDetail(userId, courseId, lessonId);
    const res = await sqlQuery(
      `SELECT id, hoc_vien_id, ma_noi_dung, moc_thoi_gian, noi_dung, ngay_tao
       FROM dbo.ghi_chu_bai_hoc
       WHERE hoc_vien_id = @userId AND ma_noi_dung = @lessonId
       ORDER BY ngay_tao DESC`,
      { userId, lessonId }
    );
    return res.rows.map((n) => ({
      id: n.id,
      lessonId: n.ma_noi_dung,
      timestamp: n.moc_thoi_gian || '00:00',
      content: n.noi_dung,
      createdAt: n.ngay_tao,
    }));
  },

  async addLessonNote(userId, courseId, lessonId, { noiDung, content, mocThoiGian = '00:00', timestamp } = {}) {
    await this.getLessonDetail(userId, courseId, lessonId);
    const rawContent = noiDung ?? content;
    if (typeof rawContent !== 'string' || !rawContent.trim()) {
      throw new Error('Vui lòng nhập nội dung ghi chú');
    }
    const cleanContent = rawContent.trim();
    if (cleanContent.length > 2000) {
      throw new Error('Nội dung ghi chú tối đa 2.000 ký tự');
    }
    const cleanTime = String(mocThoiGian ?? timestamp ?? '00:00').trim().slice(0, 20) || '00:00';
    const res = await sqlQuery(
      `DECLARE @newId UNIQUEIDENTIFIER = NEWID();
       INSERT INTO dbo.ghi_chu_bai_hoc (id, hoc_vien_id, ma_noi_dung, moc_thoi_gian, noi_dung)
       VALUES (@newId, @userId, @lessonId, @mocThoiGian, @noiDung);
       SELECT TOP 1 id, hoc_vien_id, ma_noi_dung, moc_thoi_gian, noi_dung, ngay_tao
       FROM dbo.ghi_chu_bai_hoc WHERE id = @newId;`,
      { userId, lessonId, mocThoiGian: cleanTime, noiDung: cleanContent }
    );
    const row = res.rows[0];
    return {
      id: row?.id,
      lessonId: row?.ma_noi_dung || lessonId,
      timestamp: row?.moc_thoi_gian || cleanTime,
      content: row?.noi_dung || cleanContent,
      createdAt: row?.ngay_tao || new Date().toISOString(),
    };
  },

  async deleteLessonNote(userId, courseId, lessonId, noteId) {
    if (!noteId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(noteId))) {
      throw new Error('Mã ghi chú không hợp lệ');
    }
    await this.getLessonDetail(userId, courseId, lessonId);
    const res = await sqlQuery(
      `DELETE FROM dbo.ghi_chu_bai_hoc
       WHERE id = @noteId AND hoc_vien_id = @userId AND ma_noi_dung = @lessonId`,
      { noteId, userId, lessonId }
    );
    if (!res.rowsAffected) {
      throw new Error('Không tìm thấy ghi chú của bạn để xóa');
    }
    return { deleted: true };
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

  async submitAssignment(userId, assignmentId, duongDanFile) {
    const fileUrl = String(duongDanFile || '').trim();
    if (!fileUrl) {
      throw new Error('Vui lòng nhập đường dẫn hoặc nội dung bài nộp');
    }
    if (/^(javascript:|data:text\/html|vbscript:)/i.test(fileUrl)) {
      throw new Error('Đường dẫn bài nộp không hợp lệ');
    }
    const btId = String(assignmentId || '').trim();
    if (!btId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(btId)) {
      throw new Error('Mã bài tập không hợp lệ');
    }

    const authCheck = await sqlQuery(
      `SELECT TOP 1 bt.id, bt.lop_hoc_id, lh.khoa_hoc_id
       FROM dbo.bai_tap bt
       INNER JOIN dbo.lop_hoc lh ON lh.id = bt.lop_hoc_id
       WHERE bt.id = @btId
         AND lh.trang_thai <> N'da huy'
         AND (
           EXISTS (
             SELECT 1 FROM dbo.ghi_danh gd
             WHERE gd.lop_hoc_id = bt.lop_hoc_id
               AND gd.hoc_vien_id = @userId
               AND gd.trang_thai = N'dang hoc'
           )
           OR EXISTS (
             SELECT 1 FROM dbo.dang_ky_khoa_hoc dk
             WHERE dk.ma_hoc_vien = @userId
               AND dk.ma_khoa_hoc = lh.khoa_hoc_id
               AND (
                 dk.trang_thai = N'hoan thanh'
                 OR (dk.trang_thai = N'dang hoc' AND (dk.ngay_het_han IS NULL OR dk.ngay_het_han >= SYSDATETIME()))
               )
           )
         )`,
      { btId, userId }
    );

    if (authCheck.rows.length === 0) {
      throw new Error('Bạn chưa ghi danh lớp học hoặc chưa đăng ký khóa học chứa bài tập này');
    }

    // Chỉ đồng bộ ghi_danh cho học viên ĐÃ ĐƯỢC XÁC THỰC sở hữu khóa học/lớp học và lớp còn sĩ số
    await sqlQuery(
      `INSERT INTO dbo.ghi_danh (lop_hoc_id, hoc_vien_id, trang_thai)
       SELECT bt.lop_hoc_id, @userId, N'dang hoc'
       FROM dbo.bai_tap bt
       JOIN dbo.lop_hoc lh ON lh.id = bt.lop_hoc_id
       WHERE bt.id = @btId
         AND NOT EXISTS (
           SELECT 1 FROM dbo.ghi_danh gd
           WHERE gd.lop_hoc_id = bt.lop_hoc_id AND gd.hoc_vien_id = @userId
         )
         AND (
           lh.si_so_toi_da IS NULL
           OR (SELECT COUNT(*) FROM dbo.ghi_danh g WHERE g.lop_hoc_id = lh.id AND g.trang_thai = N'dang hoc') < lh.si_so_toi_da
         )`,
      { btId, userId }
    );

    const existing = await sqlQuery(
      `SELECT id FROM dbo.bai_tap_nop WHERE bai_tap_id = @btId AND hoc_vien_id = @userId`,
      { btId, userId }
    );

    if (existing.rows.length > 0) {
      await sqlQuery(
        `UPDATE dbo.bai_tap_nop
         SET duong_dan_file = @fileUrl, ngay_nop = GETDATE()
         WHERE bai_tap_id = @btId AND hoc_vien_id = @userId`,
        { btId, userId, fileUrl }
      );
    } else {
      await sqlQuery(
        `INSERT INTO dbo.bai_tap_nop (bai_tap_id, hoc_vien_id, duong_dan_file, ngay_nop)
         VALUES (@btId, @userId, @fileUrl, GETDATE())`,
        { btId, userId, fileUrl }
      );
    }

    return {
      assignmentId: btId,
      duongDanFile: fileUrl,
      submittedAt: new Date().toLocaleString('vi-VN'),
    };
  },
};
