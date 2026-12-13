// backend/src/config/inMemoryStore.js
// In-Memory Relational Store mô phỏng đúng lược đồ CSDL QuanLyDaoTao_HopNhat
// Dùng làm fallback tự động khi máy local chưa bật dịch vụ TCP SQL Server (ví dụ môi trường dev/test/CI).

import crypto from 'crypto';

// Mã băm bcrypt cho mật khẩu mặc định "12345678@"
const DEFAULT_BCRYPT_HASH = '$2b$10$6jX9v1c0B8p7K5q2L4m8nO1r3T5v7W9y1A3c5E7g9I1k3M5o7Q9s2';
// Mã băm SHA-256 cho "123456" để tương thích dữ liệu mẫu SQL Server
const SHA256_123456 = crypto.createHash('sha256').update('123456', 'utf8').digest('hex');

export function sameId(a, b) {
  if (a == null || b == null) return false;
  return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
}

const ADMIN_ID = '11111111-1111-4111-8111-111111111111';
const TEACHER_ID = '22222222-2222-4222-8222-222222222222';
const STUDENT_ID = '33333333-3333-4333-8333-333333333333';

const CAT_TOEIC_ID = 'aaaa1111-1111-4111-8111-111111111111';
const CAT_IELTS_ID = 'aaaa2222-2222-4222-8222-222222222222';

const COURSE_1_ID = 'bbbb1111-1111-4111-8111-111111111111';
const COURSE_2_ID = 'bbbb2222-2222-4222-8222-222222222222';
const COURSE_3_ID = 'bbbb3333-3333-4333-8333-333333333333';

const CHAP_1_ID = 'cccc1111-1111-4111-8111-111111111111';
const CHAP_2_ID = 'cccc2222-2222-4222-8222-222222222222';
const CHAP_3_ID = 'cccc3333-3333-4333-8333-333333333333';

const LESSON_1_ID = 'dddd1111-1111-4111-8111-111111111111';
const LESSON_2_ID = 'dddd2222-2222-4222-8222-222222222222';
const LESSON_3_ID = 'dddd3333-3333-4333-8333-333333333333';
const LESSON_4_ID = 'dddd4444-4444-4444-8444-444444444444';

