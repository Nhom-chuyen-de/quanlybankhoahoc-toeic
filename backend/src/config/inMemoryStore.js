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
const COUPON_2_ID = '66662222-2222-4222-8222-222222222222';

export const store = {
  nguoi_dung: [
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
    { id: CAT_TOEIC_ID, ten_danh_muc: 'Luyện thi TOEIC Quốc tế', ngay_tao: new Date().toISOString() },
    { id: CAT_IELTS_ID, ten_danh_muc: 'Luyện thi IELTS Học thuật', ngay_tao: new Date().toISOString() },
  ],
  khoa_hoc: [
    {
      id: COURSE_1_ID,
      ten_khoa_hoc: 'TOEIC Bứt Phá 750+ Toàn Diện (Listening & Reading)',
      danh_muc_id: CAT_TOEIC_ID,
      mo_ta: 'Chiến thuật bẻ khóa bẫy hội thoại Part 3 & 4, tối ưu tốc độ đọc Part 7 kép/ba 60s/đoạn, nắm trọn 1200+ từ vựng thương mại cao cấp.',
      trinh_do: 'trung cap',
      trang_thai: 'da xuat ban',
      loai_ky_thi: 'TOEIC',
      gia: 2490000,
      anh_dai_dien: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=80',
      trinh_do_dau_vao: 450,
      diem_muc_tieu: 750,
      hinh_thuc: 'Video + Lớp Zoom Trực Tuyến',
      thoi_luong_gio: 65,
      trang_thai_duyet: 'da duyet',
      nguoi_tao_id: TEACHER_ID,
      ngay_tao: new Date('2026-03-10T08:00:00Z').toISOString(),
    },
    {
      id: COURSE_2_ID,
      ten_khoa_hoc: 'Khóa TOEIC Nền Tảng Cho Người Mất Gốc (0 - 450+)',
      danh_muc_id: CAT_TOEIC_ID,
      mo_ta: 'Xây lại toàn bộ nền tảng ngữ âm chuẩn IPA, 8 chủ điểm ngữ pháp cốt lõi và 600 từ vựng căn bản thường xuyên xuất hiện trong đề thi.',
      trinh_do: 'co ban',
      trang_thai: 'da xuat ban',
      loai_ky_thi: 'TOEIC',
      gia: 1390000,
      anh_dai_dien: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&auto=format&fit=crop&q=80',
      trinh_do_dau_vao: 0,
      diem_muc_tieu: 450,
      hinh_thuc: 'Video Tự Học Kèm Mentor',
      thoi_luong_gio: 45,
      trang_thai_duyet: 'da duyet',
      nguoi_tao_id: TEACHER_ID,
      ngay_tao: new Date('2026-03-05T08:00:00Z').toISOString(),
    },
    {
      id: COURSE_3_ID,
      ten_khoa_hoc: 'Giải Đề Thi Thật ETS 2026 & Bẻ Khóa Bẫy Mới Nhất',
      danh_muc_id: CAT_TOEIC_ID,
      mo_ta: 'Chữa chi tiết 10 đề thi thật ETS mới nhất, phân tích toàn bộ bẫy từ vựng đồng âm, ngữ pháp lạ và mẹo phân bổ thời gian phòng thi.',
      trinh_do: 'nang cao',
      trang_thai: 'da xuat ban',
      loai_ky_thi: 'TOEIC',
      gia: 1890000,
      anh_dai_dien: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&auto=format&fit=crop&q=80',
      trinh_do_dau_vao: 550,
      diem_muc_tieu: 850,
      hinh_thuc: 'Video Chữa Chi Tiết Từng Câu',
      thoi_luong_gio: 48,
      trang_thai_duyet: 'da duyet',
      nguoi_tao_id: TEACHER_ID,
      ngay_tao: new Date('2026-03-01T08:00:00Z').toISOString(),
    },
  ],
  chuong_khoa_hoc: [
    { ma_chuong: CHAP_1_ID, ma_khoa_hoc: COURSE_1_ID, ten_chuong: 'Chương 1: Chiến thuật xử lý bẫy Listening Part 1 & 2', thu_tu: 1 },
    { ma_chuong: CHAP_2_ID, ma_khoa_hoc: COURSE_1_ID, ten_chuong: 'Chương 2: Đột phá ngữ pháp & đọc hiểu Part 5 - 7', thu_tu: 2 },
    { ma_chuong: CHAP_3_ID, ma_khoa_hoc: COURSE_2_ID, ten_chuong: 'Chương 1: Phát âm chuẩn IPA & 8 chủ điểm ngữ pháp cốt lõi', thu_tu: 1 },
  ],
  noi_dung_khoa_hoc: [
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
    {
      ma_dang_ky: ENROLL_1_ID,
      ma_noi_dung: LESSON_1_ID,
      da_hoan_thanh: 1,
      thoi_gian_xem: 25,
      ngay_cap_nhat: new Date().toISOString(),
    },
  ],
  lop_hoc: [
    {
      id: CLASS_1_ID,
      khoa_hoc_id: COURSE_1_ID,
      giao_vien_id: TEACHER_ID,
      ten_lop: 'TOEIC-750-K26',
      si_so_toi_da: 35,
      trang_thai: 'dang dien ra',
      ngay_bat_dau: '2026-10-01',
      ngay_ket_thuc: '2026-12-30',
    },
  ],
  ghi_danh: [
    {
      lop_hoc_id: CLASS_1_ID,
      hoc_vien_id: STUDENT_ID,
      trang_thai: 'dang hoc',
      diem_muc_tieu: 850,
    },
  ],
  lich_hoc: [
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
    {
      id: QUIZ_1_ID,
      tieu_de: 'Quiz Kiểm Tra Phản Xạ TOEIC Part 1 & Part 5',
      thoi_gian_lam_bai: 15,
    },
  ],
  cau_hoi_quiz: [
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
    { id: '92001111-1111-4111-8111-111111111111', cau_hoi_id: '91001111-1111-4111-8111-111111111111', noi_dung_dap_an: 'will present', la_dap_an_dung: 1 },
    { id: '92002222-2222-4222-8222-222222222222', cau_hoi_id: '91001111-1111-4111-8111-111111111111', noi_dung_dap_an: 'presented', la_dap_an_dung: 0 },
    { id: '92003333-3333-4333-8333-333333333333', cau_hoi_id: '91002222-2222-4222-8222-222222222222', noi_dung_dap_an: 'by', la_dap_an_dung: 1 },
    { id: '92004444-4444-4444-8444-444444444444', cau_hoi_id: '91002222-2222-4222-8222-222222222222', noi_dung_dap_an: 'until', la_dap_an_dung: 0 },
  ],
  bai_lam: [
    {
      id: '93001111-1111-4111-8111-111111111111',
      bai_kiem_tra_id: EXAM_1_ID,
      hoc_vien_id: STUDENT_ID,
      diem_so: 85.0,
      lan_lam_thu: 1,
      ngay_nop: new Date().toISOString(),
    },
  ],
  ket_qua_quiz: [],
  ma_giam_gia: [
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
    {
      ma_giam_gia: COUPON_2_ID,
      ma_code: 'GIAM300K',
      loai_giam: 'tien mat',
      gia_tri_giam: 300000,
      ngay_bat_dau: new Date('2025-01-01T00:00:00Z').toISOString(),
      ngay_ket_thuc: new Date('2027-12-31T23:59:59Z').toISOString(),
      kich_hoat: 1,
      so_luong_toi_da: 500,
      so_luot_da_dung: 5,
    },
  ],
  don_hang: [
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
    {
      ma_chi_tiet: '78001111-1111-4111-8111-111111111111',
      ma_don_hang: ORDER_1_ID,
      ma_khoa_hoc: COURSE_1_ID,
      don_gia: 2490000,
    },
  ],
  hoa_don: [
    {
      ma_hoa_don: '79001111-1111-4111-8111-111111111111',
      so_hoa_don: 'INV-SQL-1001',
      ma_don_hang: ORDER_1_ID,
      ngay_xuat: new Date('2026-03-15T08:00:00Z').toISOString(),
    },
  ],
  cong_thanh_toan: [
    {
      ma_cong: '7a001111-1111-4111-8111-111111111111',
      ten_cong: 'VNPay',
      phi_giao_dich: 1.5,
      kich_hoat: 1,
      ngay_tao: new Date('2026-01-01T00:00:00Z').toISOString(),
    },
    {
      ma_cong: '7a002222-2222-4222-8222-222222222222',
      ten_cong: 'Chuyển khoản ngân hàng',
      phi_giao_dich: 0,
      kich_hoat: 1,
      ngay_tao: new Date('2026-01-02T00:00:00Z').toISOString(),
    },
  ],
  thanh_toan: [
    {
      ma_thanh_toan: '7b001111-1111-4111-8111-111111111111',
      ma_don_hang: ORDER_1_ID,
      ma_cong: '7a001111-1111-4111-8111-111111111111',
      so_tien: 2190000,
      ma_giao_dich_cong: 'VNPAY-20260315-001',
      trang_thai: 'thanh cong',
      thoi_gian_tao: new Date('2026-03-15T08:00:00Z').toISOString(),
      ma_admin_xac_nhan: ADMIN_ID,
      thoi_gian_xac_nhan: new Date('2026-03-15T08:01:00Z').toISOString(),
    },
  ],
  thong_bao: [
    {
      id: '94001111-1111-4111-8111-111111111111',
      nguoi_dung_id: STUDENT_ID,
      tieu_de: 'Chào mừng bạn đến với TOEIC Master!',
      noi_dung: 'Lộ trình học TOEIC 750+ của bạn đã sẵn sàng.',
      da_doc: 0,
      ngay_tao: new Date().toISOString(),
    },
  ],
  yeu_cau_ho_tro: [],
  phan_hoi_ho_tro: [],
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
      if (params.avatarUrl) {
        user.anh_dai_dien = params.avatarUrl;
      }
      if (params.hoTen) {
        user.ho_ten = params.hoTen;
      }
      if (params.email) {
        user.email = String(params.email).toLowerCase().trim();
      }
      if (params.soDienThoai !== undefined && params.soDienThoai !== null) {
        user.so_dien_thoai = params.soDienThoai;
      }
      if (params.anhDaiDien) {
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
      .filter((c) => !qLower.includes("N'da xuat ban'".toLowerCase()) || c.trang_thai === 'da xuat ban')
      .map((kh) => {
        const dm = store.danh_muc_khoa_hoc.find((d) => sameId(d.id, kh.danh_muc_id));
        const nd = store.nguoi_dung.find((u) => sameId(u.id, kh.nguoi_tao_id));
        const so_hoc_vien = store.dang_ky_khoa_hoc.filter((dk) => sameId(dk.ma_khoa_hoc, kh.id)).length;
        const chIds = store.chuong_khoa_hoc.filter((ck) => sameId(ck.ma_khoa_hoc, kh.id)).map((ck) => ck.ma_chuong);
        const so_bai_hoc = store.noi_dung_khoa_hoc.filter((ndk) => chIds.some((cid) => sameId(cid, ndk.ma_chuong))).length;
        return {
          ...kh,
          ten_danh_muc: dm?.ten_danh_muc || 'TOEIC',
          ten_giang_vien: nd?.ho_ten || 'ThS. Nguyễn Minh Quân',
          avatar_giang_vien: nd?.anh_dai_dien || null,
          so_hoc_vien,
          so_bai_hoc,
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
        const lessons = store.noi_dung_khoa_hoc.filter((n) => sameId(n.ma_chuong, ck.ma_chuong));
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
        ['dang hoc', 'hoan thanh'].includes(gd.trang_thai)
      );
      if (hasGhiDanh) return true;
      const hasPaidOrder = store.don_hang.some((dh) =>
        sameId(dh.ma_hoc_vien, userId) &&
        dh.trang_thai === 'da thanh toan' &&
        store.chi_tiet_don_hang.some(
          (ct) => sameId(ct.ma_don_hang, dh.ma_don_hang) && sameId(ct.ma_khoa_hoc, lh.khoa_hoc_id)
        )
      );
      if (hasPaidOrder) return true;
      return store.dang_ky_khoa_hoc.some((dk) =>
        sameId(dk.ma_hoc_vien, userId) &&
        sameId(dk.ma_khoa_hoc, lh.khoa_hoc_id) &&
        ['dang hoc', 'hoan thanh'].includes(dk.trang_thai)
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
          (gd) => sameId(gd.lop_hoc_id, lh.id) && sameId(gd.hoc_vien_id, userId) && ['dang hoc', 'hoan thanh'].includes(gd.trang_thai)
        );
        if (hasGhiDanh) return true;
        const hasPaidOrder = store.don_hang.some(
          (dh) =>
            sameId(dh.ma_hoc_vien, userId) &&
            dh.trang_thai === 'da thanh toan' &&
            store.chi_tiet_don_hang.some(
              (ct) => sameId(ct.ma_don_hang, dh.ma_don_hang) && sameId(ct.ma_khoa_hoc, lh.khoa_hoc_id)
            )
        );
        if (hasPaidOrder) return true;
        return store.dang_ky_khoa_hoc.some(
          (dk) =>
            sameId(dk.ma_hoc_vien, userId) &&
            sameId(dk.ma_khoa_hoc, lh.khoa_hoc_id) &&
            ['dang hoc', 'hoan thanh'].includes(dk.trang_thai)
        );
      })
      .map((lh) => {
        const gv = store.nguoi_dung.find((u) => sameId(u.id, lh.giao_vien_id));
        const gd = store.ghi_danh.find((g) => sameId(g.lop_hoc_id, lh.id) && sameId(g.hoc_vien_id, userId));
        return {
          ...lh,
          lop_hoc_id: lh.id,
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
      .filter((dk) => !qLower.includes("trang_thai = n'hoan thanh'") || dk.trang_thai === 'hoan thanh')
      .filter((dk) => !qLower.includes('trang_thai in') || ['dang hoc', 'hoan thanh'].includes(dk.trang_thai))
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
    if (maDangKy && lessonId) {
      const existing = store.tien_do_hoc.find(
        (t) => sameId(t.ma_dang_ky, maDangKy) && sameId(t.ma_noi_dung, lessonId)
      );
      if (existing) {
        existing.da_hoan_thanh = 1;
        existing.ngay_cap_nhat = new Date().toISOString();
      } else {
        store.tien_do_hoc.push({
          ma_dang_ky: maDangKy,
          ma_noi_dung: lessonId,
          da_hoan_thanh: 1,
          thoi_gian_xem: 25,
          ngay_cap_nhat: new Date().toISOString(),
        });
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
  if (qLower.includes('dbo.yeu_cau_hoan_tien')) {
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
      if (store.yeu_cau_hoan_tien.some((r) => sameId(r.ma_thanh_toan, payment.ma_thanh_toan))) {
        throw new Error('Đơn hàng này đã có yêu cầu hoàn tiền');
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

  if (qLower.includes('from dbo.thanh_toan')) {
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
        return {
          ...dh,
          ma_khoa_hoc: kh?.id || null,
          ten_khoa_hoc: kh?.ten_khoa_hoc || null,
          anh_dai_dien: kh?.anh_dai_dien,
          so_hoa_don: hd?.so_hoa_don || null,
          ten_cong: cg?.ten_cong || null,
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

  if (qLower.includes('from dbo.cau_hoi')) {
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
    return respond([...store.bai_kiem_tra]);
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

  // 13. yeu_cau_ho_tro
  if (qLower.includes('dbo.yeu_cau_ho_tro')) {
    if (qLower.includes('insert into dbo.yeu_cau_ho_tro')) {
      const ticket = {
        id: crypto.randomUUID(),
        nguoi_dung_id: params.userId,
        tieu_de: params.tieuDe,
        danh_muc: params.danhMuc || 'khac',
        trang_thai: 'moi',
        do_uu_tien: 'trung binh',
        ngay_tao: new Date().toISOString(),
      };
      store.yeu_cau_ho_tro.unshift(ticket);
      store.phan_hoi_ho_tro.push({
        id: crypto.randomUUID(),
        yeu_cau_id: ticket.id,
        nguoi_gui_id: params.userId,
        noi_dung: params.noiDung,
        ngay_tao: new Date().toISOString(),
      });
      return respond([ticket], 1);
    }
    const rows = store.yeu_cau_ho_tro.filter((t) => sameId(t.nguoi_dung_id, params.userId));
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
          ten_khoa_hoc: kh?.ten_khoa_hoc || 'TOEIC Bứt Phá 750+',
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

  return respond([]);
}
