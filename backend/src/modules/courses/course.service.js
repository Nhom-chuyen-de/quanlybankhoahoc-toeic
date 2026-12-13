// backend/src/modules/courses/course.service.js
import { sqlQuery, sameId } from '../../config/sqlServer.js';

const DEFAULT_THUMBNAILS = [
  'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&auto=format&fit=crop&q=80',
];

export const courseService = {
  // Lấy danh sách khóa học từ bảng dbo.khoa_hoc trong SQL Server
  async getAllCourses({ search } = {}) {
    const res = await sqlQuery(
      `
      SELECT
        kh.id,
        kh.ten_khoa_hoc,
        kh.mo_ta,
        kh.trinh_do,
        kh.trang_thai,
        kh.loai_ky_thi,
        kh.gia,
        kh.anh_dai_dien,
        kh.trinh_do_dau_vao,
        kh.diem_muc_tieu,
        kh.hinh_thuc,
        kh.thoi_luong_gio,
        kh.trang_thai_duyet,
        dm.ten_danh_muc,
        nd.ho_ten AS ten_giang_vien,
        nd.anh_dai_dien AS avatar_giang_vien,
        (SELECT COUNT(*) FROM dbo.dang_ky_khoa_hoc dk WHERE dk.ma_khoa_hoc = kh.id AND dk.trang_thai IN (N'dang hoc', N'hoan thanh')) AS so_hoc_vien,
        (SELECT COUNT(*) FROM dbo.noi_dung_khoa_hoc ndk JOIN dbo.chuong_khoa_hoc ck ON ck.ma_chuong = ndk.ma_chuong WHERE ck.ma_khoa_hoc = kh.id AND ndk.trang_thai_duyet = N'da duyet') AS so_bai_hoc,
        (SELECT COUNT(*) FROM dbo.danh_gia_khoa_hoc dg WHERE dg.ma_khoa_hoc = kh.id) AS so_danh_gia,
        (SELECT AVG(CAST(dg.so_sao AS FLOAT)) FROM dbo.danh_gia_khoa_hoc dg WHERE dg.ma_khoa_hoc = kh.id) AS diem_danh_gia
      FROM dbo.khoa_hoc kh
      LEFT JOIN dbo.danh_muc_khoa_hoc dm ON dm.id = kh.danh_muc_id
      LEFT JOIN dbo.nguoi_dung nd ON nd.id = kh.nguoi_tao_id
      WHERE kh.trang_thai = N'da xuat ban'
        AND ISNULL(kh.hien_thi, 1) = 1
        AND ISNULL(kh.trang_thai_duyet, N'da duyet') = N'da duyet'
      ORDER BY kh.ngay_tao DESC
      `
    );

    const chaptersRes = await sqlQuery(
      `
      SELECT ck.ma_chuong, ck.ma_khoa_hoc, ck.ten_chuong, ck.thu_tu,
             (SELECT COUNT(*) FROM dbo.noi_dung_khoa_hoc ndk WHERE ndk.ma_chuong = ck.ma_chuong AND ndk.trang_thai_duyet = N'da duyet') AS so_bai
      FROM dbo.chuong_khoa_hoc ck
      ORDER BY ck.thu_tu ASC
      `
    );

    let rows = res.rows;
    if (search) {
      const kw = String(search).toLowerCase().trim();
      rows = rows.filter(
        (r) =>
          String(r.ten_khoa_hoc || '').toLowerCase().includes(kw) ||
          String(r.mo_ta || '').toLowerCase().includes(kw)
      );
    }

    return rows.map((c, idx) => {
      const price = Math.max(0, Number(c.gia ?? 0));
      const originalPrice = price > 0 ? Math.round(price * 1.45) : 0;
      const catText = `${c.ten_danh_muc || ''} ${c.loai_ky_thi || ''} ${c.ten_khoa_hoc || ''}`.toLowerCase();
      const mappedCategory = catText.includes('ielts')
        ? 'ielts'
        : catText.includes('từ vựng') || catText.includes('tu vung') || catText.includes('vocabulary') || catText.includes('ngữ pháp')
          ? 'vocabulary'
          : catText.includes('combo')
            ? 'combo'
            : c.trinh_do === 'co ban'
              ? 'beginner'
              : c.trinh_do === 'nang cao'
                ? 'practice'
                : 'intermediate';

      const courseChapters = chaptersRes.rows
        .filter((ch) => sameId(ch.ma_khoa_hoc, c.id))
        .map((ch, cIdx) => ({
          id: ch.ma_chuong,
          chapter: `Chương ${ch.thu_tu || cIdx + 1}`,
          title: ch.ten_chuong,
          lessons: Number(ch.so_bai || 0),
        }));

      const realRating = Number(c.diem_danh_gia || 0);
      const realReviewsCount = Number(c.so_danh_gia || 0);
      const realStudentsCount = Number(c.so_hoc_vien || 0);
      const realLessonsCount = Number(c.so_bai_hoc || 0);

      return {
        id: c.id,
        maKhoaHoc: `CRS-${idx + 1}`,
        tieuDe: c.ten_khoa_hoc,
        title: c.ten_khoa_hoc,
        moTa: c.mo_ta,
        description: c.mo_ta,
        gia: price,
        price,
        giaGoc: originalPrice,
        originalPrice,
        discountPercent: originalPrice > 0 ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0,
        hinhAnh: c.anh_dai_dien || DEFAULT_THUMBNAILS[idx % DEFAULT_THUMBNAILS.length],
        thumbnail: c.anh_dai_dien || DEFAULT_THUMBNAILS[idx % DEFAULT_THUMBNAILS.length],
        danhMuc: c.ten_danh_muc || c.loai_ky_thi || 'TOEIC',
        category: mappedCategory,
        trinhDo: c.diem_muc_tieu ? `Mục tiêu ${Number(c.diem_muc_tieu)}+` : c.trinh_do,
        level: c.diem_muc_tieu ? `Mục tiêu ${Number(c.diem_muc_tieu)}+` : c.trinh_do,
        hinhThuc: c.hinh_thuc || 'Video + Lớp Trực Tuyến',
        format: c.hinh_thuc || 'Video + Lớp Trực Tuyến',
        giangVien: c.ten_giang_vien || 'ThS. Nguyễn Minh Quân',
        teacher: c.ten_giang_vien || 'ThS. Nguyễn Minh Quân',
        teacherTitle: 'Giảng viên Chuyên gia TOEIC 985/990',
        teacherAvatar:
          c.avatar_giang_vien ||
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        tongSoBaiHoc: realLessonsCount,
        lessonsCount: realLessonsCount,
        thoiLuongGio: Number(c.thoi_luong_gio || 0),
        durationHours: Number(c.thoi_luong_gio || 0),
        danhGiaTrungBinh: realReviewsCount > 0 ? Math.round(realRating * 10) / 10 : 0,
        rating: realReviewsCount > 0 ? Math.round(realRating * 10) / 10 : 0,
        reviewsCount: realReviewsCount,
        soLuongHocVien: realStudentsCount,
        studentsCount: realStudentsCount,
        badge: idx === 0 ? 'Bán Chạy Nhất' : idx === 1 ? 'Đột Phá 800+' : 'Chuẩn Quốc Tế',
        badgeColor: idx === 0 ? 'bg-amber-500 text-white' : idx === 1 ? 'bg-indigo-600 text-white' : 'bg-emerald-600 text-white',
        trangThai: c.trang_thai,
        syllabus: courseChapters,
        perks: [
          'Tài liệu & Đề thi lấy trực tiếp từ CSDL SQL Server',
          'Hỗ trợ giải đáp 24/7 từ Giảng viên phụ trách',
          'Cấp chứng chỉ hoàn thành khóa học chính thức',
        ],
      };
    });
  },

  async getCourseById(courseId) {
    const all = await this.getAllCourses();
    const found = all.find((c) => sameId(c.id, courseId) || sameId(c.maKhoaHoc, courseId));
    if (!found) throw new Error('Không tìm thấy khóa học trong SQL Server');
    return found;
  },
};