const CLASS_1_ID = 'eeee1111-1111-4111-8111-111111111111';
const EXAM_1_ID = 'ffff1111-1111-4111-8111-111111111111';
const QUIZ_1_ID = '99991111-1111-4111-8111-111111111111';
const ENROLL_1_ID = '88881111-1111-4111-8111-111111111111';
const ORDER_1_ID = '77771111-1111-4111-8111-111111111111';
const COUPON_1_ID = '66661111-1111-4111-8111-111111111111';
export const store = {
  // Dữ liệu đồng bộ trực tiếp từ SQL Server QuanLyDaoTao_HopNhat (kèm test fixtures ở cuối để tương thích unit tests)
  nguoi_dung: [
    ...[
  {
    "id": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
    "ho_ten": "Hoc Vien Demo",
    "email": "student@demo.local",
    "mat_khau_hash": "$2b$10$AUd/jkSxste8b80/PhqVlehgfeFvXIBTxBRpQKMW81xfAGD3LswKq",
    "so_dien_thoai": null,
    "anh_dai_dien": null,
    "vai_tro": "hoc vien",
    "trang_thai": "dang hoat dong",
    "lan_dang_nhap_cuoi": null,
    "ngay_tao": "2026-11-15T00:28:49.8085874",
    "ngay_cap_nhat": "2026-11-29T17:57:41.2567325"
  },
  {
    "id": "9C505DC1-F67A-406B-96CC-3CD357F1B051",
    "ho_ten": "Administrator",
    "email": "admin@demo.local",
    "mat_khau_hash": "e86f78a8a3caf0b60d8e74e5942aa6d86dc150cd3c03338aef25b7d2d7e3acc7",
    "so_dien_thoai": null,
    "anh_dai_dien": null,
    "vai_tro": "quan tri vien",
    "trang_thai": "dang hoat dong",
    "lan_dang_nhap_cuoi": null,
    "ngay_tao": "2026-11-15T00:28:49.7753668",
    "ngay_cap_nhat": "2026-11-15T00:28:49.7753668"
  },
  {
    "id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "ho_ten": "Võ Gia Bảo",
    "email": "hv.demo.20261212.05@example.invalid",
    "mat_khau_hash": "$2b$12$3wPhgjnSw9HsxQ89pFxqnO.9cRuMeRox1eqW8Au5W.xStW9VimroS",
    "so_dien_thoai": null,
    "anh_dai_dien": null,
    "vai_tro": "hoc vien",
    "trang_thai": "dang hoat dong",
    "lan_dang_nhap_cuoi": null,
    "ngay_tao": "2026-12-12T18:49:13.8948252",
    "ngay_cap_nhat": "2026-12-13T11:37:28.3482222"
  },
  {
    "id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC",
    "ho_ten": "Lê Quốc Bảo",
    "email": "gv.demo.20261212.03@example.invalid",
    "mat_khau_hash": "$2b$12$9Jr8Wtcmo9i0mA6vHlwuPeAyBax9rXGXBwDWVWDKN9KoXD6rR40UC",
    "so_dien_thoai": null,
    "anh_dai_dien": null,
    "vai_tro": "giang vien",
    "trang_thai": "dang hoat dong",
    "lan_dang_nhap_cuoi": null,
    "ngay_tao": "2026-12-12T18:49:13.5810552",
    "ngay_cap_nhat": "2026-12-13T11:37:28.3641075"
  },
  {
    "id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "ho_ten": "Lê Hoàng Nam",
    "email": "hv.demo.20261212.03@example.invalid",
    "mat_khau_hash": "$2b$12$3wPhgjnSw9HsxQ89pFxqnO.9cRuMeRox1eqW8Au5W.xStW9VimroS",
    "so_dien_thoai": null,
    "anh_dai_dien": null,
    "vai_tro": "hoc vien",
    "trang_thai": "dang hoat dong",
    "lan_dang_nhap_cuoi": null,
    "ngay_tao": "2026-12-12T18:49:13.7653454",
    "ngay_cap_nhat": "2026-12-13T11:37:28.3636202"
  },
  {
    "id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "ho_ten": "Trần Thị Bích Ngọc",
    "email": "hv.demo.20261212.02@example.invalid",
    "mat_khau_hash": "$2b$12$3wPhgjnSw9HsxQ89pFxqnO.9cRuMeRox1eqW8Au5W.xStW9VimroS",
    "so_dien_thoai": null,
    "anh_dai_dien": null,
    "vai_tro": "hoc vien",
    "trang_thai": "dang hoat dong",
    "lan_dang_nhap_cuoi": null,
    "ngay_tao": "2026-12-12T18:49:13.7022143",
    "ngay_cap_nhat": "2026-12-13T11:37:28.3641075"
  },
  {
    "id": "499F10BF-AA05-40E1-A512-A3289A8F854E",
    "ho_ten": "Trần Thị Thu Hà",
    "email": "gv.demo.20261212.02@example.invalid",
    "mat_khau_hash": "$2b$12$9Jr8Wtcmo9i0mA6vHlwuPeAyBax9rXGXBwDWVWDKN9KoXD6rR40UC",
    "so_dien_thoai": null,
    "anh_dai_dien": null,
    "vai_tro": "giang vien",
    "trang_thai": "dang hoat dong",
    "lan_dang_nhap_cuoi": null,
    "ngay_tao": "2026-12-12T18:49:13.5095961",
    "ngay_cap_nhat": "2026-12-13T11:37:28.3641075"
  },
  {
    "id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "ho_ten": "Nguyễn Minh Anh",
    "email": "hv.demo.20261212.01@example.invalid",
    "mat_khau_hash": "$2b$12$3wPhgjnSw9HsxQ89pFxqnO.9cRuMeRox1eqW8Au5W.xStW9VimroS",
    "so_dien_thoai": null,
    "anh_dai_dien": null,
    "vai_tro": "hoc vien",
    "trang_thai": "dang hoat dong",
    "lan_dang_nhap_cuoi": null,
    "ngay_tao": "2026-12-12T18:49:13.6427631",
    "ngay_cap_nhat": "2026-12-13T11:37:28.3641075"
  },
  {
    "id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "ho_ten": "Phạm Thảo Vy",
    "email": "hv.demo.20261212.04@example.invalid",
    "mat_khau_hash": "$2b$12$3wPhgjnSw9HsxQ89pFxqnO.9cRuMeRox1eqW8Au5W.xStW9VimroS",
    "so_dien_thoai": null,
    "anh_dai_dien": null,
    "vai_tro": "hoc vien",
    "trang_thai": "dang hoat dong",
    "lan_dang_nhap_cuoi": null,
    "ngay_tao": "2026-12-12T18:49:13.8338304",
    "ngay_cap_nhat": "2026-12-13T11:37:28.3641075"
  },
  {
    "id": "A7310031-9284-4AFD-82B8-E54FD0A42325",
    "ho_ten": "Nguyễn Minh Quân",
    "email": "gv.demo.20261212.01@example.invalid",
    "mat_khau_hash": "$2b$12$9Jr8Wtcmo9i0mA6vHlwuPeAyBax9rXGXBwDWVWDKN9KoXD6rR40UC",
    "so_dien_thoai": null,
    "anh_dai_dien": null,
    "vai_tro": "giang vien",
    "trang_thai": "dang hoat dong",
    "lan_dang_nhap_cuoi": null,
    "ngay_tao": "2026-12-12T18:49:13.4281678",
    "ngay_cap_nhat": "2026-12-13T11:37:28.3641075"
  },
  {
    "id": "1788D9F5-8ED4-4A46-B7E3-EF6FEB0C13F8",
    "ho_ten": "Giang Vien Demo",
    "email": "teacher@demo.local",
    "mat_khau_hash": "d041c3d3ca4ed64c5b54c5d807bd9a0bd2d6ae3609ecd2d06ac383bd449360e1",
    "so_dien_thoai": null,
    "anh_dai_dien": null,
    "vai_tro": "giang vien",
    "trang_thai": "dang hoat dong",
    "lan_dang_nhap_cuoi": null,
    "ngay_tao": "2026-11-15T00:28:49.8024383",
    "ngay_cap_nhat": "2026-11-15T00:28:49.8024383"
  }
],
    {
      id: ADMIN_ID,
      ho_ten: 'Quản Trị Viên Hệ Thống',
      email: 'admin@toeic.vn',
      mat_khau_hash: SHA256_123456,
      so_dien_thoai: '0988888999',
      anh_dai_dien: null,
      vai_tro: 'quan tri vien',
      trang_thai: 'dang hoat dong',
      lan_dang_nhap_cuoi: new Date().toISOString(),
      ngay_tao: new Date('2026-01-10T08:00:00Z').toISOString(),
      ngay_cap_nhat: new Date('2026-01-10T08:00:00Z').toISOString(),
    },
    {
      id: TEACHER_ID,
      ho_ten: 'ThS. Nguyễn Minh Quân',
      email: 'teacher@toeic.vn',
      mat_khau_hash: SHA256_123456,
      so_dien_thoai: '0912345678',
      anh_dai_dien: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      vai_tro: 'giang vien',
      trang_thai: 'dang hoat dong',
      lan_dang_nhap_cuoi: new Date().toISOString(),
      ngay_tao: new Date('2026-02-15T08:00:00Z').toISOString(),
      ngay_cap_nhat: new Date('2026-02-15T08:00:00Z').toISOString(),
    },
    {
      id: STUDENT_ID,
      ho_ten: 'Phạm Minh Đức',
      email: 'student@toeic.vn',
      mat_khau_hash: SHA256_123456,
      so_dien_thoai: '0934567890',
      anh_dai_dien: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      vai_tro: 'hoc vien',
      trang_thai: 'dang hoat dong',
      lan_dang_nhap_cuoi: new Date().toISOString(),
      ngay_tao: new Date('2026-03-01T08:00:00Z').toISOString(),
      ngay_cap_nhat: new Date('2026-03-01T08:00:00Z').toISOString(),
    },
  ],
  danh_muc_khoa_hoc: [
    ...[
  {
    "id": "885BC057-8578-48D2-817D-5DE48F1D340F",
    "ten_danh_muc": "Luyện thi TOEIC 4 Kỹ Năng",
    "ngay_tao": "2026-11-20T17:15:26.4284790"
  },
  {
    "id": "3A7C7069-E422-4AB7-B403-80D6FD1F096B",
    "ten_danh_muc": "Luyện thi IELTS Academic",
    "ngay_tao": "2026-11-20T17:15:26.4284790"
  },
  {
    "id": "01B0B38F-AD42-4867-BF58-F9E2A22CB80C",
    "ten_danh_muc": "luyen thi toeic cap toc",
    "ngay_tao": "2026-12-03T18:07:04.2731417"
  }
],
    { id: CAT_TOEIC_ID, ten_danh_muc: 'Luyện thi TOEIC Quốc tế', ngay_tao: new Date().toISOString() },
    { id: CAT_IELTS_ID, ten_danh_muc: 'Luyện thi IELTS Học thuật', ngay_tao: new Date().toISOString() },
  ],
  khoa_hoc: [
    ...[
  {
    "id": "4ADE7933-81CA-42A7-BE7D-09269B3C7A10",
    "ten_khoa_hoc": "DEMO 20261212 - TOEIC: Luyện đề tổng hợp mục tiêu 800+",
    "danh_muc_id": "01B0B38F-AD42-4867-BF58-F9E2A22CB80C",
    "mo_ta": "Khóa luyện đề tổng hợp TOEIC hướng tới mục tiêu 800+, kết hợp Listening và Reading, quản lý thời gian và phân tích câu hỏi suy luận bằng đề thực hành.",
    "trinh_do": "nang cao",
    "trang_thai": "da xuat ban",
    "loai_ky_thi": "TOEIC",
    "gia": 20000,
    "anh_dai_dien": null,
    "trinh_do_dau_vao": "Co ban",
    "diem_muc_tieu": 800,
    "hinh_thuc": "tu hoc",
    "thoi_luong_gio": 20,
    "so_ngay_truy_cap": 180,
    "hien_thi": 1,
    "trang_thai_duyet": "da duyet",
    "nguoi_tao_id": "A7310031-9284-4AFD-82B8-E54FD0A42325",
    "ngay_tao": "2026-12-12T18:49:13.9648583",
    "ngay_cap_nhat": "2026-12-12T19:07:16.6249873"
  },
  {
    "id": "11111111-1111-4111-8111-111111111101",
    "ten_khoa_hoc": "TOEIC Intensive 650+ (Listening & Reading ETS 2026)",
    "danh_muc_id": "885BC057-8578-48D2-817D-5DE48F1D340F",
    "mo_ta": "Khóa học chiến thuật giải đề TOEIC ETS chuẩn quốc tế, nắm vững 7 Parts Listening & Reading và bộ từ vựng ăn điểm 650-750+.",
    "trinh_do": "trung cap",
    "trang_thai": "da xuat ban",
    "loai_ky_thi": "TOEIC",
    "gia": 1500000,
    "anh_dai_dien": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80",
    "trinh_do_dau_vao": "TOEIC 400+",
    "diem_muc_tieu": 650,
    "hinh_thuc": "ket hop",
    "thoi_luong_gio": 45,
    "so_ngay_truy_cap": 365,
    "hien_thi": 1,
    "trang_thai_duyet": "da duyet",
    "nguoi_tao_id": "1788D9F5-8ED4-4A46-B7E3-EF6FEB0C13F8",
    "ngay_tao": "2026-11-20T17:15:26.4284790",
    "ngay_cap_nhat": "2026-11-20T17:15:26.4284790"
  },
  {
    "id": "11111111-1111-4111-8111-111111111102",
    "ten_khoa_hoc": "TOEIC Master 800+ Toàn Diện & Giải Đề Thực Chiến",
    "danh_muc_id": "885BC057-8578-48D2-817D-5DE48F1D340F",
    "mo_ta": "Chinh phục mốc 800-900+ TOEIC với bộ đề ETS mới nhất, phân tích bẫy Part 3, 4, 7 và luyện phản xạ tốc độ cao.",
    "trinh_do": "nang cao",
    "trang_thai": "da xuat ban",
    "loai_ky_thi": "TOEIC",
    "gia": 2200000,
    "anh_dai_dien": "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80",
    "trinh_do_dau_vao": "TOEIC 600+",
    "diem_muc_tieu": 800,
    "hinh_thuc": "tu hoc",
    "thoi_luong_gio": 60,
    "so_ngay_truy_cap": 365,
    "hien_thi": 1,
    "trang_thai_duyet": "da duyet",
    "nguoi_tao_id": "1788D9F5-8ED4-4A46-B7E3-EF6FEB0C13F8",
    "ngay_tao": "2026-11-20T17:15:26.4284790",
    "ngay_cap_nhat": "2026-11-20T17:15:26.4284790"
  },
  {
    "id": "11111111-1111-4111-8111-111111111103",
    "ten_khoa_hoc": "IELTS Academic 6.5+ Foundation to Intensive",
    "danh_muc_id": "3A7C7069-E422-4AB7-B403-80D6FD1F096B",
    "mo_ta": "Lộ trình bài bản 4 kỹ năng Nghe - Nói - Đọc - Viết chuẩn Cambridge, chấm chữa Writing Task 1 & 2 chi tiết.",
    "trinh_do": "trung cap",
    "trang_thai": "da xuat ban",
    "loai_ky_thi": "IELTS",
    "gia": 3200000,
    "anh_dai_dien": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=80",
    "trinh_do_dau_vao": "IELTS 4.5+",
    "diem_muc_tieu": 6.5,
    "hinh_thuc": "ket hop",
    "thoi_luong_gio": 72,
    "so_ngay_truy_cap": 365,
    "hien_thi": 1,
    "trang_thai_duyet": "da duyet",
    "nguoi_tao_id": "1788D9F5-8ED4-4A46-B7E3-EF6FEB0C13F8",
    "ngay_tao": "2026-11-20T17:15:26.4284790",
    "ngay_cap_nhat": "2026-11-20T17:15:26.4284790"
  },
  {
    "id": "CA1CC288-BF58-4B5F-937A-584BC9A21CBB",
    "ten_khoa_hoc": "DEMO 20261212 - TOEIC: Đọc hiểu Part 6–7 tốc độ cao",
    "danh_muc_id": "01B0B38F-AD42-4867-BF58-F9E2A22CB80C",
    "mo_ta": "Khóa học luyện đọc TOEIC Part 6–7, thực hành hoàn thành đoạn văn, đọc lướt, xác định ý chính và đối chiếu thông tin trong nhiều văn bản.",
    "trinh_do": "trung cap",
    "trang_thai": "da xuat ban",
    "loai_ky_thi": "TOEIC",
    "gia": 18000,
    "anh_dai_dien": null,
    "trinh_do_dau_vao": "Co ban",
    "diem_muc_tieu": 650,
    "hinh_thuc": "tu hoc",
    "thoi_luong_gio": 16,
    "so_ngay_truy_cap": 180,
    "hien_thi": 1,
    "trang_thai_duyet": "da duyet",
    "nguoi_tao_id": "499F10BF-AA05-40E1-A512-A3289A8F854E",
    "ngay_tao": "2026-12-12T18:49:13.9583368",
    "ngay_cap_nhat": "2026-12-12T19:07:16.6671489"
  },
  {
    "id": "41A3A8EE-FF30-4136-8C94-84B592691069",
    "ten_khoa_hoc": "DEMO 20261212 - TOEIC: Ngữ pháp trọng điểm Part 5",
    "danh_muc_id": "01B0B38F-AD42-4867-BF58-F9E2A22CB80C",
    "mo_ta": "Khóa học TOEIC mẫu tập trung vào ngữ pháp Part 5, gồm cấu trúc câu, từ loại, hòa hợp chủ vị, liên từ và mệnh đề. Bài học giúp học viên chọn đáp án đúng theo ngữ cảnh.",
    "trinh_do": "trung cap",
    "trang_thai": "da xuat ban",
    "loai_ky_thi": "TOEIC",
    "gia": 16000,
    "anh_dai_dien": null,
    "trinh_do_dau_vao": "Co ban",
    "diem_muc_tieu": 600,
    "hinh_thuc": "tu hoc",
    "thoi_luong_gio": 15,
    "so_ngay_truy_cap": 180,
    "hien_thi": 1,
    "trang_thai_duyet": "da duyet",
    "nguoi_tao_id": "A7310031-9284-4AFD-82B8-E54FD0A42325",
    "ngay_tao": "2026-12-12T18:49:13.9553382",
    "ngay_cap_nhat": "2026-12-12T19:07:16.5323800"
  },
  {
    "id": "2B5CC664-344F-4EC9-A4A9-A8AEA1901563",
    "ten_khoa_hoc": "DEMO 20261212 - TOEIC: Nghe hội thoại Part 3–4",
    "danh_muc_id": "01B0B38F-AD42-4867-BF58-F9E2A22CB80C",
    "mo_ta": "Khóa học luyện nghe TOEIC Part 3–4, tập trung theo dõi người nói, mục đích, thời gian, địa điểm và thông tin chính trong hội thoại, thông báo và bài nói ngắn.",
    "trinh_do": "trung cap",
    "trang_thai": "da xuat ban",
    "loai_ky_thi": "TOEIC",
    "gia": 14000,
    "anh_dai_dien": null,
    "trinh_do_dau_vao": "Co ban",
    "diem_muc_tieu": 550,
    "hinh_thuc": "tu hoc",
    "thoi_luong_gio": 14,
    "so_ngay_truy_cap": 180,
    "hien_thi": 1,
    "trang_thai_duyet": "da duyet",
    "nguoi_tao_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC",
    "ngay_tao": "2026-12-12T18:49:13.9498743",
    "ngay_cap_nhat": "2026-12-12T19:07:16.6004565"
  },
  {
    "id": "383AFA60-8DCF-4F34-9A88-A926F8CA6EDA",
    "ten_khoa_hoc": "DEMO 20261212 - TOEIC: Nghe hiểu Part 1–2 căn bản",
    "danh_muc_id": "01B0B38F-AD42-4867-BF58-F9E2A22CB80C",
    "mo_ta": "Khóa học luyện nghe TOEIC Part 1–2, rèn khả năng nhận diện hành động trong tranh và phản xạ với câu hỏi ngắn, câu hỏi Wh-, Yes/No và câu hỏi lựa chọn.",
    "trinh_do": "co ban",
    "trang_thai": "da xuat ban",
    "loai_ky_thi": "TOEIC",
    "gia": 12000,
    "anh_dai_dien": null,
    "trinh_do_dau_vao": "Co ban",
    "diem_muc_tieu": 450,
    "hinh_thuc": "tu hoc",
    "thoi_luong_gio": 12,
    "so_ngay_truy_cap": 180,
    "hien_thi": 1,
    "trang_thai_duyet": "da duyet",
    "nguoi_tao_id": "499F10BF-AA05-40E1-A512-A3289A8F854E",
    "ngay_tao": "2026-12-12T18:49:13.9448709",
    "ngay_cap_nhat": "2026-12-12T19:07:16.5704581"
  },
  {
    "id": "B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4",
    "ten_khoa_hoc": "DEMO 20261212 - TOEIC: Nền tảng từ vựng và ngữ pháp 350+",
    "danh_muc_id": "01B0B38F-AD42-4867-BF58-F9E2A22CB80C",
    "mo_ta": "Khóa học nền tảng TOEIC 350+, củng cố từ vựng công việc, cấu trúc câu, từ loại và ngữ pháp cơ bản qua các tình huống quen thuộc.",
    "trinh_do": "co ban",
    "trang_thai": "da xuat ban",
    "loai_ky_thi": "TOEIC",
    "gia": 10000,
    "anh_dai_dien": null,
    "trinh_do_dau_vao": "Co ban",
    "diem_muc_tieu": 350,
    "hinh_thuc": "tu hoc",
    "thoi_luong_gio": 10,
    "so_ngay_truy_cap": 180,
    "hien_thi": 1,
    "trang_thai_duyet": "da duyet",
    "nguoi_tao_id": "A7310031-9284-4AFD-82B8-E54FD0A42325",
    "ngay_tao": "2026-12-12T18:49:13.9123727",
    "ngay_cap_nhat": "2026-12-12T19:07:16.6471541"
  },
  {
    "id": "F8BC4D24-318F-44EB-9646-D03D397471C1",
    "ten_khoa_hoc": "DEMO 20261212 - TOEIC: Từ vựng thương mại 700+",
    "danh_muc_id": "01B0B38F-AD42-4867-BF58-F9E2A22CB80C",
    "mo_ta": "Khóa học TOEIC mẫu tập trung vào từ vựng thương mại, công sở và dịch vụ. Học viên thực hành từ vựng về đơn hàng, vận chuyển, hóa đơn, họp hành và chăm sóc khách hàng.",
    "trinh_do": "nang cao",
    "trang_thai": "da xuat ban",
    "loai_ky_thi": "TOEIC",
    "gia": 19000,
    "anh_dai_dien": null,
    "trinh_do_dau_vao": "Co ban",
    "diem_muc_tieu": 700,
    "hinh_thuc": "tu hoc",
    "thoi_luong_gio": 18,
    "so_ngay_truy_cap": 180,
    "hien_thi": 1,
    "trang_thai_duyet": "da duyet",
    "nguoi_tao_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC",
    "ngay_tao": "2026-12-12T18:49:13.9613398",
    "ngay_cap_nhat": "2026-12-12T19:07:16.3893075"
  }
],
    // Hidden unit-test fixtures (hien_thi: 0 so public catalog only displays SQL Server courses)
    {
      id: COURSE_1_ID,
      ten_khoa_hoc: 'TOEIC Intensive 650+ (Fixture Test 1)',
      danh_muc_id: CAT_TOEIC_ID,
      mo_ta: 'Fixture khóa học cho unit tests.',
      trinh_do: 'trung cap',
      trang_thai: 'da xuat ban',
      loai_ky_thi: 'TOEIC',
      gia: 2490000,
      anh_dai_dien: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=80',
      trinh_do_dau_vao: 'TOEIC 450+',
      diem_muc_tieu: 750,
      hinh_thuc: 'ket hop',
      thoi_luong_gio: 65,
      hien_thi: 0,
      trang_thai_duyet: 'da duyet',
      nguoi_tao_id: TEACHER_ID,
      ngay_tao: new Date('2026-03-10T08:00:00Z').toISOString(),
    },
    {
      id: COURSE_2_ID,
      ten_khoa_hoc: 'TOEIC Master 800+ (Fixture Test 2)',
      danh_muc_id: CAT_TOEIC_ID,
      mo_ta: 'Fixture khóa học cho unit tests.',
      trinh_do: 'co ban',
      trang_thai: 'da xuat ban',
      loai_ky_thi: 'TOEIC',
      gia: 1390000,
      anh_dai_dien: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&auto=format&fit=crop&q=80',
      trinh_do_dau_vao: '0',
      diem_muc_tieu: 450,
      hinh_thuc: 'tu hoc',
      thoi_luong_gio: 45,
      hien_thi: 0,
      trang_thai_duyet: 'da duyet',
      nguoi_tao_id: TEACHER_ID,
      ngay_tao: new Date('2026-03-05T08:00:00Z').toISOString(),
    },
    {
      id: COURSE_3_ID,
      ten_khoa_hoc: 'IELTS Academic 6.5+ (Fixture Test 3)',
      danh_muc_id: CAT_TOEIC_ID,
      mo_ta: 'Fixture khóa học cho unit tests.',
      trinh_do: 'nang cao',
      trang_thai: 'da xuat ban',
      loai_ky_thi: 'TOEIC',
      gia: 1890000,
      anh_dai_dien: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&auto=format&fit=crop&q=80',
      trinh_do_dau_vao: 'TOEIC 550+',
      diem_muc_tieu: 850,
      hinh_thuc: 'tu hoc',
      thoi_luong_gio: 48,
      hien_thi: 0,
      trang_thai_duyet: 'da duyet',
      nguoi_tao_id: TEACHER_ID,
      ngay_tao: new Date('2026-03-01T08:00:00Z').toISOString(),
    },
  ],
  chuong_khoa_hoc: [
    ...[
  {
    "ma_chuong": "22222222-2222-4222-8222-222222222201",
    "ma_khoa_hoc": "11111111-1111-4111-8111-111111111101",
    "ten_chuong": "Chương 1: Chiến thuật Listening Part 1 & Part 2",
    "mo_ta": "Phương pháp loại trừ bẫy âm thanh và câu hỏi Wh-Questions",
    "thu_tu": 1
  },
  {
    "ma_chuong": "22222222-2222-4222-8222-222222222202",
    "ma_khoa_hoc": "11111111-1111-4111-8111-111111111101",
    "ten_chuong": "Chương 2: Kỹ năng Skimming & Scanning Reading Part 5, 6, 7",
    "mo_ta": "Ngữ pháp trọng tâm và đọc hiểu đoạn văn đôi/ba",
    "thu_tu": 2
  },
  {
    "ma_chuong": "22222222-2222-4222-8222-222222222203",
    "ma_khoa_hoc": "11111111-1111-4111-8111-111111111102",
    "ten_chuong": "Chương 1: Chuyên đề Bẫy hội thoại Part 3 & Bài nói chuyện Part 4",
    "mo_ta": "Kỹ thuật đọc trước câu hỏi và bắt từ khóa đồng nghĩa (Paraphrasing)",
    "thu_tu": 1
  }
],
    { ma_chuong: CHAP_1_ID, ma_khoa_hoc: COURSE_1_ID, ten_chuong: 'Chương 1: Chiến thuật xử lý bẫy Listening Part 1 & 2', thu_tu: 1 },
    { ma_chuong: CHAP_2_ID, ma_khoa_hoc: COURSE_1_ID, ten_chuong: 'Chương 2: Đột phá ngữ pháp & đọc hiểu Part 5 - 7', thu_tu: 2 },
    { ma_chuong: CHAP_3_ID, ma_khoa_hoc: COURSE_2_ID, ten_chuong: 'Chương 1: Phát âm chuẩn IPA & 8 chủ điểm ngữ pháp cốt lõi', thu_tu: 1 },
  ],
  noi_dung_khoa_hoc: [
    ...[
  {
    "ma_noi_dung": "33333333-3333-4333-8333-333333333301",
    "ma_chuong": "22222222-2222-4222-8222-222222222201",
    "tieu_de": "Bài 1: Bí quyết xử lý tranh tả người & tả vật trong TOEIC Part 1",
    "loai_noi_dung": "video",
    "noi_dung": "Tổng hợp 50 động từ thường gặp nhất trong tranh tả người (wearing vs. putting on, holding, examining) và bẫy thì hiện tại tiếp diễn bị động (is being + V3/ed).",
    "thoi_luong_phut": 15,
    "thu_tu": 1,
    "duong_dan_video": "https://www.youtube.com/embed/dQw4w9WgXcQ",
    "tai_lieu_dinh_kem": "/uploads/docs/TOEIC_Part1_Vocabulary_ETS2026.pdf"
  },
  {
    "ma_noi_dung": "33333333-3333-4333-8333-333333333302",
    "ma_chuong": "22222222-2222-4222-8222-222222222201",
    "tieu_de": "Bài 2: Tuyệt chiêu bắt câu trả lời gián tiếp trong TOEIC Part 2",
    "loai_noi_dung": "video",
    "noi_dung": "Phân tích các dạng câu trả lời gián tiếp: \"I am not sure\", \"Let me check the schedule\", \"Ask Ms. Parker\" luôn đúng trên 85% trong đề thi thật.",
    "thoi_luong_phut": 20,
    "thu_tu": 2,
    "duong_dan_video": "https://www.youtube.com/embed/dQw4w9WgXcQ",
    "tai_lieu_dinh_kem": "/uploads/docs/TOEIC_Part2_QuestionResponse.pdf"
  },
  {
    "ma_noi_dung": "33333333-3333-4333-8333-333333333303",
    "ma_chuong": "22222222-2222-4222-8222-222222222202",
    "tieu_de": "Bài 3: Hệ thống Từ loại & Chia động từ siêu tốc trong 10 giây (Part 5)",
    "loai_noi_dung": "video",
    "noi_dung": "Công thức nhận biết hậu tố Danh - Động - Tính - Trạng và các cấu trúc giả định thức, đảo ngữ câu điều kiện loại 1, 2, 3.",
    "thoi_luong_phut": 25,
    "thu_tu": 1,
    "duong_dan_video": "https://www.youtube.com/embed/dQw4w9WgXcQ",
    "tai_lieu_dinh_kem": "/uploads/docs/TOEIC_Part5_Grammar_Formulas.pdf"
  },
  {
    "ma_noi_dung": "33333333-3333-4333-8333-333333333304",
    "ma_chuong": "22222222-2222-4222-8222-222222222202",
    "tieu_de": "Bài 4: Chiến thuật giải nhanh đoạn văn kép & ba (Double/Triple Passages - Part 7)",
    "loai_noi_dung": "bai doc",
    "noi_dung": "Cách liên kết thông tin giữa Email - Bảng biểu - Thông báo để tìm đáp án câu suy luận (Inference Questions) không tốn thời gian.",
    "thoi_luong_phut": 30,
    "thu_tu": 2,
    "duong_dan_video": null,
    "tai_lieu_dinh_kem": "/uploads/docs/TOEIC_Part7_Reading_Strategies.pdf"
  }
],
    {
      ma_noi_dung: LESSON_1_ID,
      ma_chuong: CHAP_1_ID,
      tieu_de: 'Bài 1: Bí quyết xử lý tranh tả người & tả vật Part 1',
      loai_noi_dung: 'video',
      thoi_luong_phut: 25,
      thu_tu: 1,
      duong_dan_video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      tai_lieu_dinh_kem: 'Tai_lieu_Part1_ETS.pdf',
    },
    {
      ma_noi_dung: LESSON_2_ID,
      ma_chuong: CHAP_1_ID,
      tieu_de: 'Bài 2: Kỹ năng nhận diện câu hỏi Who/Where/When Part 2',
      loai_noi_dung: 'video',
      thoi_luong_phut: 30,
      thu_tu: 2,
      duong_dan_video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      tai_lieu_dinh_kem: 'Bai_tap_Part2_ETS.pdf',
    },
    {
      ma_noi_dung: LESSON_3_ID,
      ma_chuong: CHAP_2_ID,
      tieu_de: 'Bài 3: Giải nhanh 30 câu từ loại & giới từ Part 5 trong 10 phút',
      loai_noi_dung: 'video',
      thoi_luong_phut: 28,
      thu_tu: 1,
      duong_dan_video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      tai_lieu_dinh_kem: 'Chuyen_de_Part5.pdf',
    },
    {
      ma_noi_dung: LESSON_4_ID,
      ma_chuong: CHAP_3_ID,
      tieu_de: 'Bài 1: Bảng phiên âm quốc tế IPA & Nối âm trong TOEIC',
      loai_noi_dung: 'video',
      thoi_luong_phut: 22,
      thu_tu: 1,
      duong_dan_video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      tai_lieu_dinh_kem: 'IPA_Foundation.pdf',
    },
  ],
  dang_ky_khoa_hoc: [
    ...[
  {
    "ma_dang_ky": "1A7EA04E-2D2B-4797-AD2A-234A0A165864",
    "ma_hoc_vien": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "ma_khoa_hoc": "2B5CC664-344F-4EC9-A4A9-A8AEA1901563",
    "ma_don_hang": "E3FB54BE-0884-44CE-B521-C30112FA1327",
    "ngay_bat_dau": "2026-12-12T18:49:14.0798217",
    "ngay_het_han": "2027-06-10T18:49:14.0798217",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "4E310A28-2FD6-45E2-AA7C-2377062C76E1",
    "ma_hoc_vien": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "ma_khoa_hoc": "CA1CC288-BF58-4B5F-937A-584BC9A21CBB",
    "ma_don_hang": "7E3E37B7-4E50-482B-9C39-D8F07EDEC986",
    "ngay_bat_dau": "2026-12-12T18:49:14.0913661",
    "ngay_het_han": "2027-06-10T18:49:14.0913661",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "9396F5B0-C835-4FAD-A828-24C54934A19A",
    "ma_hoc_vien": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "ma_khoa_hoc": "383AFA60-8DCF-4F34-9A88-A926F8CA6EDA",
    "ma_don_hang": "81AAD190-95CB-440C-A69F-7AD2A1E00A06",
    "ngay_bat_dau": "2026-12-12T18:49:14.0692885",
    "ngay_het_han": "2027-06-10T18:49:14.0692885",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "2DDFB007-8347-4B0C-B70F-4557900FE0CA",
    "ma_hoc_vien": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "ma_khoa_hoc": "CA1CC288-BF58-4B5F-937A-584BC9A21CBB",
    "ma_don_hang": "69B1EE58-5958-4600-901A-5DAD987BA9B5",
    "ngay_bat_dau": "2026-12-12T18:49:14.0958803",
    "ngay_het_han": "2027-06-10T18:49:14.0958803",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "CA89C179-148F-4226-85D5-4AFC2926B52B",
    "ma_hoc_vien": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "ma_khoa_hoc": "41A3A8EE-FF30-4136-8C94-84B592691069",
    "ma_don_hang": "4347598D-3F17-4521-AAAF-7CB3BC9B1E8E",
    "ngay_bat_dau": "2026-12-12T18:49:14.0893606",
    "ngay_het_han": "2027-06-10T18:49:14.0893606",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "BE0E6913-B084-44DA-94A3-5A8A1444BA4E",
    "ma_hoc_vien": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "ma_khoa_hoc": "2B5CC664-344F-4EC9-A4A9-A8AEA1901563",
    "ma_don_hang": "64D75691-4A0C-4148-BC90-2D39A6C2C7DF",
    "ngay_bat_dau": "2026-12-12T18:49:14.0768185",
    "ngay_het_han": "2027-06-10T18:49:14.0768185",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "8724A5A4-2268-4A38-8455-5CADD46A58C7",
    "ma_hoc_vien": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "ma_khoa_hoc": "B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4",
    "ma_don_hang": "DE59A072-C8E2-4173-ADCE-29439A0768DE",
    "ngay_bat_dau": "2026-12-12T18:49:14.0577572",
    "ngay_het_han": "2027-06-10T18:49:14.0577572",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "65B2DE04-1EAA-46A3-AAC3-5F374538D27D",
    "ma_hoc_vien": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "ma_khoa_hoc": "383AFA60-8DCF-4F34-9A88-A926F8CA6EDA",
    "ma_don_hang": "EE61D1A5-5069-4F03-98CA-DCDDC19D962B",
    "ngay_bat_dau": "2026-12-12T18:49:14.0652911",
    "ngay_het_han": "2027-06-10T18:49:14.0652911",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "99633CFA-7C99-4669-A470-6EC5F9F44ED0",
    "ma_hoc_vien": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "ma_khoa_hoc": "41A3A8EE-FF30-4136-8C94-84B592691069",
    "ma_don_hang": "D1B09EFA-BCF0-4358-83FC-316E5493DAD4",
    "ngay_bat_dau": "2026-12-12T18:49:14.0833482",
    "ngay_het_han": "2027-06-10T18:49:14.0833482",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "77777777-7777-4777-8777-777777777701",
    "ma_hoc_vien": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
    "ma_khoa_hoc": "11111111-1111-4111-8111-111111111101",
    "ma_don_hang": "66666666-6666-4666-8666-666666666601",
    "ngay_bat_dau": "2026-11-05T17:15:26.5445009",
    "ngay_het_han": "2027-11-05T17:15:26.5445009",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "5F5739AA-5536-474E-B5CE-78508BD2A366",
    "ma_hoc_vien": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "ma_khoa_hoc": "41A3A8EE-FF30-4136-8C94-84B592691069",
    "ma_don_hang": "0B990524-73FD-4D24-B00C-961D31493C29",
    "ngay_bat_dau": "2026-12-12T18:49:14.0808227",
    "ngay_het_han": "2027-06-10T18:49:14.0808227",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "F7DBD56E-4A83-49B4-B149-7F584668EF3F",
    "ma_hoc_vien": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "ma_khoa_hoc": "CA1CC288-BF58-4B5F-937A-584BC9A21CBB",
    "ma_don_hang": "2CF29714-E3F6-48B8-BD60-9ED0CFE20F5B",
    "ngay_bat_dau": "2026-12-12T18:49:14.0978854",
    "ngay_het_han": "2027-06-10T18:49:14.0978854",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "01FE5C61-17AE-42A5-AE7E-8931AF517858",
    "ma_hoc_vien": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "ma_khoa_hoc": "4ADE7933-81CA-42A7-BE7D-09269B3C7A10",
    "ma_don_hang": "E1065D2C-B89A-4924-82B2-26DF61591DE9",
    "ngay_bat_dau": "2026-12-12T18:49:14.1163823",
    "ngay_het_han": "2027-06-10T18:49:14.1163823",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "2DA40ADC-8EED-43A7-985D-90811667BC6A",
    "ma_hoc_vien": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "ma_khoa_hoc": "2B5CC664-344F-4EC9-A4A9-A8AEA1901563",
    "ma_don_hang": "5D263CFE-63D4-44BB-8B9F-A4E13D778889",
    "ngay_bat_dau": "2026-12-12T18:49:14.0748181",
    "ngay_het_han": "2027-06-10T18:49:14.0748181",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "71334852-5886-4D6C-BFD3-99DB885C6049",
    "ma_hoc_vien": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "ma_khoa_hoc": "2B5CC664-344F-4EC9-A4A9-A8AEA1901563",
    "ma_don_hang": "375C4838-1479-4630-A8C6-0894CA631ACF",
    "ngay_bat_dau": "2026-12-12T18:49:14.0738102",
    "ngay_het_han": "2027-06-10T18:49:14.0738102",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "4F154035-C303-4189-ADDB-9E7ADCFB283E",
    "ma_hoc_vien": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "ma_khoa_hoc": "B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4",
    "ma_don_hang": "3701F56E-3FA1-4DB8-BAC6-C5B45BA3314A",
    "ngay_bat_dau": "2026-12-12T18:49:14.0622756",
    "ngay_het_han": "2027-06-10T18:49:14.0622756",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "AB4FDFD1-4862-48EB-A52C-AC030115B659",
    "ma_hoc_vien": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "ma_khoa_hoc": "41A3A8EE-FF30-4136-8C94-84B592691069",
    "ma_don_hang": "FC3F042D-C5A4-4780-AEEE-CCA67754BFAD",
    "ngay_bat_dau": "2026-12-12T18:49:14.0853606",
    "ngay_het_han": "2027-06-10T18:49:14.0853606",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "B199483B-C226-4F10-B24D-AD922913786F",
    "ma_hoc_vien": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "ma_khoa_hoc": "4ADE7933-81CA-42A7-BE7D-09269B3C7A10",
    "ma_don_hang": "F613C5FB-BB4F-44CD-B05D-49CA96AB0546",
    "ngay_bat_dau": "2026-12-12T18:49:14.1153815",
    "ngay_het_han": "2027-06-10T18:49:14.1153815",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "1A8F7CC7-ED9D-497B-842D-B2B0DECA9F72",
    "ma_hoc_vien": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "ma_khoa_hoc": "4ADE7933-81CA-42A7-BE7D-09269B3C7A10",
    "ma_don_hang": "1875A7C9-66AD-4DA2-8293-4EAB7F195A44",
    "ngay_bat_dau": "2026-12-12T18:49:14.1108446",
    "ngay_het_han": "2027-06-10T18:49:14.1108446",
    "trang_thai": "hoan thanh"
  },
  {
    "ma_dang_ky": "AE209149-6E4F-400F-8CD4-B35324ACF262",
    "ma_hoc_vien": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "ma_khoa_hoc": "F8BC4D24-318F-44EB-9646-D03D397471C1",
    "ma_don_hang": "BE203107-05D0-47DE-8747-E09CC0C1AAAF",
    "ngay_bat_dau": "2026-12-12T18:49:14.1034057",
    "ngay_het_han": "2027-06-10T18:49:14.1034057",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "AB3326CF-E06C-429C-93CC-BED84F504E92",
    "ma_hoc_vien": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "ma_khoa_hoc": "B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4",
    "ma_don_hang": "C795F952-7877-483E-8159-257631B3BC17",
    "ngay_bat_dau": "2026-12-12T18:49:14.0210434",
    "ngay_het_han": "2027-06-10T18:49:14.0210434",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "ECD8792A-9808-443F-ACB0-BF132D2DD3D5",
    "ma_hoc_vien": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "ma_khoa_hoc": "F8BC4D24-318F-44EB-9646-D03D397471C1",
    "ma_don_hang": "F98B7467-388F-42E0-8335-F7D09EC316CE",
    "ngay_bat_dau": "2026-12-12T18:49:14.1058302",
    "ngay_het_han": "2027-06-10T18:49:14.1058302",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "54691683-FAF8-424A-B8A7-C0C796A7BF07",
    "ma_hoc_vien": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "ma_khoa_hoc": "41A3A8EE-FF30-4136-8C94-84B592691069",
    "ma_don_hang": "F892E996-A03C-4BEF-8946-332EAE5F0694",
    "ngay_bat_dau": "2026-12-12T18:49:14.0873611",
    "ngay_het_han": "2027-06-10T18:49:14.0873611",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "995A9BE2-7673-4DEF-866B-C15B22F6B61F",
    "ma_hoc_vien": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "ma_khoa_hoc": "2B5CC664-344F-4EC9-A4A9-A8AEA1901563",
    "ma_don_hang": "5F164ED7-05C0-4F8E-9F02-16EDCEF8C6A4",
    "ngay_bat_dau": "2026-12-12T18:49:14.0788200",
    "ngay_het_han": "2027-06-10T18:49:14.0788200",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "E1E3ADF1-652F-4697-BA02-CD7F3A9EC096",
    "ma_hoc_vien": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "ma_khoa_hoc": "F8BC4D24-318F-44EB-9646-D03D397471C1",
    "ma_don_hang": "91A54D9B-759D-4E30-A038-02F7D6ADD1B3",
    "ngay_bat_dau": "2026-12-12T18:49:14.1008852",
    "ngay_het_han": "2027-06-10T18:49:14.1008852",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "CA630B56-D884-4B09-9EE8-D23506A503E5",
    "ma_hoc_vien": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "ma_khoa_hoc": "4ADE7933-81CA-42A7-BE7D-09269B3C7A10",
    "ma_don_hang": "F9102CF6-39DB-4ADA-92BF-87B5F1A4CFF5",
    "ngay_bat_dau": "2026-12-12T18:49:14.1123561",
    "ngay_het_han": "2027-06-10T18:49:14.1123561",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "6B95CA82-65DE-461A-9833-D66617D3C17E",
    "ma_hoc_vien": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "ma_khoa_hoc": "CA1CC288-BF58-4B5F-937A-584BC9A21CBB",
    "ma_don_hang": "0C3C99A0-9D16-495C-9455-2FE54295B51A",
    "ngay_bat_dau": "2026-12-12T18:49:14.0938835",
    "ngay_het_han": "2027-06-10T18:49:14.0938835",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "8D96E9A7-6AE0-47BE-A772-E4A79C300FEA",
    "ma_hoc_vien": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "ma_khoa_hoc": "383AFA60-8DCF-4F34-9A88-A926F8CA6EDA",
    "ma_don_hang": "3946F161-712F-43CD-B2C1-314149ED0CF6",
    "ngay_bat_dau": "2026-12-12T18:49:14.0712902",
    "ngay_het_han": "2027-06-10T18:49:14.0712902",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "F7FED626-8F89-415C-A7A1-E69913255046",
    "ma_hoc_vien": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "ma_khoa_hoc": "383AFA60-8DCF-4F34-9A88-A926F8CA6EDA",
    "ma_don_hang": "74FEB3EE-4FCB-406E-9C81-DAB5998F52A4",
    "ngay_bat_dau": "2026-12-12T18:49:14.0642983",
    "ngay_het_han": "2027-06-10T18:49:14.0642983",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "22ABE723-5811-4616-9E9D-E69951957F2A",
    "ma_hoc_vien": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "ma_khoa_hoc": "4ADE7933-81CA-42A7-BE7D-09269B3C7A10",
    "ma_don_hang": "F0AEC136-278D-4E2C-8A3F-06E581BF5C27",
    "ngay_bat_dau": "2026-12-12T18:49:14.1133745",
    "ngay_het_han": "2027-06-10T18:49:14.1133745",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "96808CA6-8D00-42F7-9E12-EBA4CF69D5CD",
    "ma_hoc_vien": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "ma_khoa_hoc": "F8BC4D24-318F-44EB-9646-D03D397471C1",
    "ma_don_hang": "19B647B8-4CC9-465D-B66C-BD528E0FE407",
    "ngay_bat_dau": "2026-12-12T18:49:14.1068430",
    "ngay_het_han": "2027-06-10T18:49:14.1068430",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "87875FCE-AAF1-40E5-8779-F059EAB74AAA",
    "ma_hoc_vien": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "ma_khoa_hoc": "B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4",
    "ma_don_hang": "11EF4844-9584-412D-9A58-79207110BC78",
    "ngay_bat_dau": "2026-12-12T18:49:14.0607554",
    "ngay_het_han": "2027-06-10T18:49:14.0607554",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "859B0928-7F76-4E03-8627-F2036F8DD488",
    "ma_hoc_vien": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "ma_khoa_hoc": "CA1CC288-BF58-4B5F-937A-584BC9A21CBB",
    "ma_don_hang": "ACD41D45-1D07-41AD-B0D2-FAA7B1D14731",
    "ngay_bat_dau": "2026-12-12T18:49:14.0923641",
    "ngay_het_han": "2027-06-10T18:49:14.0923641",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "11727077-0394-45E4-BA41-F222F0EB0464",
    "ma_hoc_vien": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "ma_khoa_hoc": "383AFA60-8DCF-4F34-9A88-A926F8CA6EDA",
    "ma_don_hang": "BDD07471-90F7-4EF3-81EA-469D1FF08C0E",
    "ngay_bat_dau": "2026-12-12T18:49:14.0672939",
    "ngay_het_han": "2027-06-10T18:49:14.0672939",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "BDE33D26-52D6-4026-A045-F7346728F54A",
    "ma_hoc_vien": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "ma_khoa_hoc": "F8BC4D24-318F-44EB-9646-D03D397471C1",
    "ma_don_hang": "BC9A42BF-0A1F-45CB-BC67-085B845D9D0A",
    "ngay_bat_dau": "2026-12-12T18:49:14.0988872",
    "ngay_het_han": "2027-06-10T18:49:14.0988872",
    "trang_thai": "dang hoc"
  },
  {
    "ma_dang_ky": "8E14BFF4-5A75-40DC-8DA0-FA80EF12A8EF",
    "ma_hoc_vien": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "ma_khoa_hoc": "B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4",
    "ma_don_hang": "F878B093-ED46-4820-8ED5-237FF7B34B17",
    "ngay_bat_dau": "2026-12-12T18:49:14.0587553",
    "ngay_het_han": "2027-06-10T18:49:14.0587553",
    "trang_thai": "dang hoc"
  }
],
    {
      ma_dang_ky: ENROLL_1_ID,
      ma_hoc_vien: STUDENT_ID,
      ma_khoa_hoc: COURSE_1_ID,
      ma_don_hang: ORDER_1_ID,
      ngay_bat_dau: new Date('2026-03-15T08:00:00Z').toISOString(),
      trang_thai: 'dang hoc',
    },
  ],
  tien_do_hoc: [
    ...[
  {
    "ma_dang_ky": "77777777-7777-4777-8777-777777777701",
    "ma_noi_dung": "33333333-3333-4333-8333-333333333301",
    "da_hoan_thanh": 1,
    "thoi_gian_xem": 900,
    "ngay_cap_nhat": "2026-11-20T17:15:26.5468827"
  },
  {
    "ma_dang_ky": "77777777-7777-4777-8777-777777777701",
    "ma_noi_dung": "33333333-3333-4333-8333-333333333302",
    "da_hoan_thanh": 1,
    "thoi_gian_xem": 1200,
    "ngay_cap_nhat": "2026-11-20T17:15:26.5468827"
  }
],
    {
      ma_dang_ky: ENROLL_1_ID,
      ma_noi_dung: LESSON_1_ID,
      da_hoan_thanh: 1,
      thoi_gian_xem: 25,
      ngay_cap_nhat: new Date().toISOString(),
    },
  ],
  lop_hoc: [
    ...[
  {
    "id": "6EA00C58-A253-4D97-B2DE-01F52AD92437",
    "khoa_hoc_id": "B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4",
    "giao_vien_id": "A7310031-9284-4AFD-82B8-E54FD0A42325",
    "ten_lop": "Lớp TOEIC Nền tảng 350+",
    "si_so_toi_da": 20,
    "trang_thai": "dang dien ra",
    "ngay_bat_dau": "2026-12-12",
    "ngay_ket_thuc": "2027-03-12"
  },
  {
    "id": "3F516F68-75DF-4F52-BE43-0F7FDB135754",
    "khoa_hoc_id": "F8BC4D24-318F-44EB-9646-D03D397471C1",
    "giao_vien_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC",
    "ten_lop": "Lớp TOEIC Từ vựng thương mại 700+",
    "si_so_toi_da": 20,
    "trang_thai": "dang dien ra",
    "ngay_bat_dau": "2026-12-12",
    "ngay_ket_thuc": "2027-03-12"
  },
  {
    "id": "44444444-4444-4444-8444-444444444401",
    "khoa_hoc_id": "11111111-1111-4111-8111-111111111101",
    "giao_vien_id": "1788D9F5-8ED4-4A46-B7E3-EF6FEB0C13F8",
    "ten_lop": "TOEIC-650-K26A",
    "si_so_toi_da": 35,
    "trang_thai": "dang dien ra",
    "ngay_bat_dau": "2026-10-21",
    "ngay_ket_thuc": "2027-01-19"
  },
  {
    "id": "44444444-4444-4444-8444-444444444402",
    "khoa_hoc_id": "11111111-1111-4111-8111-111111111102",
    "giao_vien_id": "1788D9F5-8ED4-4A46-B7E3-EF6FEB0C13F8",
    "ten_lop": "TOEIC-800-K26B",
    "si_so_toi_da": 30,
    "trang_thai": "sap dien ra",
    "ngay_bat_dau": "2026-11-27",
    "ngay_ket_thuc": "2027-02-18"
  },
  {
    "id": "B6FC2647-88A5-47F5-9A35-4B91F662EF14",
    "khoa_hoc_id": "383AFA60-8DCF-4F34-9A88-A926F8CA6EDA",
    "giao_vien_id": "499F10BF-AA05-40E1-A512-A3289A8F854E",
    "ten_lop": "Lớp TOEIC Nghe Part 1–2",
    "si_so_toi_da": 20,
    "trang_thai": "dang dien ra",
    "ngay_bat_dau": "2026-12-12",
    "ngay_ket_thuc": "2027-03-12"
  },
  {
    "id": "5776CBDE-1C3E-42C0-BA1B-95C86F0A5217",
    "khoa_hoc_id": "CA1CC288-BF58-4B5F-937A-584BC9A21CBB",
    "giao_vien_id": "499F10BF-AA05-40E1-A512-A3289A8F854E",
    "ten_lop": "Lớp TOEIC Đọc hiểu Part 6–7",
    "si_so_toi_da": 20,
    "trang_thai": "dang dien ra",
    "ngay_bat_dau": "2026-12-12",
    "ngay_ket_thuc": "2027-03-12"
  },
  {
    "id": "E2F74B48-5768-47DF-9E86-B4AE19A17939",
    "khoa_hoc_id": "4ADE7933-81CA-42A7-BE7D-09269B3C7A10",
    "giao_vien_id": "A7310031-9284-4AFD-82B8-E54FD0A42325",
    "ten_lop": "Lớp TOEIC Luyện đề mục tiêu 800+",
    "si_so_toi_da": 20,
    "trang_thai": "dang dien ra",
    "ngay_bat_dau": "2026-12-12",
    "ngay_ket_thuc": "2027-03-12"
  },
  {
    "id": "217C3794-247F-4095-886E-C0D035E6FCA9",
    "khoa_hoc_id": "2B5CC664-344F-4EC9-A4A9-A8AEA1901563",
    "giao_vien_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC",
    "ten_lop": "Lớp TOEIC Nghe Part 3–4",
    "si_so_toi_da": 20,
    "trang_thai": "dang dien ra",
    "ngay_bat_dau": "2026-12-12",
    "ngay_ket_thuc": "2027-03-12"
  },
  {
    "id": "8E0068CF-C5A0-4FF5-9EF4-D88768C6C584",
    "khoa_hoc_id": "41A3A8EE-FF30-4136-8C94-84B592691069",
    "giao_vien_id": "A7310031-9284-4AFD-82B8-E54FD0A42325",
    "ten_lop": "Lớp TOEIC Ngữ pháp trọng điểm Part 5",
    "si_so_toi_da": 20,
    "trang_thai": "dang dien ra",
    "ngay_bat_dau": "2026-12-12",
    "ngay_ket_thuc": "2027-03-12"
  }
],
    {
      id: CLASS_1_ID,
      khoa_hoc_id: COURSE_1_ID,
      giao_vien_id: TEACHER_ID,
      ten_lop: 'TOEIC-650-TEST',
      si_so_toi_da: 35,
      trang_thai: 'dang dien ra',
      ngay_bat_dau: '2026-10-01',
      ngay_ket_thuc: '2026-12-30',
    },
  ],
  ghi_danh: [
    ...[
  {
    "lop_hoc_id": "6EA00C58-A253-4D97-B2DE-01F52AD92437",
    "hoc_vien_id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 350
  },
  {
    "lop_hoc_id": "6EA00C58-A253-4D97-B2DE-01F52AD92437",
    "hoc_vien_id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 350
  },
  {
    "lop_hoc_id": "6EA00C58-A253-4D97-B2DE-01F52AD92437",
    "hoc_vien_id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 350
  },
  {
    "lop_hoc_id": "6EA00C58-A253-4D97-B2DE-01F52AD92437",
    "hoc_vien_id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 350
  },
  {
    "lop_hoc_id": "6EA00C58-A253-4D97-B2DE-01F52AD92437",
    "hoc_vien_id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 350
  },
  {
    "lop_hoc_id": "3F516F68-75DF-4F52-BE43-0F7FDB135754",
    "hoc_vien_id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 700
  },
  {
    "lop_hoc_id": "3F516F68-75DF-4F52-BE43-0F7FDB135754",
    "hoc_vien_id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 700
  },
  {
    "lop_hoc_id": "3F516F68-75DF-4F52-BE43-0F7FDB135754",
    "hoc_vien_id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 700
  },
  {
    "lop_hoc_id": "3F516F68-75DF-4F52-BE43-0F7FDB135754",
    "hoc_vien_id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 700
  },
  {
    "lop_hoc_id": "3F516F68-75DF-4F52-BE43-0F7FDB135754",
    "hoc_vien_id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 700
  },
  {
    "lop_hoc_id": "44444444-4444-4444-8444-444444444401",
    "hoc_vien_id": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 700
  },
  {
    "lop_hoc_id": "B6FC2647-88A5-47F5-9A35-4B91F662EF14",
    "hoc_vien_id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 450
  },
  {
    "lop_hoc_id": "B6FC2647-88A5-47F5-9A35-4B91F662EF14",
    "hoc_vien_id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 450
  },
  {
    "lop_hoc_id": "B6FC2647-88A5-47F5-9A35-4B91F662EF14",
    "hoc_vien_id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 450
  },
  {
    "lop_hoc_id": "B6FC2647-88A5-47F5-9A35-4B91F662EF14",
    "hoc_vien_id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 450
  },
  {
    "lop_hoc_id": "B6FC2647-88A5-47F5-9A35-4B91F662EF14",
    "hoc_vien_id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 450
  },
  {
    "lop_hoc_id": "5776CBDE-1C3E-42C0-BA1B-95C86F0A5217",
    "hoc_vien_id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 650
  },
  {
    "lop_hoc_id": "5776CBDE-1C3E-42C0-BA1B-95C86F0A5217",
    "hoc_vien_id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 650
  },
  {
    "lop_hoc_id": "5776CBDE-1C3E-42C0-BA1B-95C86F0A5217",
    "hoc_vien_id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 650
  },
  {
    "lop_hoc_id": "5776CBDE-1C3E-42C0-BA1B-95C86F0A5217",
    "hoc_vien_id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 650
  },
  {
    "lop_hoc_id": "5776CBDE-1C3E-42C0-BA1B-95C86F0A5217",
    "hoc_vien_id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 650
  },
  {
    "lop_hoc_id": "E2F74B48-5768-47DF-9E86-B4AE19A17939",
    "hoc_vien_id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 800
  },
  {
    "lop_hoc_id": "E2F74B48-5768-47DF-9E86-B4AE19A17939",
    "hoc_vien_id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 800
  },
  {
    "lop_hoc_id": "E2F74B48-5768-47DF-9E86-B4AE19A17939",
    "hoc_vien_id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 800
  },
  {
    "lop_hoc_id": "E2F74B48-5768-47DF-9E86-B4AE19A17939",
    "hoc_vien_id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 800
  },
  {
    "lop_hoc_id": "E2F74B48-5768-47DF-9E86-B4AE19A17939",
    "hoc_vien_id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 800
  },
  {
    "lop_hoc_id": "217C3794-247F-4095-886E-C0D035E6FCA9",
    "hoc_vien_id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 550
  },
  {
    "lop_hoc_id": "217C3794-247F-4095-886E-C0D035E6FCA9",
    "hoc_vien_id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 550
  },
  {
    "lop_hoc_id": "217C3794-247F-4095-886E-C0D035E6FCA9",
    "hoc_vien_id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 550
  },
  {
    "lop_hoc_id": "217C3794-247F-4095-886E-C0D035E6FCA9",
    "hoc_vien_id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 550
  },
  {
    "lop_hoc_id": "217C3794-247F-4095-886E-C0D035E6FCA9",
    "hoc_vien_id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 550
  },
  {
    "lop_hoc_id": "8E0068CF-C5A0-4FF5-9EF4-D88768C6C584",
    "hoc_vien_id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 600
  },
  {
    "lop_hoc_id": "8E0068CF-C5A0-4FF5-9EF4-D88768C6C584",
    "hoc_vien_id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 600
  },
  {
    "lop_hoc_id": "8E0068CF-C5A0-4FF5-9EF4-D88768C6C584",
    "hoc_vien_id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 600
  },
  {
    "lop_hoc_id": "8E0068CF-C5A0-4FF5-9EF4-D88768C6C584",
    "hoc_vien_id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 600
  },
  {
    "lop_hoc_id": "8E0068CF-C5A0-4FF5-9EF4-D88768C6C584",
    "hoc_vien_id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "trang_thai": "dang hoc",
    "diem_muc_tieu": 600
  }
],
    {
      lop_hoc_id: CLASS_1_ID,
      hoc_vien_id: STUDENT_ID,
      trang_thai: 'dang hoc',
      diem_muc_tieu: 850,
    },
  ],
  lich_hoc: [
    ...[
  {
    "id": "A7C8101E-62A6-4973-A611-001F3CD45A4F",
    "lop_hoc_id": "6EA00C58-A253-4D97-B2DE-01F52AD92437",
    "giao_vien_id": "A7310031-9284-4AFD-82B8-E54FD0A42325",
    "ngay_hoc": "2026-12-19",
    "gio_bat_dau": "11:00",
    "gio_ket_thuc": "12:30",
    "phong_hoc": "P.DEMO-03",
    "duong_link_online": null
  },
  {
    "id": "D6175B30-CFBC-4C45-9AF8-0363A69C4292",
    "lop_hoc_id": "217C3794-247F-4095-886E-C0D035E6FCA9",
    "giao_vien_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC",
    "ngay_hoc": "2026-12-19",
    "gio_bat_dau": "08:00",
    "gio_ket_thuc": "09:30",
    "phong_hoc": "P.DEMO-05",
    "duong_link_online": null
  },
  {
    "id": "FC807487-4D84-48F8-9669-19CBD3C5243D",
    "lop_hoc_id": "E2F74B48-5768-47DF-9E86-B4AE19A17939",
    "giao_vien_id": "A7310031-9284-4AFD-82B8-E54FD0A42325",
    "ngay_hoc": "2026-12-12",
    "gio_bat_dau": "08:00",
    "gio_ket_thuc": "09:30",
    "phong_hoc": "P.DEMO-02",
    "duong_link_online": null
  },
  {
    "id": "307AF86E-9718-406A-A032-24879CE9DF40",
    "lop_hoc_id": "3F516F68-75DF-4F52-BE43-0F7FDB135754",
    "giao_vien_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC",
    "ngay_hoc": "2026-12-19",
    "gio_bat_dau": "11:00",
    "gio_ket_thuc": "12:30",
    "phong_hoc": "P.DEMO-07",
    "duong_link_online": null
  },
  {
    "id": "38A2C629-3C74-40DB-89CC-343576574B56",
    "lop_hoc_id": "B6FC2647-88A5-47F5-9A35-4B91F662EF14",
    "giao_vien_id": "499F10BF-AA05-40E1-A512-A3289A8F854E",
    "ngay_hoc": "2026-12-26",
    "gio_bat_dau": "11:00",
    "gio_ket_thuc": "12:30",
    "phong_hoc": "P.DEMO-04",
    "duong_link_online": null
  },
  {
    "id": "8D7AA613-4267-453A-A417-37D34D1D78FD",
    "lop_hoc_id": "3F516F68-75DF-4F52-BE43-0F7FDB135754",
    "giao_vien_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC",
    "ngay_hoc": "2026-12-26",
    "gio_bat_dau": "11:00",
    "gio_ket_thuc": "12:30",
    "phong_hoc": "P.DEMO-07",
    "duong_link_online": null
  },
  {
    "id": "D699E566-92EC-4339-BBB4-448A2E36A2F4",
    "lop_hoc_id": "8E0068CF-C5A0-4FF5-9EF4-D88768C6C584",
    "giao_vien_id": "A7310031-9284-4AFD-82B8-E54FD0A42325",
    "ngay_hoc": "2026-12-19",
    "gio_bat_dau": "14:00",
    "gio_ket_thuc": "15:30",
    "phong_hoc": "P.DEMO-06",
    "duong_link_online": null
  },
  {
    "id": "366FE8DA-037E-48C1-ADE4-44CC2F290B24",
    "lop_hoc_id": "8E0068CF-C5A0-4FF5-9EF4-D88768C6C584",
    "giao_vien_id": "A7310031-9284-4AFD-82B8-E54FD0A42325",
    "ngay_hoc": "2026-12-12",
    "gio_bat_dau": "14:00",
    "gio_ket_thuc": "15:30",
    "phong_hoc": "P.DEMO-06",
    "duong_link_online": null
  },
  {
    "id": "5C6AF7EC-00C7-435C-B872-4798A741523F",
    "lop_hoc_id": "5776CBDE-1C3E-42C0-BA1B-95C86F0A5217",
    "giao_vien_id": "499F10BF-AA05-40E1-A512-A3289A8F854E",
    "ngay_hoc": "2026-12-12",
    "gio_bat_dau": "08:00",
    "gio_ket_thuc": "09:30",
    "phong_hoc": "P.DEMO-01",
    "duong_link_online": null
  },
  {
    "id": "DC59DB29-4C85-4B8E-8032-53396635F0C6",
    "lop_hoc_id": "E2F74B48-5768-47DF-9E86-B4AE19A17939",
    "giao_vien_id": "A7310031-9284-4AFD-82B8-E54FD0A42325",
    "ngay_hoc": "2026-12-19",
    "gio_bat_dau": "08:00",
    "gio_ket_thuc": "09:30",
    "phong_hoc": "P.DEMO-02",
    "duong_link_online": null
  },
  {
    "id": "5080D358-4F6F-4DA6-9461-6F1FC598ADC3",
    "lop_hoc_id": "B6FC2647-88A5-47F5-9A35-4B91F662EF14",
    "giao_vien_id": "499F10BF-AA05-40E1-A512-A3289A8F854E",
    "ngay_hoc": "2026-12-19",
    "gio_bat_dau": "11:00",
    "gio_ket_thuc": "12:30",
    "phong_hoc": "P.DEMO-04",
    "duong_link_online": null
  },
  {
    "id": "ACA1BD3D-2939-4974-8CB5-72B3C8F38E83",
    "lop_hoc_id": "E2F74B48-5768-47DF-9E86-B4AE19A17939",
    "giao_vien_id": "A7310031-9284-4AFD-82B8-E54FD0A42325",
    "ngay_hoc": "2026-12-26",
    "gio_bat_dau": "08:00",
    "gio_ket_thuc": "09:30",
    "phong_hoc": "P.DEMO-02",
    "duong_link_online": null
  },
  {
    "id": "8676FC7D-E84B-4F10-B7DF-8518B1788F0F",
    "lop_hoc_id": "3F516F68-75DF-4F52-BE43-0F7FDB135754",
    "giao_vien_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC",
    "ngay_hoc": "2026-12-12",
    "gio_bat_dau": "11:00",
    "gio_ket_thuc": "12:30",
    "phong_hoc": "P.DEMO-07",
    "duong_link_online": null
  },
  {
    "id": "12E98441-3F84-4FAA-920F-A15AA87F8696",
    "lop_hoc_id": "6EA00C58-A253-4D97-B2DE-01F52AD92437",
    "giao_vien_id": "A7310031-9284-4AFD-82B8-E54FD0A42325",
    "ngay_hoc": "2026-12-26",
    "gio_bat_dau": "11:00",
    "gio_ket_thuc": "12:30",
    "phong_hoc": "P.DEMO-03",
    "duong_link_online": null
  },
  {
    "id": "D1C2CA27-27A7-4C1F-9854-ADEC1F06B7FE",
    "lop_hoc_id": "217C3794-247F-4095-886E-C0D035E6FCA9",
    "giao_vien_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC",
    "ngay_hoc": "2026-12-12",
    "gio_bat_dau": "08:00",
    "gio_ket_thuc": "09:30",
    "phong_hoc": "P.DEMO-05",
    "duong_link_online": null
  },
  {
    "id": "9406B214-772C-478B-B907-B299BA5534AA",
    "lop_hoc_id": "5776CBDE-1C3E-42C0-BA1B-95C86F0A5217",
    "giao_vien_id": "499F10BF-AA05-40E1-A512-A3289A8F854E",
    "ngay_hoc": "2026-12-26",
    "gio_bat_dau": "08:00",
    "gio_ket_thuc": "09:30",
    "phong_hoc": "P.DEMO-01",
    "duong_link_online": null
  },
  {
    "id": "C8DF9769-E0E4-447D-AFB8-BAC4CF6658F6",
    "lop_hoc_id": "6EA00C58-A253-4D97-B2DE-01F52AD92437",
    "giao_vien_id": "A7310031-9284-4AFD-82B8-E54FD0A42325",
    "ngay_hoc": "2026-12-12",
    "gio_bat_dau": "11:00",
    "gio_ket_thuc": "12:30",
    "phong_hoc": "P.DEMO-03",
    "duong_link_online": null
  },
  {
    "id": "CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC01",
    "lop_hoc_id": "44444444-4444-4444-8444-444444444401",
    "giao_vien_id": "1788D9F5-8ED4-4A46-B7E3-EF6FEB0C13F8",
    "ngay_hoc": "2026-11-06",
    "gio_bat_dau": "18:30",
    "gio_ket_thuc": "20:30",
    "phong_hoc": "Phòng A201",
    "duong_link_online": "https://meet.google.com/toeic-k26a-01"
  },
  {
    "id": "CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC02",
    "lop_hoc_id": "44444444-4444-4444-8444-444444444401",
    "giao_vien_id": "1788D9F5-8ED4-4A46-B7E3-EF6FEB0C13F8",
    "ngay_hoc": "2026-11-10",
    "gio_bat_dau": "18:30",
    "gio_ket_thuc": "20:30",
    "phong_hoc": "Phòng A201",
    "duong_link_online": "https://meet.google.com/toeic-k26a-02"
  },
  {
    "id": "CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC03",
    "lop_hoc_id": "44444444-4444-4444-8444-444444444401",
    "giao_vien_id": "1788D9F5-8ED4-4A46-B7E3-EF6FEB0C13F8",
    "ngay_hoc": "2026-11-13",
    "gio_bat_dau": "18:30",
    "gio_ket_thuc": "20:30",
    "phong_hoc": "Phòng A201",
    "duong_link_online": "https://meet.google.com/toeic-k26a-03"
  },
  {
    "id": "CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC04",
    "lop_hoc_id": "44444444-4444-4444-8444-444444444401",
    "giao_vien_id": "1788D9F5-8ED4-4A46-B7E3-EF6FEB0C13F8",
    "ngay_hoc": "2026-11-17",
    "gio_bat_dau": "18:30",
    "gio_ket_thuc": "20:30",
    "phong_hoc": "Phòng A201",
    "duong_link_online": "https://meet.google.com/toeic-k26a-04"
  },
  {
    "id": "CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC05",
    "lop_hoc_id": "44444444-4444-4444-8444-444444444401",
    "giao_vien_id": "1788D9F5-8ED4-4A46-B7E3-EF6FEB0C13F8",
    "ngay_hoc": "2026-11-22",
    "gio_bat_dau": "18:30",
    "gio_ket_thuc": "20:30",
    "phong_hoc": "Phòng A201",
    "duong_link_online": "https://meet.google.com/toeic-k26a-05"
  },
  {
    "id": "79860690-61F7-4A56-B908-DB0CC8761513",
    "lop_hoc_id": "8E0068CF-C5A0-4FF5-9EF4-D88768C6C584",
    "giao_vien_id": "A7310031-9284-4AFD-82B8-E54FD0A42325",
    "ngay_hoc": "2026-12-26",
    "gio_bat_dau": "14:00",
    "gio_ket_thuc": "15:30",
    "phong_hoc": "P.DEMO-06",
    "duong_link_online": null
  },
  {
    "id": "5DA0B351-ACFA-4F7D-BB8B-E5D49153A21A",
    "lop_hoc_id": "5776CBDE-1C3E-42C0-BA1B-95C86F0A5217",
    "giao_vien_id": "499F10BF-AA05-40E1-A512-A3289A8F854E",
    "ngay_hoc": "2026-12-19",
    "gio_bat_dau": "08:00",
    "gio_ket_thuc": "09:30",
    "phong_hoc": "P.DEMO-01",
    "duong_link_online": null
  },
  {
    "id": "3EAF2D53-3DDD-4432-867A-EC3E18543E0F",
    "lop_hoc_id": "B6FC2647-88A5-47F5-9A35-4B91F662EF14",
    "giao_vien_id": "499F10BF-AA05-40E1-A512-A3289A8F854E",
    "ngay_hoc": "2026-12-12",
    "gio_bat_dau": "11:00",
    "gio_ket_thuc": "12:30",
    "phong_hoc": "P.DEMO-04",
    "duong_link_online": null
  },
  {
    "id": "17020C60-063E-426E-B3F4-FBF05471AED8",
    "lop_hoc_id": "217C3794-247F-4095-886E-C0D035E6FCA9",
    "giao_vien_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC",
    "ngay_hoc": "2026-12-26",
    "gio_bat_dau": "08:00",
    "gio_ket_thuc": "09:30",
    "phong_hoc": "P.DEMO-05",
    "duong_link_online": null
  }
],
    {
      id: '90001111-1111-4111-8111-111111111111',
      lop_hoc_id: CLASS_1_ID,
      ngay_hoc: '2026-11-25',
      gio_bat_dau: '18:00',
      gio_ket_thuc: '20:00',
      phong_hoc: 'Phòng P101 (Trực tuyến)',
      duong_link_online: 'https://meet.google.com/toeic-k26',
    },
    {
      id: '90002222-2222-4222-8222-222222222222',
      lop_hoc_id: CLASS_1_ID,
      ngay_hoc: '2026-11-28',
      gio_bat_dau: '18:00',
      gio_ket_thuc: '20:00',
      phong_hoc: 'Phòng P101 (Trực tuyến)',
      duong_link_online: 'https://meet.google.com/toeic-k26',
    },
  ],
  diem_danh: [
    ...[
  {
    "id": "D6B29111-F2A7-4696-A47F-048BBFC34BBF",
    "lich_hoc_id": "FC807487-4D84-48F8-9669-19CBD3C5243D",
    "hoc_vien_id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "trang_thai": "di tre",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "A7310031-9284-4AFD-82B8-E54FD0A42325"
  },
  {
    "id": "B1486449-7382-490F-BA9A-228431619138",
    "lich_hoc_id": "D1C2CA27-27A7-4C1F-9854-ADEC1F06B7FE",
    "hoc_vien_id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC"
  },
  {
    "id": "76B76932-E348-430F-846A-2AB0DE20D0BC",
    "lich_hoc_id": "FC807487-4D84-48F8-9669-19CBD3C5243D",
    "hoc_vien_id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "A7310031-9284-4AFD-82B8-E54FD0A42325"
  },
  {
    "id": "684A4486-A9CA-4C10-AA16-2D6730E056F6",
    "lich_hoc_id": "FC807487-4D84-48F8-9669-19CBD3C5243D",
    "hoc_vien_id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "A7310031-9284-4AFD-82B8-E54FD0A42325"
  },
  {
    "id": "4C65D60B-533F-4894-9BB7-3724B86FAE7D",
    "lich_hoc_id": "D1C2CA27-27A7-4C1F-9854-ADEC1F06B7FE",
    "hoc_vien_id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC"
  },
  {
    "id": "E857F75B-C474-4805-A1FA-3824AE042700",
    "lich_hoc_id": "8676FC7D-E84B-4F10-B7DF-8518B1788F0F",
    "hoc_vien_id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "trang_thai": "vang mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC"
  },
  {
    "id": "76838E56-3F0A-4EE4-8230-3A26D72B0AC3",
    "lich_hoc_id": "3EAF2D53-3DDD-4432-867A-EC3E18543E0F",
    "hoc_vien_id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "499F10BF-AA05-40E1-A512-A3289A8F854E"
  },
  {
    "id": "6DC4086A-7CDB-4EAE-B247-3D095234D550",
    "lich_hoc_id": "C8DF9769-E0E4-447D-AFB8-BAC4CF6658F6",
    "hoc_vien_id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "A7310031-9284-4AFD-82B8-E54FD0A42325"
  },
  {
    "id": "6D695F67-87F7-44E9-9DCC-40582B9E2CF4",
    "lich_hoc_id": "366FE8DA-037E-48C1-ADE4-44CC2F290B24",
    "hoc_vien_id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "A7310031-9284-4AFD-82B8-E54FD0A42325"
  },
  {
    "id": "C60B5073-7C04-4327-A039-42A7875CD97B",
    "lich_hoc_id": "8676FC7D-E84B-4F10-B7DF-8518B1788F0F",
    "hoc_vien_id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC"
  },
  {
    "id": "E850B35E-5C9E-4B1F-B393-4332841BDFA5",
    "lich_hoc_id": "C8DF9769-E0E4-447D-AFB8-BAC4CF6658F6",
    "hoc_vien_id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "trang_thai": "vang mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "A7310031-9284-4AFD-82B8-E54FD0A42325"
  },
  {
    "id": "A558EB41-954D-4C15-A966-43C5D9C6B361",
    "lich_hoc_id": "D1C2CA27-27A7-4C1F-9854-ADEC1F06B7FE",
    "hoc_vien_id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "trang_thai": "vang mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC"
  },
  {
    "id": "42645A8A-87DF-4925-88E4-45F730EE62CE",
    "lich_hoc_id": "366FE8DA-037E-48C1-ADE4-44CC2F290B24",
    "hoc_vien_id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "A7310031-9284-4AFD-82B8-E54FD0A42325"
  },
  {
    "id": "C876C839-E3B1-44D9-8921-478DDE48960E",
    "lich_hoc_id": "C8DF9769-E0E4-447D-AFB8-BAC4CF6658F6",
    "hoc_vien_id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "A7310031-9284-4AFD-82B8-E54FD0A42325"
  },
  {
    "id": "4E5C7315-263F-4ACC-8DA7-47CA372D9486",
    "lich_hoc_id": "8676FC7D-E84B-4F10-B7DF-8518B1788F0F",
    "hoc_vien_id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "trang_thai": "di tre",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC"
  },
  {
    "id": "C50A9B4F-9EE0-49B8-B199-5196EC7AC50C",
    "lich_hoc_id": "8676FC7D-E84B-4F10-B7DF-8518B1788F0F",
    "hoc_vien_id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC"
  },
  {
    "id": "9E2EFAB8-DE58-427E-876E-51C8452A2E6D",
    "lich_hoc_id": "5C6AF7EC-00C7-435C-B872-4798A741523F",
    "hoc_vien_id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "499F10BF-AA05-40E1-A512-A3289A8F854E"
  },
  {
    "id": "278B34F8-31B2-4715-B98A-557AFAABE446",
    "lich_hoc_id": "CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC02",
    "hoc_vien_id": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-11-20T17:15:26.6587673",
    "nguoi_diem_danh_id": "1788D9F5-8ED4-4A46-B7E3-EF6FEB0C13F8"
  },
  {
    "id": "9EEBEC49-7A4A-422B-9330-56B7391249D7",
    "lich_hoc_id": "5C6AF7EC-00C7-435C-B872-4798A741523F",
    "hoc_vien_id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "trang_thai": "vang mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "499F10BF-AA05-40E1-A512-A3289A8F854E"
  },
  {
    "id": "D6FD1A08-2F81-4D80-B954-5CF20F94E5A1",
    "lich_hoc_id": "C8DF9769-E0E4-447D-AFB8-BAC4CF6658F6",
    "hoc_vien_id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "trang_thai": "di tre",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "A7310031-9284-4AFD-82B8-E54FD0A42325"
  },
  {
    "id": "0BFF57B9-3EFD-4FEB-9328-5D58158F0261",
    "lich_hoc_id": "CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC01",
    "hoc_vien_id": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-11-20T17:15:26.6587673",
    "nguoi_diem_danh_id": "1788D9F5-8ED4-4A46-B7E3-EF6FEB0C13F8"
  },
  {
    "id": "62DF8CF6-02CF-4BE3-B074-6E822FD0EC7A",
    "lich_hoc_id": "CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC04",
    "hoc_vien_id": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-11-20T17:15:26.6587673",
    "nguoi_diem_danh_id": "1788D9F5-8ED4-4A46-B7E3-EF6FEB0C13F8"
  },
  {
    "id": "E7E98C47-6262-4505-BA4E-90220C57D704",
    "lich_hoc_id": "366FE8DA-037E-48C1-ADE4-44CC2F290B24",
    "hoc_vien_id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "trang_thai": "vang mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "A7310031-9284-4AFD-82B8-E54FD0A42325"
  },
  {
    "id": "8D698B69-4FBE-4914-9C2F-961382320DF6",
    "lich_hoc_id": "5C6AF7EC-00C7-435C-B872-4798A741523F",
    "hoc_vien_id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "trang_thai": "di tre",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "499F10BF-AA05-40E1-A512-A3289A8F854E"
  },
  {
    "id": "F9A5B44C-14BA-4219-9608-987DF082660E",
    "lich_hoc_id": "3EAF2D53-3DDD-4432-867A-EC3E18543E0F",
    "hoc_vien_id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "trang_thai": "vang mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "499F10BF-AA05-40E1-A512-A3289A8F854E"
  },
  {
    "id": "4FAE5707-9354-43D8-A3A8-A3F473893714",
    "lich_hoc_id": "D1C2CA27-27A7-4C1F-9854-ADEC1F06B7FE",
    "hoc_vien_id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "trang_thai": "di tre",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC"
  },
  {
    "id": "1CF3E92B-A757-40A1-BF2C-AD81F66BFED9",
    "lich_hoc_id": "D1C2CA27-27A7-4C1F-9854-ADEC1F06B7FE",
    "hoc_vien_id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC"
  },
  {
    "id": "82755C6D-9E20-44D3-9891-BA04E0F0BC43",
    "lich_hoc_id": "CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC03",
    "hoc_vien_id": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
    "trang_thai": "di tre",
    "thoi_gian_diem_danh": "2026-11-20T17:15:26.6587673",
    "nguoi_diem_danh_id": "1788D9F5-8ED4-4A46-B7E3-EF6FEB0C13F8"
  },
  {
    "id": "9A0B327C-F3B8-4854-82AF-CAFDCAD5ECF6",
    "lich_hoc_id": "FC807487-4D84-48F8-9669-19CBD3C5243D",
    "hoc_vien_id": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "trang_thai": "vang mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "A7310031-9284-4AFD-82B8-E54FD0A42325"
  },
  {
    "id": "4F929EBA-A2F9-46C1-B98E-CB72E1800979",
    "lich_hoc_id": "8676FC7D-E84B-4F10-B7DF-8518B1788F0F",
    "hoc_vien_id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "9EDDEFF0-F76C-4FF8-8523-7902A10573BC"
  },
  {
    "id": "001DF56C-5C5E-419C-886F-CDB03666ABA3",
    "lich_hoc_id": "366FE8DA-037E-48C1-ADE4-44CC2F290B24",
    "hoc_vien_id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "A7310031-9284-4AFD-82B8-E54FD0A42325"
  },
  {
    "id": "FF339453-0E8C-4F95-9E1E-CF6601D03DE4",
    "lich_hoc_id": "FC807487-4D84-48F8-9669-19CBD3C5243D",
    "hoc_vien_id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "A7310031-9284-4AFD-82B8-E54FD0A42325"
  },
  {
    "id": "90E989A5-7A82-4ADE-85C5-DB785C4B0F07",
    "lich_hoc_id": "366FE8DA-037E-48C1-ADE4-44CC2F290B24",
    "hoc_vien_id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "trang_thai": "di tre",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "A7310031-9284-4AFD-82B8-E54FD0A42325"
  },
  {
    "id": "B44A64AE-2E85-4107-9479-DE8D2D5DF91A",
    "lich_hoc_id": "5C6AF7EC-00C7-435C-B872-4798A741523F",
    "hoc_vien_id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "499F10BF-AA05-40E1-A512-A3289A8F854E"
  },
  {
    "id": "57517D8B-ABF1-4FB9-A1F6-ECC37232007B",
    "lich_hoc_id": "3EAF2D53-3DDD-4432-867A-EC3E18543E0F",
    "hoc_vien_id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "499F10BF-AA05-40E1-A512-A3289A8F854E"
  },
  {
    "id": "77DA26EF-6DDF-4861-97A2-ECC38158FF4E",
    "lich_hoc_id": "3EAF2D53-3DDD-4432-867A-EC3E18543E0F",
    "hoc_vien_id": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "trang_thai": "di tre",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "499F10BF-AA05-40E1-A512-A3289A8F854E"
  },
  {
    "id": "7B6EEB1A-2DAB-420B-9BE2-F1F03DA11001",
    "lich_hoc_id": "5C6AF7EC-00C7-435C-B872-4798A741523F",
    "hoc_vien_id": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "499F10BF-AA05-40E1-A512-A3289A8F854E"
  },
  {
    "id": "07D917E4-0FAE-4EA6-B913-F7919FF6A3D5",
    "lich_hoc_id": "C8DF9769-E0E4-447D-AFB8-BAC4CF6658F6",
    "hoc_vien_id": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "A7310031-9284-4AFD-82B8-E54FD0A42325"
  },
  {
    "id": "9D320B84-89C3-40B9-9C0E-F84FEA8A6018",
    "lich_hoc_id": "3EAF2D53-3DDD-4432-867A-EC3E18543E0F",
    "hoc_vien_id": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "trang_thai": "co mat",
    "thoi_gian_diem_danh": "2026-12-12T19:51:46.0332915",
    "nguoi_diem_danh_id": "499F10BF-AA05-40E1-A512-A3289A8F854E"
  }
],
    {
      lich_hoc_id: '90001111-1111-4111-8111-111111111111',
      hoc_vien_id: STUDENT_ID,
      trang_thai: 'co mat',
    },
  ],
  bai_kiem_tra: [
    {
      id: EXAM_1_ID,
      lop_hoc_id: CLASS_1_ID,
      tieu_de: 'Đề thi thử TOEIC Listening & Reading ETS Test 01',
      loai_bai_thi: 'trac nghiem',
      loai_ky_thi: 'TOEIC',
      thoi_gian_phut: 60,
      diem_dat: 65,
      so_lan_lam_toi_da: 10,
      ngay_tao: new Date().toISOString(),
    },
    ...[
  {
    "id": "BBBBBBBB-BBBB-4BBB-8BBB-BBBBBBBBBB01",
    "lop_hoc_id": "44444444-4444-4444-8444-444444444401",
    "tieu_de": "Thi Giữa Kỳ: TOEIC Progress Test (100 câu)",
    "loai_bai_thi": "giua ky",
    "loai_ky_thi": "TOEIC",
    "thoi_gian_phut": 60,
    "diem_dat": 50,
    "so_lan_lam_toi_da": 1,
    "ngay_tao": "2026-11-20T17:15:26.6161124"
  },
  {
    "id": "BBBBBBBB-BBBB-4BBB-8BBB-BBBBBBBBBB02",
    "lop_hoc_id": "44444444-4444-4444-8444-444444444401",
    "tieu_de": "Thi Cuối Kỳ: TOEIC Full Actual Test ETS (200 câu)",
    "loai_bai_thi": "cuoi ky",
    "loai_ky_thi": "TOEIC",
    "thoi_gian_phut": 120,
    "diem_dat": 60,
    "so_lan_lam_toi_da": 1,
    "ngay_tao": "2026-11-20T17:15:26.6161124"
  }
],
  ],
  cau_hoi: [
    { id: '94001111-1111-4111-8111-111111111111', bai_kiem_tra_id: EXAM_1_ID, ky_nang: 'Nghe', noi_dung: '[Part 1 - Picture] A woman is looking at a presentation screen in a conference room. What is she doing?', loai_cau_hoi: 'mot dap an dung', diem: 1 },
    { id: '94002222-2222-4222-8222-222222222222', bai_kiem_tra_id: EXAM_1_ID, ky_nang: 'Nghe', noi_dung: '[Part 2 - Question & Response] Where did you put the quarterly sales report?', loai_cau_hoi: 'mot dap an dung', diem: 1 },
    { id: '94003333-3333-4333-8333-333333333333', bai_kiem_tra_id: EXAM_1_ID, ky_nang: 'Nghe', noi_dung: '[Part 3 - Short Conversation] Why is the marketing meeting postponed until Thursday?', loai_cau_hoi: 'mot dap an dung', diem: 1 },
    { id: '94004444-4444-4444-8444-444444444444', bai_kiem_tra_id: EXAM_1_ID, ky_nang: 'Doc', noi_dung: '[Part 5 - Incomplete Sentences] All employees must submit their travel expense receipts _______ Friday at 5:00 PM.', loai_cau_hoi: 'mot dap an dung', diem: 1 },
    { id: '94005555-5555-4555-8555-555555555555', bai_kiem_tra_id: EXAM_1_ID, ky_nang: 'Doc', noi_dung: '[Part 5 - Incomplete Sentences] The new software update will _______ improve system security and reduce loading times.', loai_cau_hoi: 'mot dap an dung', diem: 1 },
    { id: '94006666-6666-4666-8666-666666666666', bai_kiem_tra_id: EXAM_1_ID, ky_nang: 'Doc', noi_dung: '[Part 6 - Text Completion] Customers who register before May 15 will receive a 20% _______ on all annual memberships.', loai_cau_hoi: 'mot dap an dung', diem: 1 },
  ],
  dap_an: [
    { id: '95001111-1111-4111-8111-111111111111', cau_hoi_id: '94001111-1111-4111-8111-111111111111', noi_dung: 'She is presenting a report to her colleagues.', ket_qua: 'dung' },
    { id: '95001112-1111-4111-8111-111111111111', cau_hoi_id: '94001111-1111-4111-8111-111111111111', noi_dung: 'She is typing on a laptop in a café.', ket_qua: 'sai' },
    { id: '95001113-1111-4111-8111-111111111111', cau_hoi_id: '94001111-1111-4111-8111-111111111111', noi_dung: 'She is boarding a commuter train.', ket_qua: 'sai' },
    { id: '95001114-1111-4111-8111-111111111111', cau_hoi_id: '94001111-1111-4111-8111-111111111111', noi_dung: 'She is shelving books in a library.', ket_qua: 'sai' },
    { id: '95002221-2222-4222-8222-222222222222', cau_hoi_id: '94002222-2222-4222-8222-222222222222', noi_dung: 'Yes, it was a great quarter.', ket_qua: 'sai' },
    { id: '95002222-2222-4222-8222-222222222222', cau_hoi_id: '94002222-2222-4222-8222-222222222222', noi_dung: 'I left it on Ms. Tanaka’s desk.', ket_qua: 'dung' },
    { id: '95002223-2222-4222-8222-222222222222', cau_hoi_id: '94002222-2222-4222-8222-222222222222', noi_dung: 'At 3:00 PM this afternoon.', ket_qua: 'sai' },
    { id: '95002224-2222-4222-8222-222222222222', cau_hoi_id: '94002222-2222-4222-8222-222222222222', noi_dung: 'About twenty pages long.', ket_qua: 'sai' },
    { id: '95003331-3333-4333-8333-333333333333', cau_hoi_id: '94003333-3333-4333-8333-333333333333', noi_dung: 'The projector in Room 204 is broken.', ket_qua: 'sai' },
    { id: '95003332-3333-4333-8333-333333333333', cau_hoi_id: '94003333-3333-4333-8333-333333333333', noi_dung: 'The client requested additional budget data.', ket_qua: 'dung' },
    { id: '95003333-3333-4333-8333-333333333333', cau_hoi_id: '94003333-3333-4333-8333-333333333333', noi_dung: 'Several team members are on vacation.', ket_qua: 'sai' },
    { id: '95003334-3333-4333-8333-333333333333', cau_hoi_id: '94003333-3333-4333-8333-333333333333', noi_dung: 'The office is closed for maintenance.', ket_qua: 'sai' },
    { id: '95004441-4444-4444-8444-444444444444', cau_hoi_id: '94004444-4444-4444-8444-444444444444', noi_dung: 'by', ket_qua: 'dung' },
    { id: '95004442-4444-4444-8444-444444444444', cau_hoi_id: '94004444-4444-4444-8444-444444444444', noi_dung: 'until', ket_qua: 'sai' },
    { id: '95004443-4444-4444-8444-444444444444', cau_hoi_id: '94004444-4444-4444-8444-444444444444', noi_dung: 'among', ket_qua: 'sai' },
    { id: '95004444-4444-4444-8444-444444444444', cau_hoi_id: '94004444-4444-4444-8444-444444444444', noi_dung: 'between', ket_qua: 'sai' },
    { id: '95005551-5555-4555-8555-555555555555', cau_hoi_id: '94005555-5555-4555-8555-555555555555', noi_dung: 'significant', ket_qua: 'sai' },
    { id: '95005552-5555-4555-8555-555555555555', cau_hoi_id: '94005555-5555-4555-8555-555555555555', noi_dung: 'significance', ket_qua: 'sai' },
    { id: '95005553-5555-4555-8555-555555555555', cau_hoi_id: '94005555-5555-4555-8555-555555555555', noi_dung: 'significantly', ket_qua: 'dung' },
    { id: '95005554-5555-4555-8555-555555555555', cau_hoi_id: '94005555-5555-4555-8555-555555555555', noi_dung: 'signify', ket_qua: 'sai' },
    { id: '95006661-6666-4666-8666-666666666666', cau_hoi_id: '94006666-6666-4666-8666-666666666666', noi_dung: 'discount', ket_qua: 'dung' },
    { id: '95006662-6666-4666-8666-666666666666', cau_hoi_id: '94006666-6666-4666-8666-666666666666', noi_dung: 'refund', ket_qua: 'sai' },
    { id: '95006663-6666-4666-8666-666666666666', cau_hoi_id: '94006666-6666-4666-8666-666666666666', noi_dung: 'receipt', ket_qua: 'sai' },
    { id: '95006664-6666-4666-8666-666666666666', cau_hoi_id: '94006666-6666-4666-8666-666666666666', noi_dung: 'deposit', ket_qua: 'sai' },
  ],
  quiz: [
    ...[
  {
    "id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA01",
    "lop_hoc_id": "44444444-4444-4444-8444-444444444401",
    "tieu_de": "Mini Test 01: Ngữ pháp & Từ vựng TOEIC Part 5 (Chuẩn ETS)",
    "thoi_gian_lam_bai": 15
  }
],
    {
      id: QUIZ_1_ID,
      tieu_de: 'Quiz Kiểm Tra Phản Xạ TOEIC Part 1 & Part 5',
      thoi_gian_lam_bai: 15,
    },
  ],
  cau_hoi_quiz: [
    ...[
  {
    "id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA11",
    "quiz_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA01",
    "noi_dung_cau_hoi": "Câu 1: Ms.akawa will _______ the quarterly financial report before presenting it to the board of directors.",
    "thu_tu": 1
  },
  {
    "id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA12",
    "quiz_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA01",
    "noi_dung_cau_hoi": "Câu 2: All employees are required to submit their travel expense claims _______ Friday afternoon.",
    "thu_tu": 2
  },
  {
    "id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA13",
    "quiz_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA01",
    "noi_dung_cau_hoi": "Câu 3: The new marketing campaign was _______ successful that sales increased by 35% in one month.",
    "thu_tu": 3
  },
  {
    "id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA14",
    "quiz_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA01",
    "noi_dung_cau_hoi": "Câu 4: _______ the inclement weather, the outdoor charity concert proceeded as scheduled.",
    "thu_tu": 4
  },
  {
    "id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA15",
    "quiz_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA01",
    "noi_dung_cau_hoi": "Câu 5: Customers who purchase the premium software package will receive complimentary technical _______.",
    "thu_tu": 5
  }
],
    {
      id: '91001111-1111-4111-8111-111111111111',
      quiz_id: QUIZ_1_ID,
      noi_dung_cau_hoi: 'The marketing director _______ the new advertising campaign at tomorrow morning meeting.',
      thu_tu: 1,
    },
    {
      id: '91002222-2222-4222-8222-222222222222',
      quiz_id: QUIZ_1_ID,
      noi_dung_cau_hoi: 'All employees must submit their travel expense reports _______ Friday afternoon.',
      thu_tu: 2,
    },
  ],
  dap_an_quiz: [
    ...[
  {
    "id": "0F397387-83CB-44AF-852A-128207FC348A",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA14",
    "noi_dung_dap_an": "(B) Although",
    "la_dap_an_dung": 0
  },
  {
    "id": "FF93A70C-DCE2-429F-976A-389BC127326D",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA13",
    "noi_dung_dap_an": "(B) such",
    "la_dap_an_dung": 0
  },
  {
    "id": "C992BDC0-806B-4CD1-8F2A-3BA5D4FFB438",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA11",
    "noi_dung_dap_an": "(C) reviewing",
    "la_dap_an_dung": 0
  },
  {
    "id": "F5538D42-E786-4C2A-B910-460EA3C322A8",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA15",
    "noi_dung_dap_an": "(C) assisted",
    "la_dap_an_dung": 0
  },
  {
    "id": "E13EA0EB-A937-46DB-92D6-52503E0E3DF2",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA11",
    "noi_dung_dap_an": "(A) review",
    "la_dap_an_dung": 1
  },
  {
    "id": "84CAEAEE-597E-4718-944A-52E316C64C1D",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA12",
    "noi_dung_dap_an": "(C) during",
    "la_dap_an_dung": 0
  },
  {
    "id": "19A338D7-1CD7-47E9-A55A-608F0F2AB1F5",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA15",
    "noi_dung_dap_an": "(D) assisting",
    "la_dap_an_dung": 0
  },
  {
    "id": "0235515B-8150-422F-AC5E-8536CDB9E04B",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA11",
    "noi_dung_dap_an": "(B) reviewed",
    "la_dap_an_dung": 0
  },
  {
    "id": "6D65F935-3BFC-4FA2-BB8A-9D03020728C4",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA15",
    "noi_dung_dap_an": "(B) assist",
    "la_dap_an_dung": 0
  },
  {
    "id": "5723CD03-8C2B-4220-B97C-A679700C6A56",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA13",
    "noi_dung_dap_an": "(D) too",
    "la_dap_an_dung": 0
  },
  {
    "id": "452C0661-D90C-452C-9E9F-AC49D28EB5A1",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA11",
    "noi_dung_dap_an": "(D) reviewer",
    "la_dap_an_dung": 0
  },
  {
    "id": "6552E2D0-0512-4F0F-ACBD-B0188A137A32",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA15",
    "noi_dung_dap_an": "(A) assistance",
    "la_dap_an_dung": 1
  },
  {
    "id": "EF1EED93-3F2A-4273-863B-B1D77D6ABE4A",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA14",
    "noi_dung_dap_an": "(A) Despite",
    "la_dap_an_dung": 1
  },
  {
    "id": "907FAEC2-41F4-41EC-B3E3-BDCFA70F45B2",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA12",
    "noi_dung_dap_an": "(D) while",
    "la_dap_an_dung": 0
  },
  {
    "id": "8FF73ADA-B840-4351-9151-BF95AB103D27",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA14",
    "noi_dung_dap_an": "(C) Because",
    "la_dap_an_dung": 0
  },
  {
    "id": "0D9B032A-1884-4104-A129-C14C4A24C31E",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA12",
    "noi_dung_dap_an": "(B) until",
    "la_dap_an_dung": 0
  },
  {
    "id": "02D75C12-FCCD-409A-A2AB-C4B4D19DD82B",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA13",
    "noi_dung_dap_an": "(C) very",
    "la_dap_an_dung": 0
  },
  {
    "id": "E5C8A296-B496-45D3-8FBD-C4FD1940E6A5",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA14",
    "noi_dung_dap_an": "(D) Even though",
    "la_dap_an_dung": 0
  },
  {
    "id": "7090E00A-1CB9-4A1C-803A-EF8E4AE76062",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA12",
    "noi_dung_dap_an": "(A) by",
    "la_dap_an_dung": 1
  },
  {
    "id": "25A88CBF-3B3D-4CE0-9A79-F3753F96D847",
    "cau_hoi_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA13",
    "noi_dung_dap_an": "(A) so",
    "la_dap_an_dung": 1
  }
],
    { id: '92001111-1111-4111-8111-111111111111', cau_hoi_id: '91001111-1111-4111-8111-111111111111', noi_dung_dap_an: 'will present', la_dap_an_dung: 1 },
    { id: '92002222-2222-4222-8222-222222222222', cau_hoi_id: '91001111-1111-4111-8111-111111111111', noi_dung_dap_an: 'presented', la_dap_an_dung: 0 },
    { id: '92003333-3333-4333-8333-333333333333', cau_hoi_id: '91002222-2222-4222-8222-222222222222', noi_dung_dap_an: 'by', la_dap_an_dung: 1 },
    { id: '92004444-4444-4444-8444-444444444444', cau_hoi_id: '91002222-2222-4222-8222-222222222222', noi_dung_dap_an: 'until', la_dap_an_dung: 0 },
  ],
  bai_lam: [
    ...[
  {
    "id": "6C335EF2-B375-43E7-B7BC-A78C836A081B",
    "bai_kiem_tra_id": "BBBBBBBB-BBBB-4BBB-8BBB-BBBBBBBBBB01",
    "hoc_vien_id": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
    "diem_so": 78,
    "lan_lam_thu": 1,
    "ngay_nop": "2026-11-20T17:15:26.6161124"
  },
  {
    "id": "D698A203-D0E0-46F6-8D93-C668CD72DB59",
    "bai_kiem_tra_id": "BBBBBBBB-BBBB-4BBB-8BBB-BBBBBBBBBB02",
    "hoc_vien_id": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
    "diem_so": 82,
    "lan_lam_thu": 1,
    "ngay_nop": "2026-11-20T17:15:26.6161124"
  }
],
    {
      id: '93001111-1111-4111-8111-111111111111',
      bai_kiem_tra_id: EXAM_1_ID,
      hoc_vien_id: STUDENT_ID,
      diem_so: 85.0,
      lan_lam_thu: 1,
      ngay_nop: new Date().toISOString(),
    },
  ],
  ket_qua_quiz: [
  {
    "id": "3337ED42-4EBE-47C0-8618-B5652190BA98",
    "quiz_id": "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA01",
    "hoc_vien_id": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
    "diem": 80,
    "lan_lam_thu": 1,
    "ngay_nop": "2026-11-20T17:15:26.5973220"
  }
],
  ma_giam_gia: [
    ...[
  {
    "ma_giam_gia": "55555555-5555-4555-8555-555555555501",
    "ma_code": "TOEIC20",
    "loai_giam": "phan tram",
    "gia_tri_giam": 20,
    "ngay_bat_dau": "2026-11-05T17:15:26.5127399",
    "ngay_ket_thuc": "2027-01-19T17:15:26.5127399",
    "kich_hoat": 1,
    "so_luong_toi_da": 100,
    "so_luot_da_dung": 2
  },
  {
    "ma_giam_gia": "55555555-5555-4555-8555-555555555502",
    "ma_code": "GIAM300K",
    "loai_giam": "tien mat",
    "gia_tri_giam": 300000,
    "ngay_bat_dau": "2026-11-05T17:15:26.5127399",
    "ngay_ket_thuc": "2027-01-19T17:15:26.5127399",
    "kich_hoat": 1,
    "so_luong_toi_da": 50,
    "so_luot_da_dung": 0
  }
],
    {
      ma_giam_gia: COUPON_1_ID,
      ma_code: 'TOEICMASTER2026',
      loai_giam: 'tien mat',
      gia_tri_giam: 300000,
      ngay_bat_dau: new Date('2025-01-01T00:00:00Z').toISOString(),
      ngay_ket_thuc: new Date('2027-12-31T23:59:59Z').toISOString(),
      kich_hoat: 1,
      so_luong_toi_da: 500,
      so_luot_da_dung: 12,
    },
  ],
  don_hang: [
    ...[
  {
    "ma_don_hang": "91A54D9B-759D-4E30-A038-02F7D6ADD1B3",
    "ma_hoc_vien": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "ma_giam_gia": null,
    "tong_tien": 19000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 19000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "F0AEC136-278D-4E2C-8A3F-06E581BF5C27",
    "ma_hoc_vien": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "ma_giam_gia": null,
    "tong_tien": 20000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 20000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "BC9A42BF-0A1F-45CB-BC67-085B845D9D0A",
    "ma_hoc_vien": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "ma_giam_gia": null,
    "tong_tien": 19000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 19000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "375C4838-1479-4630-A8C6-0894CA631ACF",
    "ma_hoc_vien": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "ma_giam_gia": null,
    "tong_tien": 14000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 14000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "5F164ED7-05C0-4F8E-9F02-16EDCEF8C6A4",
    "ma_hoc_vien": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "ma_giam_gia": null,
    "tong_tien": 14000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 14000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "F878B093-ED46-4820-8ED5-237FF7B34B17",
    "ma_hoc_vien": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "ma_giam_gia": null,
    "tong_tien": 10000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 10000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "C795F952-7877-483E-8159-257631B3BC17",
    "ma_hoc_vien": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "ma_giam_gia": null,
    "tong_tien": 10000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 10000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "E1065D2C-B89A-4924-82B2-26DF61591DE9",
    "ma_hoc_vien": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "ma_giam_gia": null,
    "tong_tien": 20000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 20000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "DE59A072-C8E2-4173-ADCE-29439A0768DE",
    "ma_hoc_vien": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "ma_giam_gia": null,
    "tong_tien": 10000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 10000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "64D75691-4A0C-4148-BC90-2D39A6C2C7DF",
    "ma_hoc_vien": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "ma_giam_gia": null,
    "tong_tien": 14000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 14000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "0C3C99A0-9D16-495C-9455-2FE54295B51A",
    "ma_hoc_vien": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "ma_giam_gia": null,
    "tong_tien": 18000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 18000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "3946F161-712F-43CD-B2C1-314149ED0CF6",
    "ma_hoc_vien": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "ma_giam_gia": null,
    "tong_tien": 12000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 12000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "D1B09EFA-BCF0-4358-83FC-316E5493DAD4",
    "ma_hoc_vien": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "ma_giam_gia": null,
    "tong_tien": 16000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 16000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "F892E996-A03C-4BEF-8946-332EAE5F0694",
    "ma_hoc_vien": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "ma_giam_gia": null,
    "tong_tien": 16000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 16000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "BDD07471-90F7-4EF3-81EA-469D1FF08C0E",
    "ma_hoc_vien": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "ma_giam_gia": null,
    "tong_tien": 12000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 12000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "F613C5FB-BB4F-44CD-B05D-49CA96AB0546",
    "ma_hoc_vien": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "ma_giam_gia": null,
    "tong_tien": 20000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 20000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "1875A7C9-66AD-4DA2-8293-4EAB7F195A44",
    "ma_hoc_vien": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "ma_giam_gia": null,
    "tong_tien": 20000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 20000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "69B1EE58-5958-4600-901A-5DAD987BA9B5",
    "ma_hoc_vien": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "ma_giam_gia": null,
    "tong_tien": 18000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 18000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "66666666-6666-4666-8666-666666666601",
    "ma_hoc_vien": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
    "ma_giam_gia": "55555555-5555-4555-8555-555555555501",
    "tong_tien": 1500000,
    "so_tien_giam": 300000,
    "so_tien_phai_tra": 1200000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-11-20T17:15:26.5150082"
  },
  {
    "ma_don_hang": "11EF4844-9584-412D-9A58-79207110BC78",
    "ma_hoc_vien": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "ma_giam_gia": null,
    "tong_tien": 10000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 10000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "81AAD190-95CB-440C-A69F-7AD2A1E00A06",
    "ma_hoc_vien": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "ma_giam_gia": null,
    "tong_tien": 12000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 12000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "4347598D-3F17-4521-AAAF-7CB3BC9B1E8E",
    "ma_hoc_vien": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "ma_giam_gia": null,
    "tong_tien": 16000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 16000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "F9102CF6-39DB-4ADA-92BF-87B5F1A4CFF5",
    "ma_hoc_vien": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "ma_giam_gia": null,
    "tong_tien": 20000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 20000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "0B990524-73FD-4D24-B00C-961D31493C29",
    "ma_hoc_vien": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "ma_giam_gia": null,
    "tong_tien": 16000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 16000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "2CF29714-E3F6-48B8-BD60-9ED0CFE20F5B",
    "ma_hoc_vien": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "ma_giam_gia": null,
    "tong_tien": 18000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 18000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "5D263CFE-63D4-44BB-8B9F-A4E13D778889",
    "ma_hoc_vien": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "ma_giam_gia": null,
    "tong_tien": 14000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 14000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "19B647B8-4CC9-465D-B66C-BD528E0FE407",
    "ma_hoc_vien": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "ma_giam_gia": null,
    "tong_tien": 19000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 19000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "E3FB54BE-0884-44CE-B521-C30112FA1327",
    "ma_hoc_vien": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "ma_giam_gia": null,
    "tong_tien": 14000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 14000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "3701F56E-3FA1-4DB8-BAC6-C5B45BA3314A",
    "ma_hoc_vien": "B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04",
    "ma_giam_gia": null,
    "tong_tien": 10000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 10000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "FC3F042D-C5A4-4780-AEEE-CCA67754BFAD",
    "ma_hoc_vien": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "ma_giam_gia": null,
    "tong_tien": 16000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 16000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "7E3E37B7-4E50-482B-9C39-D8F07EDEC986",
    "ma_hoc_vien": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "ma_giam_gia": null,
    "tong_tien": 18000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 18000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "74FEB3EE-4FCB-406E-9C81-DAB5998F52A4",
    "ma_hoc_vien": "1FCB9141-2560-45B0-9C64-C4D67CB0D240",
    "ma_giam_gia": null,
    "tong_tien": 12000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 12000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "EE61D1A5-5069-4F03-98CA-DCDDC19D962B",
    "ma_hoc_vien": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "ma_giam_gia": null,
    "tong_tien": 12000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 12000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "BE203107-05D0-47DE-8747-E09CC0C1AAAF",
    "ma_hoc_vien": "159D3DFC-1652-47C0-9FC0-8F0FD36B82BD",
    "ma_giam_gia": null,
    "tong_tien": 19000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 19000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "F98B7467-388F-42E0-8335-F7D09EC316CE",
    "ma_hoc_vien": "FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8",
    "ma_giam_gia": null,
    "tong_tien": 19000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 19000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  },
  {
    "ma_don_hang": "ACD41D45-1D07-41AD-B0D2-FAA7B1D14731",
    "ma_hoc_vien": "2E767CC7-2973-4664-8D60-A180E2F6C9C1",
    "ma_giam_gia": null,
    "tong_tien": 18000,
    "so_tien_giam": 0,
    "so_tien_phai_tra": 18000,
    "trang_thai": "da thanh toan",
    "ngay_tao": "2026-12-12T19:27:04.2218012"
  }
],
    {
      ma_don_hang: ORDER_1_ID,
      ma_hoc_vien: STUDENT_ID,
      ma_giam_gia: COUPON_1_ID,
      tong_tien: 2490000,
      so_tien_giam: 300000,
      so_tien_phai_tra: 2190000,
      trang_thai: 'da thanh toan',
      ngay_tao: new Date('2026-03-15T08:00:00Z').toISOString(),
    },
  ],
  yeu_cau_hoan_tien: [],
  chi_tiet_don_hang: [
    ...[
  {
    "ma_chi_tiet": "7F187C6C-84FD-4488-8430-03A27E2FC0B2",
    "ma_don_hang": "19B647B8-4CC9-465D-B66C-BD528E0FE407",
    "ma_khoa_hoc": "F8BC4D24-318F-44EB-9646-D03D397471C1",
    "don_gia": 19000
  },
  {
    "ma_chi_tiet": "218757A6-866F-4D8B-8513-0BBC05A3EB7F",
    "ma_don_hang": "74FEB3EE-4FCB-406E-9C81-DAB5998F52A4",
    "ma_khoa_hoc": "383AFA60-8DCF-4F34-9A88-A926F8CA6EDA",
    "don_gia": 12000
  },
  {
    "ma_chi_tiet": "B7389ACB-3996-4670-A226-1957EC90F322",
    "ma_don_hang": "D1B09EFA-BCF0-4358-83FC-316E5493DAD4",
    "ma_khoa_hoc": "41A3A8EE-FF30-4136-8C94-84B592691069",
    "don_gia": 16000
  },
  {
    "ma_chi_tiet": "A0344907-4362-4B2C-8189-1B6694CC899F",
    "ma_don_hang": "69B1EE58-5958-4600-901A-5DAD987BA9B5",
    "ma_khoa_hoc": "CA1CC288-BF58-4B5F-937A-584BC9A21CBB",
    "don_gia": 18000
  },
  {
    "ma_chi_tiet": "280C8EEB-3855-44CC-BFB6-2A2F59124C77",
    "ma_don_hang": "F878B093-ED46-4820-8ED5-237FF7B34B17",
    "ma_khoa_hoc": "B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4",
    "don_gia": 10000
  },
  {
    "ma_chi_tiet": "2BFFA6D7-2552-4191-AE83-3555452D649F",
    "ma_don_hang": "3946F161-712F-43CD-B2C1-314149ED0CF6",
    "ma_khoa_hoc": "383AFA60-8DCF-4F34-9A88-A926F8CA6EDA",
    "don_gia": 12000
  },
  {
    "ma_chi_tiet": "27EAD5A3-706A-43FE-827F-3741E0D935F7",
    "ma_don_hang": "2CF29714-E3F6-48B8-BD60-9ED0CFE20F5B",
    "ma_khoa_hoc": "CA1CC288-BF58-4B5F-937A-584BC9A21CBB",
    "don_gia": 18000
  },
  {
    "ma_chi_tiet": "FD71652D-D8B7-479E-9F2C-3EC3CC17DFC4",
    "ma_don_hang": "F0AEC136-278D-4E2C-8A3F-06E581BF5C27",
    "ma_khoa_hoc": "4ADE7933-81CA-42A7-BE7D-09269B3C7A10",
    "don_gia": 20000
  },
  {
    "ma_chi_tiet": "FDFB67AC-8023-4729-9A50-44881BB4D118",
    "ma_don_hang": "F98B7467-388F-42E0-8335-F7D09EC316CE",
    "ma_khoa_hoc": "F8BC4D24-318F-44EB-9646-D03D397471C1",
    "don_gia": 19000
  },
  {
    "ma_chi_tiet": "82AE0975-8D4C-43D0-8599-45E3AC163B77",
    "ma_don_hang": "91A54D9B-759D-4E30-A038-02F7D6ADD1B3",
    "ma_khoa_hoc": "F8BC4D24-318F-44EB-9646-D03D397471C1",
    "don_gia": 19000
  },
  {
    "ma_chi_tiet": "1289D04D-BB0F-4336-8208-4891E58CAA6E",
    "ma_don_hang": "0C3C99A0-9D16-495C-9455-2FE54295B51A",
    "ma_khoa_hoc": "CA1CC288-BF58-4B5F-937A-584BC9A21CBB",
    "don_gia": 18000
  },
  {
    "ma_chi_tiet": "C32FBA2F-12B1-414B-9D68-4C612F9EBB69",
    "ma_don_hang": "1875A7C9-66AD-4DA2-8293-4EAB7F195A44",
    "ma_khoa_hoc": "4ADE7933-81CA-42A7-BE7D-09269B3C7A10",
    "don_gia": 20000
  },
  {
    "ma_chi_tiet": "5E5309AA-8FEB-4A81-8780-5FA1628E25F0",
    "ma_don_hang": "DE59A072-C8E2-4173-ADCE-29439A0768DE",
    "ma_khoa_hoc": "B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4",
    "don_gia": 10000
  },
  {
    "ma_chi_tiet": "E19202D6-A05F-461A-9A6E-616C7D2820D7",
    "ma_don_hang": "5F164ED7-05C0-4F8E-9F02-16EDCEF8C6A4",
    "ma_khoa_hoc": "2B5CC664-344F-4EC9-A4A9-A8AEA1901563",
    "don_gia": 14000
  },
  {
    "ma_chi_tiet": "4C39E3D0-1D6C-41FC-B803-7833B6D33B18",
    "ma_don_hang": "BC9A42BF-0A1F-45CB-BC67-085B845D9D0A",
    "ma_khoa_hoc": "F8BC4D24-318F-44EB-9646-D03D397471C1",
    "don_gia": 19000
  },
  {
    "ma_chi_tiet": "BF052D87-AE94-4814-BD28-7E02E41319C7",
    "ma_don_hang": "64D75691-4A0C-4148-BC90-2D39A6C2C7DF",
    "ma_khoa_hoc": "2B5CC664-344F-4EC9-A4A9-A8AEA1901563",
    "don_gia": 14000
  },
  {
    "ma_chi_tiet": "1B8C1996-3AD4-4C3A-A4D7-8B17EF201637",
    "ma_don_hang": "C795F952-7877-483E-8159-257631B3BC17",
    "ma_khoa_hoc": "B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4",
    "don_gia": 10000
  },
  {
    "ma_chi_tiet": "F8EB467A-C617-443E-942D-8F2EB3ABA1E7",
    "ma_don_hang": "7E3E37B7-4E50-482B-9C39-D8F07EDEC986",
    "ma_khoa_hoc": "CA1CC288-BF58-4B5F-937A-584BC9A21CBB",
    "don_gia": 18000
  },
  {
    "ma_chi_tiet": "5A5EFADA-F408-467B-80F3-8F726B1AE04E",
    "ma_don_hang": "E1065D2C-B89A-4924-82B2-26DF61591DE9",
    "ma_khoa_hoc": "4ADE7933-81CA-42A7-BE7D-09269B3C7A10",
    "don_gia": 20000
  },
  {
    "ma_chi_tiet": "488468D9-14B7-476B-9B03-99B36B8E05A0",
    "ma_don_hang": "BE203107-05D0-47DE-8747-E09CC0C1AAAF",
    "ma_khoa_hoc": "F8BC4D24-318F-44EB-9646-D03D397471C1",
    "don_gia": 19000
  },
  {
    "ma_chi_tiet": "DDAD3C5A-2857-4F96-8199-9FA044C8241A",
    "ma_don_hang": "375C4838-1479-4630-A8C6-0894CA631ACF",
    "ma_khoa_hoc": "2B5CC664-344F-4EC9-A4A9-A8AEA1901563",
    "don_gia": 14000
  },
  {
    "ma_chi_tiet": "52D63ACF-1D19-4DAF-A017-AA0BEC4991F2",
    "ma_don_hang": "EE61D1A5-5069-4F03-98CA-DCDDC19D962B",
    "ma_khoa_hoc": "383AFA60-8DCF-4F34-9A88-A926F8CA6EDA",
    "don_gia": 12000
  },
  {
    "ma_chi_tiet": "86117F02-B5F8-4922-A269-B62A4019570E",
    "ma_don_hang": "F9102CF6-39DB-4ADA-92BF-87B5F1A4CFF5",
    "ma_khoa_hoc": "4ADE7933-81CA-42A7-BE7D-09269B3C7A10",
    "don_gia": 20000
  },
  {
    "ma_chi_tiet": "760CF1EF-4C57-4F6D-8A24-BE3FFD21FD59",
    "ma_don_hang": "4347598D-3F17-4521-AAAF-7CB3BC9B1E8E",
    "ma_khoa_hoc": "41A3A8EE-FF30-4136-8C94-84B592691069",
    "don_gia": 16000
  },
  {
    "ma_chi_tiet": "2A3DED5B-B803-480D-92C3-C88D2579489E",
    "ma_don_hang": "ACD41D45-1D07-41AD-B0D2-FAA7B1D14731",
    "ma_khoa_hoc": "CA1CC288-BF58-4B5F-937A-584BC9A21CBB",
    "don_gia": 18000
  },
  {
    "ma_chi_tiet": "63DAC479-57AD-4896-8C2D-CB40B6B5AE75",
    "ma_don_hang": "F613C5FB-BB4F-44CD-B05D-49CA96AB0546",
    "ma_khoa_hoc": "4ADE7933-81CA-42A7-BE7D-09269B3C7A10",
    "don_gia": 20000
  },
  {
    "ma_chi_tiet": "9CA851CC-AC1B-43F4-8908-D5F65844BCE3",
    "ma_don_hang": "11EF4844-9584-412D-9A58-79207110BC78",
    "ma_khoa_hoc": "B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4",
    "don_gia": 10000
  },
  {
    "ma_chi_tiet": "C3ED100B-FC3E-41D1-9CC3-E3B4B9FEAF4A",
    "ma_don_hang": "F892E996-A03C-4BEF-8946-332EAE5F0694",
    "ma_khoa_hoc": "41A3A8EE-FF30-4136-8C94-84B592691069",
    "don_gia": 16000
  },
  {
    "ma_chi_tiet": "FCAD33F3-9EB9-4C49-8AF7-E3B987962562",
    "ma_don_hang": "66666666-6666-4666-8666-666666666601",
    "ma_khoa_hoc": "11111111-1111-4111-8111-111111111101",
    "don_gia": 1500000
  },
  {
    "ma_chi_tiet": "FA9DDB1F-9D86-40BD-9AB0-E71484DB9FF7",
    "ma_don_hang": "BDD07471-90F7-4EF3-81EA-469D1FF08C0E",
    "ma_khoa_hoc": "383AFA60-8DCF-4F34-9A88-A926F8CA6EDA",
    "don_gia": 12000
  },
  {
    "ma_chi_tiet": "45FAD81F-B11B-422D-A48F-EAF405C37A8A",
    "ma_don_hang": "FC3F042D-C5A4-4780-AEEE-CCA67754BFAD",
    "ma_khoa_hoc": "41A3A8EE-FF30-4136-8C94-84B592691069",
    "don_gia": 16000
  },
  {
    "ma_chi_tiet": "EE1094E9-9DBA-4F34-8FA8-ED6290F5F02E",
    "ma_don_hang": "0B990524-73FD-4D24-B00C-961D31493C29",
    "ma_khoa_hoc": "41A3A8EE-FF30-4136-8C94-84B592691069",
    "don_gia": 16000
  },
  {
    "ma_chi_tiet": "B2176C44-81C7-4D66-A1D5-F6A115029800",
    "ma_don_hang": "81AAD190-95CB-440C-A69F-7AD2A1E00A06",
    "ma_khoa_hoc": "383AFA60-8DCF-4F34-9A88-A926F8CA6EDA",
    "don_gia": 12000
  },
  {
    "ma_chi_tiet": "8937D146-891C-47DE-8BEA-F81C2D700B80",
    "ma_don_hang": "E3FB54BE-0884-44CE-B521-C30112FA1327",
    "ma_khoa_hoc": "2B5CC664-344F-4EC9-A4A9-A8AEA1901563",
    "don_gia": 14000
  },
  {
    "ma_chi_tiet": "C0366164-CE82-46F4-B448-FB4D9AA0BE35",
    "ma_don_hang": "3701F56E-3FA1-4DB8-BAC6-C5B45BA3314A",
    "ma_khoa_hoc": "B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4",
    "don_gia": 10000
  },
  {
    "ma_chi_tiet": "29266B2B-CD5A-491E-8523-FEF5C6DF0CB0",
    "ma_don_hang": "5D263CFE-63D4-44BB-8B9F-A4E13D778889",
    "ma_khoa_hoc": "2B5CC664-344F-4EC9-A4A9-A8AEA1901563",
    "don_gia": 14000
  }
],
    {
      ma_chi_tiet: '78001111-1111-4111-8111-111111111111',
      ma_don_hang: ORDER_1_ID,
      ma_khoa_hoc: COURSE_1_ID,
      don_gia: 2490000,
    },
  ],
  hoa_don: [
    ...[
  {
    "ma_hoa_don": "1688BAF6-9791-49B3-9DB0-9D4B43C0D695",
    "so_hoa_don": "INV-2026-0001",
    "ma_don_hang": "66666666-6666-4666-8666-666666666601",
    "ngay_xuat": "2026-11-20T17:15:26.5445009"
  }
],
    {
      ma_hoa_don: '79001111-1111-4111-8111-111111111111',
      so_hoa_don: 'INV-SQL-1001',
      ma_don_hang: ORDER_1_ID,
      ngay_xuat: new Date('2026-03-15T08:00:00Z').toISOString(),
    },
  ],
  cong_thanh_toan: [
    ...[
  {
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "ten_cong": "VNPay",
    "phi_giao_dich": 0,
    "kich_hoat": 1,
    "ngay_tao": "2026-11-20T17:15:26.5150082"
  }
],
    {
      ma_cong: '7a002222-2222-4222-8222-222222222222',
      ten_cong: 'Chuyển khoản ngân hàng',
      phi_giao_dich: 0,
      kich_hoat: 1,
      ngay_tao: new Date('2026-01-02T00:00:00Z').toISOString(),
    },
  ],
  thanh_toan: [
    ...[
  {
    "ma_thanh_toan": "84EE549E-A2ED-4B9C-9505-0280D9F81013",
    "ma_don_hang": "19B647B8-4CC9-465D-B66C-BD528E0FE407",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 19000,
    "ma_giao_dich_cong": "SAMPLE-19B647B84CC9465DB66CBD528E0FE407",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "10E643F0-2D8B-4FF0-9515-05F3F372A012",
    "ma_don_hang": "11EF4844-9584-412D-9A58-79207110BC78",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 10000,
    "ma_giao_dich_cong": "SAMPLE-11EF48449584412D9A5879207110BC78",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "962B6CC8-5A83-4CCB-8081-0915CD4DDF9C",
    "ma_don_hang": "66666666-6666-4666-8666-666666666601",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 1200000,
    "ma_giao_dich_cong": "TXN-DEMO-001",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-11-20T17:15:26.5436066",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-11-20T17:15:26.5436066"
  },
  {
    "ma_thanh_toan": "CDB228B7-2295-4051-99AA-150A0790B485",
    "ma_don_hang": "3701F56E-3FA1-4DB8-BAC6-C5B45BA3314A",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 10000,
    "ma_giao_dich_cong": "SAMPLE-3701F56E3FA14DB8BAC6C5B45BA3314A",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "58E5E5E8-3E29-44C1-B12F-2312A5FAFD08",
    "ma_don_hang": "1875A7C9-66AD-4DA2-8293-4EAB7F195A44",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 20000,
    "ma_giao_dich_cong": "SAMPLE-1875A7C966AD4DA282934EAB7F195A44",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "C698614D-9D94-4F28-9185-353DE9D4722A",
    "ma_don_hang": "74FEB3EE-4FCB-406E-9C81-DAB5998F52A4",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 12000,
    "ma_giao_dich_cong": "SAMPLE-74FEB3EE4FCB406E9C81DAB5998F52A4",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "B1471B14-95D8-4464-AE44-3A8156A3BEFF",
    "ma_don_hang": "BC9A42BF-0A1F-45CB-BC67-085B845D9D0A",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 19000,
    "ma_giao_dich_cong": "SAMPLE-BC9A42BF0A1F45CBBC67085B845D9D0A",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "2BB5A63A-80FE-4244-BE20-3FC2AAAE0D44",
    "ma_don_hang": "0C3C99A0-9D16-495C-9455-2FE54295B51A",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 18000,
    "ma_giao_dich_cong": "SAMPLE-0C3C99A09D16495C94552FE54295B51A",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "93A9D241-7664-4706-9DA5-420FF0C82F5E",
    "ma_don_hang": "F9102CF6-39DB-4ADA-92BF-87B5F1A4CFF5",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 20000,
    "ma_giao_dich_cong": "SAMPLE-F9102CF639DB4ADA92BF87B5F1A4CFF5",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "AC6B0A33-EB98-4B38-B774-424011EC3079",
    "ma_don_hang": "DE59A072-C8E2-4173-ADCE-29439A0768DE",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 10000,
    "ma_giao_dich_cong": "SAMPLE-DE59A072C8E24173ADCE29439A0768DE",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "1ED4F3B4-C473-461D-9A9E-444BBF74C1A2",
    "ma_don_hang": "2CF29714-E3F6-48B8-BD60-9ED0CFE20F5B",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 18000,
    "ma_giao_dich_cong": "SAMPLE-2CF29714E3F648B8BD609ED0CFE20F5B",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "EF4DB9D3-DAB8-4ECF-B994-473F488E1851",
    "ma_don_hang": "F613C5FB-BB4F-44CD-B05D-49CA96AB0546",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 20000,
    "ma_giao_dich_cong": "SAMPLE-F613C5FBBB4F44CDB05D49CA96AB0546",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "F1036F74-9D5E-4661-A770-4F99DCF95A96",
    "ma_don_hang": "BE203107-05D0-47DE-8747-E09CC0C1AAAF",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 19000,
    "ma_giao_dich_cong": "SAMPLE-BE20310705D047DE8747E09CC0C1AAAF",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "1CBFCA3B-C9D2-476F-8D33-5BB0E22AF235",
    "ma_don_hang": "5D263CFE-63D4-44BB-8B9F-A4E13D778889",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 14000,
    "ma_giao_dich_cong": "SAMPLE-5D263CFE63D444BB8B9FA4E13D778889",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "33DDF71F-52BA-476A-8D4C-5F75892618C2",
    "ma_don_hang": "F892E996-A03C-4BEF-8946-332EAE5F0694",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 16000,
    "ma_giao_dich_cong": "SAMPLE-F892E996A03C4BEF8946332EAE5F0694",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "3773436F-C365-4162-BAAC-60B91AE7F20B",
    "ma_don_hang": "91A54D9B-759D-4E30-A038-02F7D6ADD1B3",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 19000,
    "ma_giao_dich_cong": "SAMPLE-91A54D9B759D4E30A03802F7D6ADD1B3",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "7DF7F74F-B906-4747-8FD7-625E01A8D663",
    "ma_don_hang": "64D75691-4A0C-4148-BC90-2D39A6C2C7DF",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 14000,
    "ma_giao_dich_cong": "SAMPLE-64D756914A0C4148BC902D39A6C2C7DF",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "3D90CEBA-070F-41EE-9B95-62B86B865B13",
    "ma_don_hang": "7E3E37B7-4E50-482B-9C39-D8F07EDEC986",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 18000,
    "ma_giao_dich_cong": "SAMPLE-7E3E37B74E50482B9C39D8F07EDEC986",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "735FD08A-1E1E-4700-B060-64CD0576CD77",
    "ma_don_hang": "E3FB54BE-0884-44CE-B521-C30112FA1327",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 14000,
    "ma_giao_dich_cong": "SAMPLE-E3FB54BE088444CEB521C30112FA1327",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "05633783-1DEB-43C2-83F2-685A267A0224",
    "ma_don_hang": "3946F161-712F-43CD-B2C1-314149ED0CF6",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 12000,
    "ma_giao_dich_cong": "SAMPLE-3946F161712F43CDB2C1314149ED0CF6",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "0174FDE8-6CD1-43E3-93C6-697B08CFD25C",
    "ma_don_hang": "FC3F042D-C5A4-4780-AEEE-CCA67754BFAD",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 16000,
    "ma_giao_dich_cong": "SAMPLE-FC3F042DC5A44780AEEECCA67754BFAD",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "5CFE2C7C-90DA-4F04-B85D-6C1C1E91020A",
    "ma_don_hang": "81AAD190-95CB-440C-A69F-7AD2A1E00A06",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 12000,
    "ma_giao_dich_cong": "SAMPLE-81AAD19095CB440CA69F7AD2A1E00A06",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "90C1CBBD-FD6C-49D0-BBDE-7E31C653C08C",
    "ma_don_hang": "EE61D1A5-5069-4F03-98CA-DCDDC19D962B",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 12000,
    "ma_giao_dich_cong": "SAMPLE-EE61D1A550694F0398CADCDDC19D962B",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "25D16DD3-4F5E-4745-9777-873059CDF23E",
    "ma_don_hang": "0B990524-73FD-4D24-B00C-961D31493C29",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 16000,
    "ma_giao_dich_cong": "SAMPLE-0B99052473FD4D24B00C961D31493C29",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "FE468057-9A07-4EBE-B332-9BD908A1FC2D",
    "ma_don_hang": "C795F952-7877-483E-8159-257631B3BC17",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 10000,
    "ma_giao_dich_cong": "SAMPLE-C795F9527877483E8159257631B3BC17",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "9B48C1E0-0F15-4EB6-B1D6-B2625F326EBA",
    "ma_don_hang": "ACD41D45-1D07-41AD-B0D2-FAA7B1D14731",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 18000,
    "ma_giao_dich_cong": "SAMPLE-ACD41D451D0741ADB0D2FAA7B1D14731",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "7DBFC045-9FA4-47F4-BDAF-D00A26E8771B",
    "ma_don_hang": "D1B09EFA-BCF0-4358-83FC-316E5493DAD4",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 16000,
    "ma_giao_dich_cong": "SAMPLE-D1B09EFABCF0435883FC316E5493DAD4",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "099BD655-F029-48CE-89FD-D1B423DE2817",
    "ma_don_hang": "E1065D2C-B89A-4924-82B2-26DF61591DE9",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 20000,
    "ma_giao_dich_cong": "SAMPLE-E1065D2CB89A492482B226DF61591DE9",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "F44438B8-E138-4145-B825-D54084DFE654",
    "ma_don_hang": "F98B7467-388F-42E0-8335-F7D09EC316CE",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 19000,
    "ma_giao_dich_cong": "SAMPLE-F98B7467388F42E08335F7D09EC316CE",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "1C521C56-63B2-49CC-8E1B-DD4BEA653EF7",
    "ma_don_hang": "5F164ED7-05C0-4F8E-9F02-16EDCEF8C6A4",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 14000,
    "ma_giao_dich_cong": "SAMPLE-5F164ED705C04F8E9F0216EDCEF8C6A4",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "0FDB8CDC-3FCA-46DC-A46C-E9F2C81C62EF",
    "ma_don_hang": "4347598D-3F17-4521-AAAF-7CB3BC9B1E8E",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 16000,
    "ma_giao_dich_cong": "SAMPLE-4347598D3F174521AAAF7CB3BC9B1E8E",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "67DCA0CC-7280-42B3-86B3-EB5F0F30EEAA",
    "ma_don_hang": "375C4838-1479-4630-A8C6-0894CA631ACF",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 14000,
    "ma_giao_dich_cong": "SAMPLE-375C483814794630A8C60894CA631ACF",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "EA78A9E6-BD29-4B2C-97DF-EE6757708A5A",
    "ma_don_hang": "BDD07471-90F7-4EF3-81EA-469D1FF08C0E",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 12000,
    "ma_giao_dich_cong": "SAMPLE-BDD0747190F74EF381EA469D1FF08C0E",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "EFB0012D-5846-46C4-908A-EF20FCB04687",
    "ma_don_hang": "69B1EE58-5958-4600-901A-5DAD987BA9B5",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 18000,
    "ma_giao_dich_cong": "SAMPLE-69B1EE5859584600901A5DAD987BA9B5",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "004A7DF1-F2D5-484D-B3A5-F669F0A9BB65",
    "ma_don_hang": "F0AEC136-278D-4E2C-8A3F-06E581BF5C27",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 20000,
    "ma_giao_dich_cong": "SAMPLE-F0AEC136278D4E2C8A3F06E581BF5C27",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  },
  {
    "ma_thanh_toan": "A82F6551-BE2A-4722-AC4B-FECE8456E56F",
    "ma_don_hang": "F878B093-ED46-4820-8ED5-237FF7B34B17",
    "ma_cong": "3851D084-E960-4858-9299-CE38D79DC964",
    "so_tien": 10000,
    "ma_giao_dich_cong": "SAMPLE-F878B093ED4648208ED5237FF7B34B17",
    "trang_thai": "thanh cong",
    "thoi_gian_tao": "2026-12-12T19:27:04.2538108",
    "ma_admin_xac_nhan": null,
    "thoi_gian_xac_nhan": "2026-12-12T19:27:04.2538108"
  }
],
    {
      ma_thanh_toan: '7b001111-1111-4111-8111-111111111111',
      ma_don_hang: ORDER_1_ID,
      ma_cong: '3851D084-E960-4858-9299-CE38D79DC964',
      so_tien: 2190000,
      ma_giao_dich_cong: 'VNPAY-20260315-001',
      trang_thai: 'thanh cong',
      thoi_gian_tao: new Date('2026-03-15T08:00:00Z').toISOString(),
      ma_admin_xac_nhan: ADMIN_ID,
      thoi_gian_xac_nhan: new Date('2026-03-15T08:01:00Z').toISOString(),
    },
  ],
  thong_bao: [
    ...[
  {
    "id": "E69CED0E-389F-471D-B529-7D676C36B228",
    "nguoi_dung_id": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
    "tieu_de": "Giảng viên đã chấm điểm Bài tập 1 của bạn",
    "noi_dung": "Bạn đạt 85/100 điểm cho Bài tập 1: Phân tích & Chép chính tả 30 câu Listening Part 2.",
    "da_doc": 1,
    "ngay_tao": "2026-11-20T17:15:26.6782169"
  },
  {
    "id": "15118556-1289-4BCA-AFBA-995A3523DDD6",
    "nguoi_dung_id": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
    "tieu_de": "Nhắc nhở hạn nộp Bài tập 2: Giải chi tiết 40 câu Part 5",
    "noi_dung": "Bài tập 2 của lớp TOEIC-650-K26A sắp đến hạn nộp. Bạn nhớ hoàn thành đúng hạn nhé!",
    "da_doc": 0,
    "ngay_tao": "2026-11-20T17:15:26.6782169"
  },
  {
    "id": "E32245D7-A3EA-45FD-8C45-DB0102D2E73D",
    "nguoi_dung_id": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
    "tieu_de": "Chào mừng bạn đến với khóa học TOEIC Intensive 650+!",
    "noi_dung": "Tài khoản của bạn đã được kích hoạt đầy đủ học liệu, bài tập và đề luyện thi ETS 2026.",
    "da_doc": 0,
    "ngay_tao": "2026-11-20T17:15:26.6782169"
  }
],
    {
      id: '94001111-1111-4111-8111-111111111111',
      nguoi_dung_id: STUDENT_ID,
      tieu_de: 'Chào mừng bạn đến với TOEIC Intensive 650+!',
      noi_dung: 'Lộ trình học TOEIC của bạn đã sẵn sàng.',
      da_doc: 0,
      ngay_tao: new Date().toISOString(),
    },
  ],
  yeu_cau_ho_tro: [
  {
    "id": "DDDDDDDD-DDDD-4DDD-8DDD-DDDDDDDDDD01",
    "nguoi_dung_id": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
    "tieu_de": "Hỗ trợ tải file Audio Listening Part 2",
    "danh_muc": "ky thuat",
    "trang_thai": "dang xu ly",
    "do_uu_tien": "trung binh",
    "ngay_tao": "2026-11-20T17:15:26.6833700",
    "ngay_cap_nhat": "2026-11-20T17:15:26.6833700"
  }
],
  phan_hoi_ho_tro: [
  {
    "id": "73F62B4A-B7FE-4D8E-A7ED-0D89FEAE7B60",
    "yeu_cau_id": "DDDDDDDD-DDDD-4DDD-8DDD-DDDDDDDDDD01",
    "nguoi_gui_id": "4D1288B0-3AAA-43AF-B63E-32A0CD82AE39",
    "noi_dung": "Em muốn xin thêm link tải dự phòng file Audio MP3 của bài tập tuần 2 ạ.",
    "ngay_tao": "2026-11-20T17:15:26.6873921",
    "ngay_gui": "2026-11-20T17:15:26.6873921"
  },
  {
    "id": "E2130AAC-3932-414B-8C93-9D95B159BC85",
    "yeu_cau_id": "DDDDDDDD-DDDD-4DDD-8DDD-DDDDDDDDDD01",
    "nguoi_gui_id": "9C505DC1-F67A-406B-96CC-3CD357F1B051",
    "noi_dung": "Chào bạn, Ban quản trị đã cập nhật thêm link Google Drive tốc độ cao trong mục Tài liệu khóa học nhé!",
    "ngay_tao": "2026-11-20T17:15:26.6873921",
    "ngay_gui": "2026-11-20T17:15:26.6873921"
  }
],
  chung_chi: [
    {
      id: '95001111-1111-4111-8111-111111111111',
      ma_dang_ky: ENROLL_1_ID,
      so_chung_chi: 'CERT-TOEIC-2026-001',
      ngay_cap: new Date('2026-10-15T08:00:00Z').toISOString(),
      trang_thai: 'hop le',
    },
  ],
  danh_gia_khoa_hoc: [],
  bai_tap: [],
  bai_tap_nop: [],
  ghi_chu_bai_hoc: [],
};

export function executeInMemoryQuery(sqlText, params = {}) {
  const q = String(sqlText || '').trim();
  const qLower = q.toLowerCase();

  const respond = (rows = [], rowsAffected = rows.length) => ({
    rows,
    tables: [rows],
    rowsAffected,
  });

  // 2. nguoi_dung queries
  if (qLower.includes('from dbo.nguoi_dung') || qLower.includes('into dbo.nguoi_dung') || qLower.includes('update dbo.nguoi_dung')) {
    // INSERT new user
    if (qLower.includes('insert into dbo.nguoi_dung')) {
      const newUser = {
        id: params.id || crypto.randomUUID(),
        ho_ten: params.hoTen || params.ho_ten || 'Học viên',
        email: String(params.email || '').toLowerCase().trim(),
        mat_khau_hash: params.passwordHash || params.mat_khau_hash || DEFAULT_BCRYPT_HASH,
        so_dien_thoai: params.soDienThoai ?? params.so_dien_thoai ?? null,
        anh_dai_dien: params.avatarUrl ?? params.anhDaiDien ?? params.anh_dai_dien ?? null,
        vai_tro: params.vaiTro || params.vai_tro || 'hoc vien',
        trang_thai: params.trangThai || params.trang_thai || 'dang hoat dong',
        lan_dang_nhap_cuoi: new Date().toISOString(),
        ngay_tao: new Date().toISOString(),
        ngay_cap_nhat: new Date().toISOString(),
      };
      store.nguoi_dung.push(newUser);
      return respond([newUser], 1);
    }

    // UPDATE user
    if (qLower.includes('update dbo.nguoi_dung')) {
      const targetId = params.id || params.userId;
      const user = store.nguoi_dung.find((u) => sameId(u.id, targetId));
      if (!user) return respond([], 0);

      if (qLower.includes('mat_khau_hash = @passwordhash')) {
        user.mat_khau_hash = params.passwordHash;
      }
      if (qLower.includes('lan_dang_nhap_cuoi = sysdatetime()')) {
        user.lan_dang_nhap_cuoi = new Date().toISOString();
      }
      if (params.avatarUrl !== undefined) {
        user.anh_dai_dien = params.avatarUrl;
      }
      if (params.hoTen) {
        user.ho_ten = params.hoTen;
      }
      if (params.email) {
        user.email = String(params.email).toLowerCase().trim();
      }
      if (params.clearPhone === 1) {
        user.so_dien_thoai = null;
      } else if (params.soDienThoai !== undefined && params.soDienThoai !== null) {
        user.so_dien_thoai = params.soDienThoai;
      }
      if (params.anhDaiDien !== undefined) {
        user.anh_dai_dien = params.anhDaiDien;
      }
      if (params.trangThai) {
        user.trang_thai = params.trangThai;
      }
      user.ngay_cap_nhat = new Date().toISOString();
      return respond([user], 1);
    }

    // SELECT duplicate email check for updateProfile (email = @email AND id <> @userId)
    if (qLower.includes('where email = @email') && qLower.includes('id <> @userid')) {
      const email = String(params.email || '').toLowerCase().trim();
      const found = store.nguoi_dung.filter(
        (u) => u.email.toLowerCase() === email && !sameId(u.id, params.userId) && u.trang_thai !== 'da xoa'
      );
      return respond(found);
    }

    // SELECT user by email
    if (qLower.includes('where email = @email')) {
      const email = String(params.email || '').toLowerCase().trim();
      const found = store.nguoi_dung.filter(
        (u) => u.email.toLowerCase() === email && u.trang_thai !== 'da xoa'
      );
      return respond(found.slice(0, 1));
    }

    // SELECT user by id
    if (qLower.includes('where id = @id') || qLower.includes('where id = @userid')) {
      const targetId = params.id || params.userId;
      const found = store.nguoi_dung.filter(
        (u) => sameId(u.id, targetId) && u.trang_thai !== 'da xoa'
      );
      return respond(found.slice(0, 1));
    }

    // SELECT all users (admin)
    return respond([...store.nguoi_dung]);
  }

  // 3. khoa_hoc queries
  if (qLower.includes('from dbo.khoa_hoc')) {
    if (qLower.includes('where id = @courseid')) {
      const found = store.khoa_hoc.filter(
        (c) => sameId(c.id, params.courseId) &&
          (!qLower.includes("trang_thai = n'da xuat ban'") || c.trang_thai === 'da xuat ban')
      );
      return respond(found.slice(0, 1));
    }
    const published = store.khoa_hoc
      .filter((c) => {
        if (qLower.includes("n'da xuat ban'")) {
          if (c.trang_thai !== 'da xuat ban') return false;
          if (c.hien_thi === 0 || c.hien_thi === false) return false;
          if (c.trang_thai_duyet && c.trang_thai_duyet !== 'da duyet') return false;
        }
        return true;
      })
      .map((kh) => {
        const dm = store.danh_muc_khoa_hoc.find((d) => sameId(d.id, kh.danh_muc_id));
        const nd = store.nguoi_dung.find((u) => sameId(u.id, kh.nguoi_tao_id));
        const so_hoc_vien = store.dang_ky_khoa_hoc.filter(
          (dk) => sameId(dk.ma_khoa_hoc, kh.id) && ['dang hoc', 'hoan thanh'].includes(dk.trang_thai)
        ).length;
        const chIds = store.chuong_khoa_hoc.filter((ck) => sameId(ck.ma_khoa_hoc, kh.id)).map((ck) => ck.ma_chuong);
        const so_bai_hoc = store.noi_dung_khoa_hoc.filter(
          (ndk) => chIds.some((cid) => sameId(cid, ndk.ma_chuong)) && (!ndk.trang_thai_duyet || ndk.trang_thai_duyet === 'da duyet')
        ).length;
        const reviews = store.danh_gia_khoa_hoc.filter((r) => sameId(r.ma_khoa_hoc, kh.id));
        const so_danh_gia = reviews.length;
        const diem_danh_gia =
          so_danh_gia > 0 ? reviews.reduce((sum, r) => sum + Number(r.so_sao || 0), 0) / so_danh_gia : 0;
        return {
          ...kh,
          ten_danh_muc: dm?.ten_danh_muc || 'TOEIC',
          ten_giang_vien: nd?.ho_ten || 'Giang Vien Demo',
          avatar_giang_vien: nd?.anh_dai_dien || null,
          so_hoc_vien,
          so_bai_hoc,
          so_danh_gia,
          diem_danh_gia,
        };
      });
    return respond(published);
  }

  // 3b. Auto-complete enrollment when all lessons in course are completed
  if (qLower.includes("update dk set trang_thai = n'hoan thanh'")) {
    const enrollment = store.dang_ky_khoa_hoc.find((dk) => sameId(dk.ma_dang_ky, params.maDangKy));
    if (!enrollment) return respond([], 0);
    const chapterIds = store.chuong_khoa_hoc
      .filter((chapter) => sameId(chapter.ma_khoa_hoc, enrollment.ma_khoa_hoc))
      .map((chapter) => chapter.ma_chuong);
    const lessons = store.noi_dung_khoa_hoc.filter((lesson) =>
      chapterIds.some((chapterId) => sameId(chapterId, lesson.ma_chuong))
    );
    if (lessons.length > 0 && lessons.every((lesson) => store.tien_do_hoc.some((progress) =>
      sameId(progress.ma_dang_ky, enrollment.ma_dang_ky) &&
      sameId(progress.ma_noi_dung, lesson.ma_noi_dung) &&
      Number(progress.da_hoan_thanh) === 1
    ))) {
      enrollment.trang_thai = 'hoan thanh';
    }
    return respond([], 1);
  }

  // 4. chuong_khoa_hoc + noi_dung_khoa_hoc
  if (qLower.includes('from dbo.chuong_khoa_hoc')) {
    if (qLower.includes('left join dbo.noi_dung_khoa_hoc')) {
      const joined = [];
      for (const ck of store.chuong_khoa_hoc) {
        const lessons = store.noi_dung_khoa_hoc.filter(
          (n) => sameId(n.ma_chuong, ck.ma_chuong) && (!n.trang_thai_duyet || n.trang_thai_duyet === 'da duyet')
        );
        if (lessons.length === 0) {
          joined.push({
            ma_chuong: ck.ma_chuong,
            ma_khoa_hoc: ck.ma_khoa_hoc,
            ten_chuong: ck.ten_chuong,
            thu_tu_chuong: ck.thu_tu,
            ma_noi_dung: null,
              da_hoan_thanh: 0,
          });
        } else {
          for (const ndk of lessons) {
            joined.push({
              ma_chuong: ck.ma_chuong,
              ma_khoa_hoc: ck.ma_khoa_hoc,
              ten_chuong: ck.ten_chuong,
              thu_tu_chuong: ck.thu_tu,
              ma_noi_dung: ndk.ma_noi_dung,
              tieu_de_bai: ndk.tieu_de,
              loai_noi_dung: ndk.loai_noi_dung,
              noi_dung_bai: ndk.noi_dung || '',
              thoi_luong_phut: ndk.thoi_luong_phut,
              thu_tu_bai: ndk.thu_tu,
              duong_dan_video: ndk.duong_dan_video,
              tai_lieu_dinh_kem: ndk.tai_lieu_dinh_kem,
              da_hoan_thanh: store.dang_ky_khoa_hoc.some((dk) =>
                sameId(dk.ma_hoc_vien, params.userId) &&
                sameId(dk.ma_khoa_hoc, ck.ma_khoa_hoc) &&
                ['dang hoc', 'hoan thanh'].includes(dk.trang_thai) &&
                store.tien_do_hoc.some((progress) =>
                  sameId(progress.ma_dang_ky, dk.ma_dang_ky) &&
                  sameId(progress.ma_noi_dung, ndk.ma_noi_dung) &&
                  Number(progress.da_hoan_thanh) === 1
                )
              ) ? 1 : 0,
            });
          }
        }
      }
      return respond(joined);
    }

    const chapters = store.chuong_khoa_hoc.map((ck) => ({
      ...ck,
      so_bai: store.noi_dung_khoa_hoc.filter((n) => sameId(n.ma_chuong, ck.ma_chuong)).length,
    }));
    return respond(chapters);
  }

  // 5.0a FIND_PENDING_ORDER_FOR_COURSE
  if (qLower.includes('/* find_pending_order_for_course */')) {
    const matches = store.don_hang
      .filter(
        (dh) =>
          sameId(dh.ma_hoc_vien, params.userId) &&
          ['cho thanh toan', 'pending'].includes(String(dh.trang_thai || '').toLowerCase()) &&
          store.chi_tiet_don_hang.some(
            (ct) => sameId(ct.ma_don_hang, dh.ma_don_hang) && sameId(ct.ma_khoa_hoc, params.courseId)
          )
      )
      .sort((a, b) => new Date(b.ngay_tao) - new Date(a.ngay_tao))
      .map((dh) => {
        const ct = store.chi_tiet_don_hang.find((c) => sameId(c.ma_don_hang, dh.ma_don_hang));
        const kh = store.khoa_hoc.find((k) => sameId(k.id, ct?.ma_khoa_hoc));
        const mg = dh.ma_giam_gia
          ? store.ma_giam_gia.find((m) => sameId(m.ma_giam_gia, dh.ma_giam_gia))
          : null;
        return {
          ...dh,
          ten_khoa_hoc: kh?.ten_khoa_hoc || null,
          ma_code: mg?.ma_code || null,
        };
      });
    return respond(matches.slice(0, 1));
  }

  // 5.0a2 CANCEL_PENDING_ORDER
  if (qLower.includes('/* cancel_pending_order */')) {
    const order = store.don_hang.find(
      (d) => sameId(d.ma_don_hang, params.orderId) && sameId(d.ma_hoc_vien, params.userId)
    );
    if (!order) {
      throw new Error('Không tìm thấy đơn hàng');
    }
    if (!['cho thanh toan', 'pending'].includes(String(order.trang_thai || '').toLowerCase())) {
      throw new Error('Chỉ có thể hủy đơn hàng đang ở trạng thái chờ thanh toán');
    }
    order.trang_thai = 'da huy';
    order.ngay_cap_nhat = new Date().toISOString();
    for (const t of store.thanh_toan) {
      if (sameId(t.ma_don_hang, order.ma_don_hang) && t.trang_thai === 'cho xu ly') {
        t.trang_thai = 'huy';
      }
    }
    return respond([{ orderId: order.ma_don_hang, status: 'cancelled' }], 1);
  }

  // 5.0b ORDER_PAYMENT_STATUS
  if (qLower.includes('/* order_payment_status */')) {
    const dh = store.don_hang.find(
      (d) => sameId(d.ma_don_hang, params.orderId) && sameId(d.ma_hoc_vien, params.userId)
    );
    if (!dh) return respond([]);
    const ct = store.chi_tiet_don_hang.find((c) => sameId(c.ma_don_hang, dh.ma_don_hang));
    const kh = store.khoa_hoc.find((k) => sameId(k.id, ct?.ma_khoa_hoc));
    const tt = store.thanh_toan.find((t) => sameId(t.ma_don_hang, dh.ma_don_hang));
    const dk = store.dang_ky_khoa_hoc.find(
      (d) =>
        sameId(d.ma_hoc_vien, dh.ma_hoc_vien) &&
        sameId(d.ma_khoa_hoc, ct?.ma_khoa_hoc) &&
        ['dang hoc', 'hoan thanh'].includes(String(d.trang_thai || '').toLowerCase())
    );
    return respond([
      {
        ...dh,
        ma_khoa_hoc: ct?.ma_khoa_hoc || null,
        ten_khoa_hoc: kh?.ten_khoa_hoc || null,
        ma_giao_dich_cong: tt?.ma_giao_dich_cong || null,
        thoi_gian_xac_nhan: tt?.thoi_gian_xac_nhan || null,
        trang_thai_dang_ky: dk?.trang_thai || null,
      },
    ]);
  }

  // 5.0c WEBHOOK_CONFIRM_ORDER
  if (qLower.includes('/* webhook_confirm_order */')) {
    const hexPrefix = String(params.hexPrefix || '').toLowerCase();
    const gatewayTransId = String(params.gatewayTransId || '');
    const receivedAmount = Number(params.receivedAmount || 0);
    const matches = store.don_hang
      .filter((d) => String(d.ma_don_hang || '').replace(/-/g, '').toLowerCase().startsWith(hexPrefix))
      .sort((a, b) => new Date(b.ngay_tao) - new Date(a.ngay_tao));
    const order = matches[0];
    if (!order) {
      return respond([{ resultStatus: 'not_found', orderId: null, expectedAmount: null }]);
    }
    const expectedAmount = Number(order.so_tien_phai_tra || 0);
    const orderStatus = String(order.trang_thai || '').toLowerCase();
    const alreadyPaidTx = store.thanh_toan.some(
      (t) =>
        sameId(t.ma_don_hang, order.ma_don_hang) &&
        t.ma_giao_dich_cong === gatewayTransId &&
        t.trang_thai === 'thanh cong'
    );
    if (alreadyPaidTx || ['da thanh toan', 'paid'].includes(orderStatus)) {
      return respond([{ resultStatus: 'already_paid', orderId: order.ma_don_hang, expectedAmount }]);
    }
    const usedByOtherOrder = store.thanh_toan.some(
      (t) =>
        !sameId(t.ma_don_hang, order.ma_don_hang) &&
        t.ma_giao_dich_cong === gatewayTransId &&
        t.trang_thai === 'thanh cong'
    );
    if (usedByOtherOrder) {
      return respond([{ resultStatus: 'duplicate_transaction_id', orderId: order.ma_don_hang, expectedAmount }]);
    }
    if (!['cho thanh toan', 'pending'].includes(orderStatus)) {
      return respond([{ resultStatus: 'invalid_status', orderId: order.ma_don_hang, expectedAmount }]);
    }
    const testTransferAmount = Number(params.testTransferAmount || 0);
    const requiredAmount =
      testTransferAmount > 0 && expectedAmount > testTransferAmount
        ? testTransferAmount
        : expectedAmount;
    if (receivedAmount < requiredAmount) {
      return respond([{ resultStatus: 'insufficient_amount', orderId: order.ma_don_hang, expectedAmount: requiredAmount }]);
    }

    if (order.ma_giam_gia) {
      const coupon = store.ma_giam_gia.find((c) => sameId(c.ma_giam_gia, order.ma_giam_gia));
      if (
        coupon &&
        coupon.so_luong_toi_da != null &&
        Number(coupon.so_luot_da_dung || 0) >= Number(coupon.so_luong_toi_da)
      ) {
        throw new Error('Ma giam gia da het luot su dung.');
      }
    }

    let payment = store.thanh_toan.find((t) => sameId(t.ma_don_hang, order.ma_don_hang));
    if (payment) {
      payment.trang_thai = 'thanh cong';
      payment.ma_giao_dich_cong = gatewayTransId;
      payment.thoi_gian_xac_nhan = new Date().toISOString();
    } else {
      const gw = store.cong_thanh_toan.find((g) => Number(g.kich_hoat) === 1);
      if (gw) {
        store.thanh_toan.unshift({
          ma_thanh_toan: crypto.randomUUID(),
          ma_don_hang: order.ma_don_hang,
          ma_cong: gw.ma_cong,
          so_tien: expectedAmount,
          ma_giao_dich_cong: gatewayTransId,
          trang_thai: 'thanh cong',
          thoi_gian_tao: new Date().toISOString(),
          ma_admin_xac_nhan: null,
          thoi_gian_xac_nhan: new Date().toISOString(),
        });
      }
    }

    order.trang_thai = 'da thanh toan';
    order.ngay_cap_nhat = new Date().toISOString();
    if (order.ma_giam_gia) {
      const coupon = store.ma_giam_gia.find((c) => sameId(c.ma_giam_gia, order.ma_giam_gia));
      if (coupon) {
        coupon.so_luot_da_dung = Number(coupon.so_luot_da_dung || 0) + 1;
      }
    }

    const items = store.chi_tiet_don_hang.filter((c) => sameId(c.ma_don_hang, order.ma_don_hang));
    for (const item of items) {
      const kh = store.khoa_hoc.find((k) => sameId(k.id, item.ma_khoa_hoc));
      const accessDays = kh?.so_ngay_truy_cap != null ? Number(kh.so_ngay_truy_cap) : null;
      const expiryIso = accessDays ? new Date(Date.now() + accessDays * 86400000).toISOString() : null;
      const existing = store.dang_ky_khoa_hoc.find(
        (dk) => sameId(dk.ma_hoc_vien, order.ma_hoc_vien) && sameId(dk.ma_khoa_hoc, item.ma_khoa_hoc)
      );
      if (existing) {
        const isExpired = existing.ngay_het_han && new Date(existing.ngay_het_han).getTime() < Date.now();
        if (!['dang hoc', 'hoan thanh'].includes(existing.trang_thai) || isExpired) {
          existing.trang_thai = 'dang hoc';
          existing.ma_don_hang = order.ma_don_hang;
          existing.ngay_bat_dau = new Date().toISOString();
          existing.ngay_het_han = expiryIso;
        }
      } else {
        store.dang_ky_khoa_hoc.unshift({
          ma_dang_ky: crypto.randomUUID(),
          ma_hoc_vien: order.ma_hoc_vien,
          ma_khoa_hoc: item.ma_khoa_hoc,
          ma_don_hang: order.ma_don_hang,
          ngay_bat_dau: new Date().toISOString(),
          ngay_het_han: expiryIso,
          trang_thai: 'dang hoc',
        });
      }

      const openClass = store.lop_hoc.find((lh) => {
        if (!sameId(lh.khoa_hoc_id, item.ma_khoa_hoc)) return false;
        if (!['sap dien ra', 'dang dien ra'].includes(lh.trang_thai)) return false;
        const alreadyIn = store.ghi_danh.some((g) => sameId(g.lop_hoc_id, lh.id) && sameId(g.hoc_vien_id, order.ma_hoc_vien));
        if (alreadyIn) return false;
        const activeCount = store.ghi_danh.filter((g) => sameId(g.lop_hoc_id, lh.id) && g.trang_thai === 'dang hoc').length;
        return lh.si_so_toi_da == null || activeCount < Number(lh.si_so_toi_da);
      });
      if (openClass) {
        store.ghi_danh.push({
          lop_hoc_id: openClass.id,
          hoc_vien_id: order.ma_hoc_vien,
          trang_thai: 'dang hoc',
        });
      }
    }

    return respond([{ resultStatus: 'confirmed', orderId: order.ma_don_hang, expectedAmount }], 1);
  }

  // 5a. manualConfirmPayment (transaction: thanh_toan -> thanh cong, don_hang -> da thanh toan, dang_ky_khoa_hoc -> dang hoc)
  if (qLower.includes('merge dbo.dang_ky_khoa_hoc')) {
    const payment = store.thanh_toan.find((t) => sameId(t.ma_thanh_toan, params.id));
    const order = payment && store.don_hang.find((d) => sameId(d.ma_don_hang, payment.ma_don_hang));
    if (
      !payment ||
      !order ||
      payment.trang_thai !== 'cho xu ly' ||
      !['cho thanh toan', 'pending'].includes(String(order.trang_thai || '').toLowerCase())
    ) {
      throw new Error('Giao dịch không còn ở trạng thái chờ xác nhận.');
    }
    payment.trang_thai = 'thanh cong';
    payment.ma_admin_xac_nhan = params.admin;
    payment.thoi_gian_xac_nhan = new Date().toISOString();
    order.trang_thai = 'da thanh toan';
    order.ngay_cap_nhat = new Date().toISOString();
    if (order.ma_giam_gia) {
      const coupon = store.ma_giam_gia.find((c) => sameId(c.ma_giam_gia, order.ma_giam_gia));
      if (coupon) {
        if (
          coupon.so_luong_toi_da != null &&
          Number(coupon.so_luot_da_dung || 0) >= Number(coupon.so_luong_toi_da)
        ) {
          throw new Error('Ma giam gia da het luot su dung.');
        }
        coupon.so_luot_da_dung = Number(coupon.so_luot_da_dung || 0) + 1;
      }
    }

    const items = store.chi_tiet_don_hang.filter((c) => sameId(c.ma_don_hang, order.ma_don_hang));
    for (const item of items) {
      const existing = store.dang_ky_khoa_hoc.find(
        (dk) => sameId(dk.ma_hoc_vien, order.ma_hoc_vien) && sameId(dk.ma_khoa_hoc, item.ma_khoa_hoc)
      );
      if (existing) {
        if (existing.trang_thai !== 'dang hoc') {
          existing.trang_thai = 'dang hoc';
          existing.ma_don_hang = order.ma_don_hang;
          existing.ngay_bat_dau = new Date().toISOString();
        }
      } else {
        store.dang_ky_khoa_hoc.unshift({
          ma_dang_ky: crypto.randomUUID(),
          ma_hoc_vien: order.ma_hoc_vien,
          ma_khoa_hoc: item.ma_khoa_hoc,
          ma_don_hang: order.ma_don_hang,
          ngay_bat_dau: new Date().toISOString(),
          trang_thai: 'dang hoc',
        });
      }
    }
    return respond([{ orderId: order.ma_don_hang }], 1);
  }

  // 5b. createInvoice
  if (qLower.includes('insert into dbo.hoa_don')) {
    const order = store.don_hang.find((d) => sameId(d.ma_don_hang, params.id));
    if (!order || order.trang_thai !== 'da thanh toan') {
      throw new Error('ORDER_NOT_PAID');
    }
    let inv = store.hoa_don.find((h) => sameId(h.ma_don_hang, params.id));
    if (!inv) {
      inv = {
        ma_hoa_don: crypto.randomUUID(),
        so_hoa_don: params.inv,
        ma_don_hang: order.ma_don_hang,
        ngay_xuat: new Date().toISOString(),
        ma_admin_xuat: params.admin,
      };
      store.hoa_don.unshift(inv);
    }
    return respond([{ so_hoa_don: inv.so_hoa_don }], 1);
  }

  // 5. checkout (multi-statement transaction containing dang_ky_khoa_hoc, don_hang, ma_giam_gia)
  if (qLower.includes('insert into dbo.don_hang')) {
    const alreadyEnrolled = store.dang_ky_khoa_hoc.some((dk) =>
      sameId(dk.ma_hoc_vien, params.userId) && sameId(dk.ma_khoa_hoc, params.courseId) &&
      ['dang hoc', 'hoan thanh'].includes(String(dk.trang_thai || '').toLowerCase())
    );
    if (alreadyEnrolled) throw new Error('Bạn đã đăng ký khóa học này');
    const pendingOrder = store.don_hang.some((dh) =>
      sameId(dh.ma_hoc_vien, params.userId) &&
      ['cho thanh toan', 'pending'].includes(String(dh.trang_thai || '').toLowerCase()) &&
      store.chi_tiet_don_hang.some((ctdh) =>
        sameId(ctdh.ma_don_hang, dh.ma_don_hang) && sameId(ctdh.ma_khoa_hoc, params.courseId)
      )
    );
    if (pendingOrder) throw new Error('Bạn đang có đơn chờ thanh toán cho khóa học này');
    if (params.maGiamGiaId) {
      const now = Date.now();
      const coupon = store.ma_giam_gia.find((item) =>
        sameId(item.ma_giam_gia, params.maGiamGiaId) && Number(item.kich_hoat) === 1 &&
        (!item.ngay_bat_dau || new Date(item.ngay_bat_dau).getTime() <= now) &&
        (!item.ngay_ket_thuc || new Date(item.ngay_ket_thuc).getTime() >= now) &&
        (item.so_luong_toi_da == null || Number(item.so_luot_da_dung || 0) < Number(item.so_luong_toi_da)) &&
        (!item.ma_khoa_hoc || sameId(item.ma_khoa_hoc, params.courseId))
      );
      if (!coupon) throw new Error('Mã giảm giá đã hết lượt sử dụng hoặc không còn hiệu lực');
    }
    const orderId = params.orderId || crypto.randomUUID();
    const newOrder = {
      ma_don_hang: orderId,
      ma_hoc_vien: params.userId,
      ma_giam_gia: params.maGiamGiaId || null,
      tong_tien: Number(params.tongTien || 0),
      so_tien_giam: Number(params.soTienGiam || 0),
      so_tien_phai_tra: Number(params.soTienPhaiTra || 0),
      trang_thai: 'cho thanh toan',
      ngay_tao: new Date().toISOString(),
    };
    store.don_hang.unshift(newOrder);
    store.chi_tiet_don_hang.push({
      ma_chi_tiet: crypto.randomUUID(),
      ma_don_hang: orderId,
      ma_khoa_hoc: params.courseId,
      don_gia: Number(params.tongTien || 0),
    });
    const methodUpper = String(params.paymentMethod || 'VNPAY').toUpperCase();
    const gateway =
      store.cong_thanh_toan.find(
        (g) =>
          Number(g.kich_hoat) === 1 &&
          ((methodUpper === 'VNPAY' && g.ten_cong.toUpperCase().includes('VNPAY')) ||
            (methodUpper === 'BANK' &&
              ['chuyển khoản', 'ngân hàng', 'ngan hang', 'bank', 'sepay', 'vietqr'].some((kw) =>
                g.ten_cong.toLowerCase().includes(kw)
              )))
      ) || store.cong_thanh_toan.find((g) => Number(g.kich_hoat) === 1);
    if (gateway) {
      store.thanh_toan.unshift({
        ma_thanh_toan: crypto.randomUUID(),
        ma_don_hang: orderId,
        ma_cong: gateway.ma_cong,
        so_tien: Number(params.soTienPhaiTra || 0),
        ma_giao_dich_cong: null,
        trang_thai: 'cho xu ly',
        thoi_gian_tao: new Date().toISOString(),
        ma_admin_xac_nhan: null,
        thoi_gian_xac_nhan: null,
      });
    }
    return respond([{ orderId }], 1);
  }

  // 5b. lich_hoc & lop_hoc (đặt trước dang_ky_khoa_hoc / ghi_danh để tránh subquery EXISTS khớp nhầm)
  if (qLower.includes('from dbo.lich_hoc')) {
    const userId = params.userId;
    const rows = store.lich_hoc.filter((lich) => {
      if (!userId) return true;
      const lh = store.lop_hoc.find((l) => sameId(l.id, lich.lop_hoc_id));
      if (!lh || lh.trang_thai === 'da huy') return false;
      const hasGhiDanh = store.ghi_danh.some((gd) =>
        sameId(gd.lop_hoc_id, lich.lop_hoc_id) &&
        sameId(gd.hoc_vien_id, userId) &&
        gd.trang_thai === 'dang hoc'
      );
      if (hasGhiDanh) return true;
      return store.dang_ky_khoa_hoc.some((dk) =>
        sameId(dk.ma_hoc_vien, userId) &&
        sameId(dk.ma_khoa_hoc, lh.khoa_hoc_id) &&
        (dk.trang_thai === 'hoan thanh' ||
          (dk.trang_thai === 'dang hoc' && (!dk.ngay_het_han || new Date(dk.ngay_het_han).getTime() >= Date.now())))
      );
    }).map((lich) => {
      const lh = store.lop_hoc.find((l) => sameId(l.id, lich.lop_hoc_id));
      const dd = store.diem_danh.find(
        (d) => sameId(d.lich_hoc_id, lich.id) && (!userId || sameId(d.hoc_vien_id, userId))
      );
      return {
        ...lich,
        ten_lop: lh?.ten_lop || null,
        trang_thai_diem_danh: dd?.trang_thai || null,
      };
    });
    return respond(rows);
  }

  if (qLower.includes('from dbo.lop_hoc')) {
    const userId = params.userId;
    if (!userId) {
      return respond([...store.lop_hoc]);
    }
    const rows = store.lop_hoc
      .filter((lh) => {
        if (lh.trang_thai === 'da huy') return false;
        const hasGhiDanh = store.ghi_danh.some(
          (gd) => sameId(gd.lop_hoc_id, lh.id) && sameId(gd.hoc_vien_id, userId) && gd.trang_thai === 'dang hoc'
        );
        if (hasGhiDanh) return true;
        return store.dang_ky_khoa_hoc.some(
          (dk) =>
            sameId(dk.ma_hoc_vien, userId) &&
            sameId(dk.ma_khoa_hoc, lh.khoa_hoc_id) &&
            (dk.trang_thai === 'hoan thanh' ||
              (dk.trang_thai === 'dang hoc' && (!dk.ngay_het_han || new Date(dk.ngay_het_han).getTime() >= Date.now())))
        );
      })
      .map((lh) => {
        const kh = store.khoa_hoc.find((c) => sameId(c.id, lh.khoa_hoc_id));
        const gv = store.nguoi_dung.find((u) => sameId(u.id, lh.giao_vien_id));
        const gd = store.ghi_danh.find((g) => sameId(g.lop_hoc_id, lh.id) && sameId(g.hoc_vien_id, userId));
        return {
          ...lh,
          lop_hoc_id: lh.id,
          ten_khoa_hoc: kh?.ten_khoa_hoc || null,
          ten_giao_vien: gv?.ho_ten || null,
          diem_muc_tieu: gd?.diem_muc_tieu ?? null,
        };
      });
    return respond(rows);
  }

  if (qLower.includes('from dbo.dang_ky_khoa_hoc')) {
    const userId = params.userId;
    const list = store.dang_ky_khoa_hoc
      .filter((dk) => !userId || sameId(dk.ma_hoc_vien, userId))
      .filter((dk) => !params.courseId || sameId(dk.ma_khoa_hoc, params.courseId))
      .filter((dk) => (!qLower.includes("trang_thai = n'hoan thanh'") || qLower.includes("n'dang hoc'") || dk.trang_thai === 'hoan thanh'))
      .filter((dk) => {
        if (qLower.includes('trang_thai in') || qLower.includes('ngay_het_han >= sysdatetime()')) {
          return dk.trang_thai === 'hoan thanh' ||
            (dk.trang_thai === 'dang hoc' && (!dk.ngay_het_han || new Date(dk.ngay_het_han).getTime() >= Date.now()));
        }
        return true;
      })
      .map((dk) => {
        const kh = store.khoa_hoc.find((c) => sameId(c.id, dk.ma_khoa_hoc));
        const gv = store.nguoi_dung.find((u) => sameId(u.id, kh?.nguoi_tao_id));
        const chIds = store.chuong_khoa_hoc.filter((ck) => sameId(ck.ma_khoa_hoc, dk.ma_khoa_hoc)).map((c) => c.ma_chuong);
        const tong_bai = store.noi_dung_khoa_hoc.filter((n) => chIds.some((id) => sameId(id, n.ma_chuong))).length;
        const bai_hoan_thanh = new Set(store.tien_do_hoc
          .filter((t) => sameId(t.ma_dang_ky, dk.ma_dang_ky) && Number(t.da_hoan_thanh) === 1 &&
            store.noi_dung_khoa_hoc.some((lesson) => sameId(lesson.ma_noi_dung, t.ma_noi_dung) &&
              chIds.some((chapterId) => sameId(chapterId, lesson.ma_chuong))))
          .map((t) => String(t.ma_noi_dung).toLowerCase())).size;
        return {
          ...dk,
          trang_thai_dang_ky: dk.trang_thai,
          ten_khoa_hoc: kh?.ten_khoa_hoc || null,
          mo_ta: kh?.mo_ta || null,
          gia: kh?.gia ?? null,
          anh_dai_dien: kh?.anh_dai_dien || null,
          diem_muc_tieu: kh?.diem_muc_tieu ?? null,
          ten_giang_vien: gv?.ho_ten || null,
          tong_bai,
          bai_hoan_thanh,
        };
      });
    return respond(list);
  }

  // 6. tien_do_hoc
  if (qLower.includes('dbo.tien_do_hoc')) {
    const { maDangKy, lessonId } = params;
    const targetCompleted = qLower.includes('da_hoan_thanh = 0') ? 0 : 1;
    if (maDangKy && lessonId) {
      const existing = store.tien_do_hoc.find(
        (t) => sameId(t.ma_dang_ky, maDangKy) && sameId(t.ma_noi_dung, lessonId)
      );
      if (existing) {
        existing.da_hoan_thanh = targetCompleted;
        existing.ngay_cap_nhat = new Date().toISOString();
      } else if (targetCompleted === 1) {
        store.tien_do_hoc.push({
          ma_dang_ky: maDangKy,
          ma_noi_dung: lessonId,
          da_hoan_thanh: 1,
          thoi_gian_xem: 25,
          ngay_cap_nhat: new Date().toISOString(),
        });
      }
      if (targetCompleted === 0) {
        const dk = store.dang_ky_khoa_hoc.find((d) => sameId(d.ma_dang_ky, maDangKy));
        if (dk && dk.trang_thai === 'hoan thanh') dk.trang_thai = 'dang hoc';
      }
    }
    return respond([], 1);
  }

  // 7. ghi_danh + lop_hoc
  if (qLower.includes('from dbo.ghi_danh')) {
    const userId = params.userId;
    const rows = store.ghi_danh
      .filter((gd) => !userId || sameId(gd.hoc_vien_id, userId))
      .map((gd) => {
        const lh = store.lop_hoc.find((l) => sameId(l.id, gd.lop_hoc_id));
        const gv = store.nguoi_dung.find((u) => sameId(u.id, lh?.giao_vien_id));
        return {
          lop_hoc_id: lh?.id,
          ten_lop: lh?.ten_lop || null,
          si_so_toi_da: lh?.si_so_toi_da ?? null,
          trang_thai: lh?.trang_thai || null,
          ngay_bat_dau: lh?.ngay_bat_dau,
          ngay_ket_thuc: lh?.ngay_ket_thuc,
          ten_giao_vien: gv?.ho_ten || null,
          diem_muc_tieu: gd.diem_muc_tieu ?? null,
        };
      });
    return respond(rows);
  }

  // 9. ma_giam_gia
  if (qLower.includes('from dbo.ma_giam_gia')) {
    const code = String(params.code || '').trim().toUpperCase();
    const now = Date.now();
    const found = store.ma_giam_gia.filter(
      (c) => c.ma_code.toUpperCase() === code && Number(c.kich_hoat) === 1 &&
        (!c.ngay_bat_dau || new Date(c.ngay_bat_dau).getTime() <= now) &&
        (!c.ngay_ket_thuc || new Date(c.ngay_ket_thuc).getTime() >= now) &&
        (c.so_luong_toi_da == null || Number(c.so_luot_da_dung) < Number(c.so_luong_toi_da))
    );
    return respond(found.slice(0, 1));
  }

  // 10. checkout / don_hang
  if (qLower.includes('insert into dbo.yeu_cau_hoan_tien') || (qLower.includes('dbo.yeu_cau_hoan_tien') && !qLower.includes('from dbo.don_hang'))) {
    if (qLower.includes('insert into dbo.yeu_cau_hoan_tien')) {
      const order = store.don_hang.find((row) =>
        sameId(row.ma_don_hang, params.orderId) &&
        sameId(row.ma_hoc_vien, params.userId) &&
        ['paid', 'da thanh toan'].includes(row.trang_thai)
      );
      const payment = order && store.thanh_toan.find(
        (t) => sameId(t.ma_don_hang, order.ma_don_hang) && t.trang_thai === 'thanh cong'
      );
      if (!order || !payment) {
        throw new Error('Chỉ đơn đã thanh toán của bạn mới đủ điều kiện yêu cầu hoàn tiền');
      }
      if (
        store.yeu_cau_hoan_tien.some(
          (r) =>
            sameId(r.ma_thanh_toan, payment.ma_thanh_toan) &&
            ['cho xu ly', 'da chap nhan', 'da hoan tien'].includes(String(r.trang_thai || '').toLowerCase())
        )
      ) {
        throw new Error('Đơn hàng này đang có hoặc đã được xử lý hoàn tiền');
      }
      const request = {
        ma_yeu_cau: crypto.randomUUID(),
        ma_thanh_toan: payment.ma_thanh_toan,
        ma_hoc_vien: params.userId,
        ly_do: params.reason,
        so_tien_hoan: Number(order.so_tien_phai_tra || payment.so_tien || 0),
        trang_thai: 'cho xu ly',
        ngay_yeu_cau: new Date().toISOString(),
        ngay_xu_ly: null,
      };
      store.yeu_cau_hoan_tien.push(request);
      return respond([request], 1);
    }
    return respond(store.yeu_cau_hoan_tien.filter((r) => sameId(r.ma_hoc_vien, params.userId)));
  }

  if (qLower.includes('from dbo.chi_tiet_don_hang')) {
    const items = store.chi_tiet_don_hang
      .filter((ct) => !params.id || sameId(ct.ma_don_hang, params.id))
      .map((ct) => {
        const kh = store.khoa_hoc.find((k) => sameId(k.id, ct.ma_khoa_hoc));
        return { ...ct, ten_khoa_hoc: kh?.ten_khoa_hoc || 'Khóa học TOEIC' };
      });
    return respond(items);
  }

  if (qLower.includes('from dbo.thanh_toan') && !qLower.includes('from dbo.don_hang')) {
    const rows = store.thanh_toan
      .filter((t) => !params.id || sameId(t.ma_don_hang, params.id))
      .map((t) => {
        const g = store.cong_thanh_toan.find((c) => sameId(c.ma_cong, t.ma_cong));
        const dh = store.don_hang.find((d) => sameId(d.ma_don_hang, t.ma_don_hang));
        const hv = store.nguoi_dung.find((u) => sameId(u.id, dh?.ma_hoc_vien));
        const adm = store.nguoi_dung.find((u) => sameId(u.id, t.ma_admin_xac_nhan));
        return {
          ...t,
          ten_cong: g?.ten_cong || 'VNPay',
          ho_ten: hv?.ho_ten || 'Học viên',
          confirmed_by: adm?.ho_ten || null,
        };
      });
    return respond(rows);
  }

  if (
    qLower.includes('insert into dbo.cong_thanh_toan') ||
    qLower.includes('update dbo.cong_thanh_toan') ||
    qLower.includes('from dbo.cong_thanh_toan')
  ) {
    if (qLower.includes('insert into dbo.cong_thanh_toan')) {
      const gw = {
        ma_cong: crypto.randomUUID(),
        ten_cong: params.name,
        phi_giao_dich: Number(params.fee || 0),
        kich_hoat: Number(params.active ?? 1),
        ngay_tao: new Date().toISOString(),
      };
      store.cong_thanh_toan.push(gw);
      return respond([gw], 1);
    }
    if (qLower.includes('update dbo.cong_thanh_toan')) {
      const gw = store.cong_thanh_toan.find((g) => sameId(g.ma_cong, params.id));
      if (!gw) return respond([], 0);
      if (qLower.includes('1 - kich_hoat')) {
        gw.kich_hoat = gw.kich_hoat ? 0 : 1;
      } else {
        gw.ten_cong = params.name;
        gw.phi_giao_dich = Number(params.fee || 0);
        gw.kich_hoat = Number(params.active ?? 1);
      }
      return respond([gw], 1);
    }
    return respond(
      store.cong_thanh_toan.map((g) => ({
        ...g,
        transaction_count: store.thanh_toan.filter((t) => sameId(t.ma_cong, g.ma_cong)).length,
      }))
    );
  }

  if (qLower.includes('from dbo.don_hang')) {
    const userId = params.userId;
    const orderIdFilter = params.id;
    const rows = store.don_hang
      .filter((dh) => (!userId || sameId(dh.ma_hoc_vien, userId)) && (!orderIdFilter || sameId(dh.ma_don_hang, orderIdFilter)))
      .map((dh) => {
        const ctdh = store.chi_tiet_don_hang.find((c) => sameId(c.ma_don_hang, dh.ma_don_hang));
        const kh = store.khoa_hoc.find((k) => sameId(k.id, ctdh?.ma_khoa_hoc));
        const hd = store.hoa_don.find((h) => sameId(h.ma_don_hang, dh.ma_don_hang));
        const hv = store.nguoi_dung.find((u) => sameId(u.id, dh.ma_hoc_vien));
        const tt = store.thanh_toan.find((t) => sameId(t.ma_don_hang, dh.ma_don_hang));
        const cg = store.cong_thanh_toan.find((g) => sameId(g.ma_cong, tt?.ma_cong));
        const refundReq = tt
          ? store.yeu_cau_hoan_tien
              .filter((r) => sameId(r.ma_thanh_toan, tt.ma_thanh_toan))
              .sort((a, b) => new Date(b.ngay_yeu_cau) - new Date(a.ngay_yeu_cau))[0]
          : null;
        return {
          ...dh,
          ma_khoa_hoc: kh?.id || null,
          ten_khoa_hoc: kh?.ten_khoa_hoc || null,
          anh_dai_dien: kh?.anh_dai_dien,
          so_hoa_don: hd?.so_hoa_don || null,
          ten_cong: cg?.ten_cong || null,
          refund_status: refundReq?.trang_thai || null,
          ho_ten: hv?.ho_ten || null,
          ho_ten_hoc_vien: hv?.ho_ten || null,
          email: hv?.email || null,
          email_hoc_vien: hv?.email || null,
          so_dien_thoai: hv?.so_dien_thoai || null,
          so_dien_thoai_hoc_vien: hv?.so_dien_thoai || null,
        };
      });
    return respond(rows);
  }

  // 11. Quiz results
  if (qLower.includes('dbo.ket_qua_quiz')) {
    if (qLower.includes('insert into dbo.ket_qua_quiz')) {
      const row = {
        id: crypto.randomUUID(),
        quiz_id: params.quizId,
        hoc_vien_id: params.userId,
        diem: Number(params.score),
        diem_so: Number(params.score),
        so_cau_dung: Number(params.correctCount),
        tong_so_cau: Number(params.questionCount),
        lan_lam_thu: store.ket_qua_quiz.filter((r) => sameId(r.quiz_id, params.quizId) && sameId(r.hoc_vien_id, params.userId)).length + 1,
        ngay_nop: new Date().toISOString(),
      };
      store.ket_qua_quiz.push(row);
      return respond([row], 1);
    }
    const rows = store.ket_qua_quiz
      .filter((r) => !params.userId || sameId(r.hoc_vien_id, params.userId))
      .filter((r) => !params.quizId || sameId(r.quiz_id, params.quizId))
      .map((r) => {
        const quizObj = store.quiz.find((qObj) => sameId(qObj.id, r.quiz_id));
        return {
          ...r,
          tieu_de: quizObj?.tieu_de || null,
        };
      })
      .sort((a, b) => new Date(b.ngay_nop) - new Date(a.ngay_nop));
    return respond(rows);
  }

  // 12. quiz & bai_kiem_tra & bai_lam
  if (qLower.includes('from dbo.quiz q') && !qLower.includes('from dbo.cau_hoi_quiz') && !params.quizId) {
    const rows = store.quiz
      .map((qObj) => {
        const questions = store.cau_hoi_quiz.filter((ch) => sameId(ch.quiz_id, qObj.id));
        if (questions.length === 0) return null;
        const lh = qObj.lop_hoc_id && store.lop_hoc.find((l) => sameId(l.id, qObj.lop_hoc_id));
        const course = lh && store.khoa_hoc.find((k) => sameId(k.id, lh.khoa_hoc_id));
        const enrolled =
          !qObj.lop_hoc_id ||
          store.ghi_danh.some(
            (gd) => sameId(gd.lop_hoc_id, qObj.lop_hoc_id) && sameId(gd.hoc_vien_id, params.userId) && gd.trang_thai === 'dang hoc'
          ) ||
          store.dang_ky_khoa_hoc.some(
            (dk) =>
              sameId(dk.ma_hoc_vien, params.userId) &&
              sameId(dk.ma_khoa_hoc, lh?.khoa_hoc_id) &&
              (dk.trang_thai === 'hoan thanh' ||
                (dk.trang_thai === 'dang hoc' && (!dk.ngay_het_han || new Date(dk.ngay_het_han).getTime() >= Date.now())))
          );
        if (!enrolled) return null;
        const attempts = store.ket_qua_quiz
          .filter((r) => sameId(r.quiz_id, qObj.id) && sameId(r.hoc_vien_id, params.userId))
          .sort((a, b) => new Date(b.ngay_nop) - new Date(a.ngay_nop));
        return {
          id: qObj.id,
          tieu_de: qObj.tieu_de,
          thoi_gian_lam_bai: qObj.thoi_gian_lam_bai,
          so_lan_lam_toi_da: qObj.so_lan_lam_toi_da ?? null,
          lop_hoc_id: qObj.lop_hoc_id || null,
          ten_lop: lh?.ten_lop || null,
          ma_khoa_hoc: course?.id || null,
          ten_khoa_hoc: course?.ten_khoa_hoc || null,
          so_cau_hoi: questions.length,
          diem_gan_nhat: attempts[0]?.diem ?? attempts[0]?.diem_so ?? null,
          so_lan_da_lam: attempts.length,
        };
      })
      .filter(Boolean);
    return respond(rows);
  }

  if (qLower.includes('from dbo.cau_hoi_quiz') || qLower.includes('from dbo.quiz')) {
    const rows = [];
    for (const qObj of store.quiz) {
      const questions = store.cau_hoi_quiz.filter((ch) => sameId(ch.quiz_id, qObj.id));
      for (const ch of questions) {
        const answers = store.dap_an_quiz.filter((da) => sameId(da.cau_hoi_id, ch.id));
        for (const da of answers) {
          rows.push({
            quiz_id: qObj.id,
            tieu_de: qObj.tieu_de,
            ten_quiz: qObj.tieu_de,
            thoi_gian_lam_bai: qObj.thoi_gian_lam_bai,
            cau_hoi_id: ch.id,
            noi_dung_cau_hoi: ch.noi_dung_cau_hoi,
            thu_tu: ch.thu_tu,
            dap_an_id: da.id,
            noi_dung_dap_an: da.noi_dung_dap_an,
            la_dap_an_dung: da.la_dap_an_dung,
          });
        }
      }
    }
    return respond(rows);
  }

  if (qLower.includes('from dbo.cau_hoi') && !qLower.includes('from dbo.bai_kiem_tra')) {
    const examId = params.examId;
    const questions = store.cau_hoi.filter((ch) => !examId || sameId(ch.bai_kiem_tra_id, examId));
    const rows = [];
    for (const ch of questions) {
      const answers = store.dap_an.filter((da) => sameId(da.cau_hoi_id, ch.id));
      if (answers.length === 0) {
        rows.push({
          cau_hoi_id: ch.id,
          ky_nang: ch.ky_nang,
          noi_dung: ch.noi_dung,
          dap_an_id: null,
          dap_an_text: null,
          ket_qua: null,
        });
      } else {
        for (const da of answers) {
          rows.push({
            cau_hoi_id: ch.id,
            ky_nang: ch.ky_nang,
            noi_dung: ch.noi_dung,
            dap_an_id: da.id,
            dap_an_text: da.noi_dung,
            ket_qua: da.ket_qua,
          });
        }
      }
    }
    return respond(rows);
  }

  if (qLower.includes('dbo.bai_lam')) {
    if (qLower.includes('select count(*) as cnt from dbo.bai_lam')) {
      const cnt = store.bai_lam.filter(
        (bl) =>
          (!params.examId || sameId(bl.bai_kiem_tra_id, params.examId)) &&
          (!params.userId || sameId(bl.hoc_vien_id, params.userId))
      ).length;
      return respond([{ cnt }]);
    }
    if (qLower.includes('insert into dbo.bai_lam') || qLower.includes('update dbo.bai_lam')) {
      const bktId = params.examId || store.bai_kiem_tra[0]?.id || EXAM_1_ID;
      const numericScore = Number(params.totalScore ?? params.score ?? 85);
      if (params.attempt != null) {
        const created = {
          id: crypto.randomUUID(),
          bai_kiem_tra_id: bktId,
          hoc_vien_id: params.userId,
          diem_so: numericScore,
          lan_lam_thu: Number(params.attempt),
          ngay_nop: new Date().toISOString(),
        };
        store.bai_lam.unshift(created);
        return respond([created], 1);
      }
      let existing = store.bai_lam.find(
        (bl) => sameId(bl.bai_kiem_tra_id, bktId) && sameId(bl.hoc_vien_id, params.userId)
      );
      if (existing) {
        existing.diem_so = numericScore;
        existing.ngay_nop = new Date().toISOString();
      } else {
        existing = {
          id: crypto.randomUUID(),
          bai_kiem_tra_id: bktId,
          hoc_vien_id: params.userId,
          diem_so: numericScore,
          lan_lam_thu: 1,
          ngay_nop: new Date().toISOString(),
        };
        store.bai_lam.unshift(existing);
      }
      return respond([existing], 1);
    }

    const userId = params.userId;
    const rows = store.bai_lam
      .filter((bl) => !userId || sameId(bl.hoc_vien_id, userId))
      .map((bl) => {
        const bkt = store.bai_kiem_tra.find((b) => sameId(b.id, bl.bai_kiem_tra_id)) || store.bai_kiem_tra[0];
        const hv = store.nguoi_dung.find((u) => sameId(u.id, bl.hoc_vien_id));
        return {
          ...bl,
          tieu_de: bkt?.tieu_de || 'Đề thi thử TOEIC ETS',
          loai_ky_thi: bkt?.loai_ky_thi || 'TOEIC',
          loai_bai_thi: bkt?.loai_bai_thi || 'trac nghiem',
          ho_ten_hoc_vien: hv?.ho_ten || 'Phạm Minh Đức',
          email_hoc_vien: hv?.email || 'student@toeic.vn',
          anh_dai_dien_hoc_vien: hv?.anh_dai_dien || null,
        };
      });
    return respond(rows);
  }

  if (qLower.includes('from dbo.bai_kiem_tra')) {
    let rows = [...store.bai_kiem_tra];
    if (params.examId) {
      rows = rows.filter((b) => sameId(b.id, params.examId));
    } else if (qLower.includes('dbo.cau_hoi')) {
      rows = rows.filter((b) => store.cau_hoi.some((ch) => sameId(ch.bai_kiem_tra_id, b.id)));
    }
    return respond(rows);
  }

  // 12. thong_bao
  if (qLower.includes('dbo.thong_bao')) {
    if (qLower.includes('update dbo.thong_bao')) {
      const target = store.thong_bao.find(
        (n) => sameId(n.id, params.notifId) && sameId(n.nguoi_dung_id, params.userId)
      );
      if (target) target.da_doc = 1;
      return respond([], target ? 1 : 0);
    }
    const rows = store.thong_bao.filter((n) => sameId(n.nguoi_dung_id, params.userId));
    return respond(rows);
  }

  // 13. yeu_cau_ho_tro & phan_hoi_ho_tro
  if (qLower.includes('dbo.phan_hoi_ho_tro')) {
    if (qLower.includes('insert into dbo.phan_hoi_ho_tro')) {
      const reply = {
        id: crypto.randomUUID(),
        yeu_cau_id: params.ticketId,
        nguoi_gui_id: params.userId,
        noi_dung: params.noiDung,
        ngay_gui: new Date().toISOString(),
        ngay_tao: new Date().toISOString(),
      };
      store.phan_hoi_ho_tro.push(reply);
      return respond([reply], 1);
    }
    const rows = store.phan_hoi_ho_tro
      .filter((r) => !params.ticketId || sameId(r.yeu_cau_id, params.ticketId))
      .map((r) => {
        const sender = store.nguoi_dung.find((u) => sameId(u.id, r.nguoi_gui_id));
        return {
          ...r,
          ngay_gui: r.ngay_gui || r.ngay_tao,
          ten_nguoi_gui: sender?.ho_ten || 'Người dùng',
          vai_tro_nguoi_gui: sender?.vai_tro || 'hoc vien',
        };
      });
    return respond(rows);
  }

  if (qLower.includes('dbo.yeu_cau_ho_tro')) {
    if (qLower.includes('insert into dbo.yeu_cau_ho_tro')) {
      const nowIso = new Date().toISOString();
      const ticket = {
        id: crypto.randomUUID(),
        nguoi_dung_id: params.userId,
        tieu_de: params.tieuDe,
        danh_muc: params.danhMuc || 'khac',
        trang_thai: 'moi',
        do_uu_tien: 'trung binh',
        ngay_tao: nowIso,
        ngay_cap_nhat: nowIso,
      };
      store.yeu_cau_ho_tro.unshift(ticket);
      store.phan_hoi_ho_tro.push({
        id: crypto.randomUUID(),
        yeu_cau_id: ticket.id,
        nguoi_gui_id: params.userId,
        noi_dung: params.noiDung,
        ngay_gui: nowIso,
        ngay_tao: nowIso,
      });
      return respond([ticket], 1);
    }
    const rows = store.yeu_cau_ho_tro
      .filter((t) => (!params.ticketId || sameId(t.id, params.ticketId)) && (!params.userId || sameId(t.nguoi_dung_id, params.userId)))
      .map((t) => {
        const replies = store.phan_hoi_ho_tro.filter((r) => sameId(r.yeu_cau_id, t.id));
        const last = replies[replies.length - 1];
        return {
          ...t,
          so_phan_hoi: replies.length,
          phan_hoi_moi_nhat: last?.noi_dung || null,
        };
      });
    return respond(rows);
  }

  // 14. chung_chi
  if (qLower.includes('from dbo.chung_chi')) {
    const rows = store.chung_chi
      .map((cc) => {
        const dk = store.dang_ky_khoa_hoc.find((d) => sameId(d.ma_dang_ky, cc.ma_dang_ky));
        if (params.userId && (!dk || !sameId(dk.ma_hoc_vien, params.userId))) return null;
        const kh = store.khoa_hoc.find((k) => sameId(k.id, dk?.ma_khoa_hoc)) || store.khoa_hoc[0];
        return {
          ...cc,
          ten_khoa_hoc: kh?.ten_khoa_hoc || 'TOEIC Intensive 650+ (Listening & Reading ETS 2026)',
        };
      })
      .filter(Boolean);
    return respond(rows);
  }

  // 15. danh_gia_khoa_hoc
  if (qLower.includes('dbo.danh_gia_khoa_hoc')) {
    const dk = store.dang_ky_khoa_hoc.find((d) =>
      sameId(d.ma_hoc_vien, params.userId) &&
      sameId(d.ma_khoa_hoc, params.courseId) &&
      sameId(d.ma_dang_ky, params.enrollmentId) &&
      d.trang_thai === 'hoan thanh'
    );
    if (dk) {
      let review = store.danh_gia_khoa_hoc.find((r) => sameId(r.ma_dang_ky, dk.ma_dang_ky));
      if (review) {
        review.so_sao = Number(params.score || 5);
        review.nhan_xet = params.text;
        review.ngay_cap_nhat = new Date().toISOString();
      } else {
        review = {
          id: crypto.randomUUID(),
          ma_dang_ky: dk.ma_dang_ky,
          ma_khoa_hoc: dk.ma_khoa_hoc,
          ma_hoc_vien: params.userId,
          so_sao: Number(params.score || 5),
          nhan_xet: params.text,
          ngay_danh_gia: new Date().toISOString(),
          ngay_cap_nhat: new Date().toISOString(),
        };
        store.danh_gia_khoa_hoc.unshift(review);
      }
      return respond([review], 1);
    }
    return respond([], 0);
  }

  // 16. ghi_chu_bai_hoc
  if (qLower.includes('dbo.ghi_chu_bai_hoc')) {
    if (qLower.includes('insert into dbo.ghi_chu_bai_hoc')) {
      const note = {
        id: crypto.randomUUID(),
        hoc_vien_id: params.userId,
        ma_noi_dung: params.lessonId,
        moc_thoi_gian: params.mocThoiGian || '00:00',
        noi_dung: params.noiDung,
        ngay_tao: new Date().toISOString(),
      };
      store.ghi_chu_bai_hoc.unshift(note);
      return respond([note], 1);
    }
    if (qLower.includes('delete from dbo.ghi_chu_bai_hoc')) {
      const idx = store.ghi_chu_bai_hoc.findIndex(
        (n) => sameId(n.id, params.noteId) && sameId(n.hoc_vien_id, params.userId) && sameId(n.ma_noi_dung, params.lessonId)
      );
      if (idx === -1) return respond([], 0);
      store.ghi_chu_bai_hoc.splice(idx, 1);
      return respond([], 1);
    }
    const rows = store.ghi_chu_bai_hoc.filter(
      (n) => sameId(n.hoc_vien_id, params.userId) && sameId(n.ma_noi_dung, params.lessonId)
    );
    return respond(rows);
  }

  // 17. bai_tap & bai_tap_nop (Student assignment IDOR check + submission)
  if (qLower.includes('dbo.bai_tap') && !qLower.includes('dbo.bai_tap_nop')) {
    if (qLower.includes('from dbo.bai_tap bt') && params.btId && params.userId) {
      const bt = store.bai_tap.find((b) => sameId(b.id, params.btId));
      if (!bt) return respond([]);
      const lh = store.lop_hoc.find((l) => sameId(l.id, bt.lop_hoc_id));
      if (!lh || lh.trang_thai === 'da huy') return respond([]);
      const hasGhiDanh = store.ghi_danh.some(
        (g) => sameId(g.lop_hoc_id, bt.lop_hoc_id) && sameId(g.hoc_vien_id, params.userId) && g.trang_thai === 'dang hoc'
      );
      const hasEnrollment = store.dang_ky_khoa_hoc.some(
        (d) =>
          sameId(d.ma_hoc_vien, params.userId) &&
          sameId(d.ma_khoa_hoc, lh.khoa_hoc_id) &&
          (d.trang_thai === 'hoan thanh' ||
            (d.trang_thai === 'dang hoc' && (!d.ngay_het_han || new Date(d.ngay_het_han).getTime() >= Date.now())))
      );
      if (!hasGhiDanh && !hasEnrollment) return respond([]);
      return respond([{ id: bt.id, lop_hoc_id: bt.lop_hoc_id, khoa_hoc_id: lh.khoa_hoc_id }]);
    }
    const rows = store.bai_tap.map((bt) => {
      const lh = store.lop_hoc.find((l) => sameId(l.id, bt.lop_hoc_id));
      const sub = store.bai_tap_nop.find((s) => sameId(s.bai_tap_id, bt.id) && sameId(s.hoc_vien_id, params.userId));
      return {
        ...bt,
        ten_lop: lh?.ten_lop || null,
        submission_id: sub?.id || null,
        duong_dan_file: sub?.duong_dan_file || null,
        ngay_nop: sub?.ngay_nop || null,
        diem: sub?.diem ?? null,
        nhan_xet: sub?.nhan_xet || null,
      };
    });
    return respond(rows);
  }

  if (qLower.includes('dbo.bai_tap_nop')) {
    if (qLower.includes('insert into dbo.bai_tap_nop') || qLower.includes('update dbo.bai_tap_nop')) {
      let existing = store.bai_tap_nop.find(
        (s) => sameId(s.bai_tap_id, params.btId) && sameId(s.hoc_vien_id, params.userId)
      );
      if (existing) {
        existing.duong_dan_file = params.fileUrl;
        existing.ngay_nop = new Date().toISOString();
      } else {
        existing = {
          id: crypto.randomUUID(),
          bai_tap_id: params.btId,
          hoc_vien_id: params.userId,
          duong_dan_file: params.fileUrl,
          ngay_nop: new Date().toISOString(),
          diem: null,
          nhan_xet: null,
        };
        store.bai_tap_nop.push(existing);
      }
      return respond([existing], 1);
    }
    return respond(
      store.bai_tap_nop.filter(
        (s) => (!params.btId || sameId(s.bai_tap_id, params.btId)) && (!params.userId || sameId(s.hoc_vien_id, params.userId))
      )
    );
  }

  return respond([]);
}
