// src/pages/LandingPage.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  BookOpen,
  Award,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Users,
  Clock,
  BarChart3,
  ShoppingBag,
  LogIn,
  Star,
  ChevronDown,
  AlertCircle,
  PlayCircle,
  Zap,
  Trophy,
  Headphones,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLE_HOME } from '../constants/roles';
import { studentPortalService } from '../services/studentService';

const STATS = [
  { value: '15.000+', label: 'Học viên đã theo học' },
  { value: '94%', label: 'Đạt mục tiêu đầu ra' },
  { value: '200+', label: 'Bài giảng & Đề chuẩn ETS' },
  { value: '24/7', label: 'Hỗ trợ từ giảng viên' },
];

const PAIN_POINTS = [
  'Mất gốc ngữ pháp và từ vựng, không biết bắt đầu ôn TOEIC/IELTS từ đâu.',
  'Tự học rời rạc trên mạng nhưng thiếu lộ trình rõ ràng, dễ bỏ cuộc giữa chừng.',
  'Làm đề nhiều nhưng không biết sai ở đâu, không có giảng viên chấm và chữa chi tiết.',
  'Thanh toán rườm rà, phải chờ kích hoạt thủ công mất thời gian.',
];

const SOLUTIONS = [
  'Lộ trình phân tầng rõ ràng từ 450+ đến 850+, chia nhỏ theo từng chương và bài học.',
  'Theo dõi tiến độ hoàn thành từng bài, nhắc lịch học và quản lý lớp trực tuyến.',
  'Phòng thi thử chuẩn ETS chấm điểm tức thì, kèm bài tập được giảng viên phản hồi.',
  'Thanh toán VietQR / SePay tự động mở khóa học chỉ sau vài giây chuyển khoản.',
];

const FEATURES = [
  {
    icon: PlayCircle,
    title: 'Bài giảng Video & Tài liệu chuẩn',
    desc: 'Nội dung học chia theo chương khoa học, kết hợp video HD, audio luyện nghe và tài liệu đính kèm.',
  },
  {
    icon: Clock,
    title: 'Phòng thi thử TOEIC ETS',
    desc: 'Trải nghiệm làm đề Listening & Reading sát thực tế, tự động chấm điểm và lưu lịch sử thi.',
  },
  {
    icon: Users,
    title: 'Lớp học & Giảng viên đồng hành',
    desc: 'Xem lịch học, điểm danh, nộp bài tập và nhận nhận xét trực tiếp từ giảng viên phụ trách.',
  },
  {
    icon: Zap,
    title: 'Mở khóa tự động qua VietQR',
    desc: 'Hỗ trợ mã giảm giá, quét QR ngân hàng và tự động kích hoạt khóa học ngay lập tức.',
  },
  {
    icon: BarChart3,
    title: 'Thống kê tiến độ thời gian thực',
    desc: 'Biểu đồ trực quan giúp học viên nắm rõ phần trăm hoàn thành và điểm số qua từng giai đoạn.',
  },
  {
    icon: Award,
    title: 'Cấp chứng chỉ hoàn thành',
    desc: 'Xác nhận kết quả học tập minh bạch, cấp và tra cứu chứng chỉ trực tiếp trên hệ thống.',
  },
];

const ROADMAPS = [
  {
    badge: 'Nền tảng',
    title: 'TOEIC 450+ Mất gốc',
    price: '890.000 ₫',
    target: 'Mục tiêu 450+',
    duration: '30 giờ học • Tự học linh hoạt',
    points: [
      'Hệ thống lại 12 chủ điểm ngữ pháp trọng tâm',
      '1.000+ từ vựng TOEIC cốt lõi theo chủ đề',
      'Chiến lược nghe Part 1 & Part 2 cơ bản',
    ],
    featured: false,
  },
  {
    badge: 'Phổ biến nhất',
    title: 'TOEIC 650+ Cấp tốc',
    price: '1.200.000 ₫',
    target: 'Mục tiêu 650+',
    duration: '40 giờ học • Luyện đề ETS',
    points: [
      'Kỹ thuật xử lý nhanh Part 3, 4 Listening & Part 5, 6, 7 Reading',
      'Bộ đề thi thử chuẩn ETS có chấm điểm tự động',
      'Hỗ trợ giải đáp thắc mắc trực tiếp trên cổng học viên',
    ],
    featured: true,
  },
  {
    badge: 'Học thuật',
    title: 'IELTS Foundation 5.5',
    price: '1.800.000 ₫',
    target: 'Mục tiêu 5.5+',
    duration: '60 giờ học • Có lớp tương tác',
    points: [
      'Xây dựng nền tảng 4 kỹ năng Nghe – Nói – Đọc – Viết',
      'Thực hành Skimming, Scanning và cấu trúc Writing Task 1–2',
      'Giảng viên theo sát lịch học và chấm bài định kỳ',
    ],
    featured: false,
  },
];

const INSTRUCTORS = [
  {
    name: 'Thầy Nguyễn Minh Tuấn',
    role: 'Chuyên gia luyện thi TOEIC',
    score: '990 / 990 TOEIC',
    exp: '8+ năm giảng dạy tại các trung tâm luyện thi lớn, hướng dẫn hơn 6.000 học viên đạt 650+.',
    initials: 'MT',
  },
  {
    name: 'Cô Trần Thảo Vy',
    role: 'Giảng viên IELTS & Ngữ pháp',
    score: '8.5 IELTS Overall',
    exp: 'Thạc sĩ Ngôn ngữ Anh, chuyên sâu phương pháp tăng tốc Reading & Writing cho người mất gốc.',
    initials: 'TV',
  },
  {
    name: 'Thầy Lê Hoàng Nam',
    role: 'Cố vấn Chiến lược Giải đề',
    score: '975 / 990 TOEIC',
    exp: 'Biên soạn ngân hàng đề ETS sát format mới nhất, giúp học viên tối ưu thời gian phòng thi.',
    initials: 'HN',
  },
];

const TESTIMONIALS = [
  {
    name: 'Nguyễn Minh Quân',
    course: 'TOEIC 650+ Cấp tốc',
    result: '410 → 785 TOEIC',
    quote:
      'Lộ trình chia theo từng chặng rất dễ theo. Phần thi thử ETS và thống kê câu sai giúp mình cải thiện Listening từ 200 lên 425 chỉ sau 6 tuần.',
  },
  {
    name: 'Phạm Khánh Linh',
    course: 'IELTS Foundation 5.5',
    result: 'Đạt 6.0 IELTS',
    quote:
      'Mình thích nhất là phần lớp học có lịch rõ ràng, giảng viên chấm bài tập rất kỹ và nhắc bài kịp thời nên không bị nản.',
  },
  {
    name: 'Trần Quốc Bảo',
    course: 'TOEIC 450+ Mất gốc',
    result: 'Đạt 560 TOEIC',
    quote:
      'Thanh toán bằng VietQR quét xong vài giây là mở khóa học được luôn, giao diện học trên máy tính rất mượt và dễ dùng.',
  },
];

const FAQS = [
  {
    q: 'Sau khi thanh toán VietQR bao lâu thì được mở khóa khóa học?',
    a: 'Hệ thống tích hợp webhook ngân hàng (SePay / VietQR) nên ngay khi chuyển khoản đúng nội dung, khóa học sẽ tự động mở khóa trong vài giây mà không cần chờ duyệt thủ công.',
  },
  {
    q: 'Tôi có thể dùng mã giảm giá khi đăng ký khóa học không?',
    a: 'Có. Tại trang Cửa hàng khóa học (/store), bạn có thể nhập mã giảm giá (ví dụ TOEIC20) để hệ thống tự động trừ tiền trước khi tạo mã QR thanh toán.',
  },
  {
    q: 'Học viên chưa có tài khoản thì bắt đầu như thế nào?',
    a: 'Bạn chỉ cần bấm nút "Đăng nhập", chọn tab "Đăng ký" để tạo tài khoản học viên mới, sau đó chọn khóa học phù hợp tại Cửa hàng để bắt đầu học ngay.',
  },
  {
    q: 'Hệ thống hỗ trợ những vai trò nào?',
    a: 'TOEIC Master gồm 3 phân hệ đồng bộ: Học viên (/hoc-vien), Giảng viên (/giang-vien) và Quản trị viên (/admin), tự động điều hướng đúng cổng theo tài khoản đăng nhập.',
  },
];

const formatVnd = (value) => `${Number(value || 0).toLocaleString('vi-VN')} ₫`;

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const portalPath = isAuthenticated && user ? ROLE_HOME[user.vaiTro] || '/portal' : '/login';
  const [openFaq, setOpenFaq] = useState(0);
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  useEffect(() => {
    let mounted = true;
    studentPortalService
      .getStoreCourses()
      .then((res) => {
        if (mounted && res?.success && Array.isArray(res.data)) {
          setCourses(res.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoadingCourses(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const displayedRoadmaps =
    courses.length > 0
      ? courses.slice(0, 3).map((c, idx) => ({
          id: c.id,
          badge: c.badge || c.danhMuc || 'Khóa học',
          title: c.title || c.tieuDe,
          price: formatVnd(c.price ?? c.gia),
          target: c.level || c.trinhDo || 'Chuẩn quốc tế',
          duration: `${c.durationHours || c.thoiLuongGio || 30} giờ học • ${
            c.format === 'co lop' ? 'Có lớp tương tác' : 'Tự học linh hoạt'
          } • ${c.lessonsCount || c.tongSoBaiHoc || 0} bài`,
          points:
            Array.isArray(c.perks) && c.perks.length > 0
              ? c.perks.slice(0, 3)
              : [c.description || c.moTa || 'Lộ trình học bài bản bám sát đề thi thực tế'],
          featured: idx === 0,
        }))
      : ROADMAPS;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Top Promo Strip */}
      <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-600 text-white text-xs sm:text-sm py-2 px-4 text-center">
        <span className="font-medium">
          Ưu đãi khai giảng: Nhập mã{' '}
          <span className="font-mono font-bold bg-white/20 px-1.5 py-0.5 rounded">TOEIC20</span>{' '}
          giảm ngay 20% học phí tại{' '}
        </span>
        <Link to="/store" className="underline font-semibold hover:text-indigo-100">
          Cửa hàng khóa học →
        </Link>
      </div>

      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white block leading-none">
                TOEIC Master
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                E-Learning &amp; Đào tạo chuẩn ETS
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#giai-phap" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Giải pháp
            </a>
            <a href="#tinh-nang" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Tính năng
            </a>
            <a href="#lo-trinh" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Lộ trình
            </a>
            <a href="#giang-vien" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Giảng viên
            </a>
            <a href="#hoi-dap" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Hỏi đáp
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/store"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ShoppingBag className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Cửa hàng
            </Link>
            <Link
              to={portalPath}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white shadow-md shadow-indigo-600/20 transition-all"
            >
              <LogIn className="w-4 h-4" />
              {isAuthenticated ? 'Vào hệ thống' : 'Đăng nhập'}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section (Đồng bộ trực tiếp với AuthBrandPanel của trang Login) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-indigo-900 text-white py-16 sm:py-24">
        <div
          className="absolute inset-0 pointer-events-none opacity-15"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.6) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="absolute -top-32 -left-32 w-[420px] h-[420px] bg-indigo-500/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 -right-32 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 left-1/4 w-96 h-96 bg-purple-500/25 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-indigo-200 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
              Nền tảng E-Learning TOEIC &amp; IELTS chuẩn quốc tế
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Học TOEIC online chất lượng cao,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-blue-200 to-purple-200">
                bứt phá mục tiêu điểm số
              </span>
            </h1>

            <p className="text-base sm:text-lg text-indigo-100/85 max-w-2xl leading-relaxed">
              Học qua video bài giảng chi tiết, luyện đề chuẩn ETS chấm điểm tự động, đồng hành cùng
              giảng viên và mở khóa khóa học tức thì qua VietQR.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to={portalPath}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white shadow-lg shadow-indigo-600/30 transition-all"
              >
                {isAuthenticated ? 'Vào cổng học tập ngay' : 'Đăng nhập / Bắt đầu học'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/store"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all"
              >
                <ShoppingBag className="w-4 h-4" />
                Khám phá khóa học
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 text-xs sm:text-sm text-indigo-100/90">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-indigo-300 shrink-0" /> Đề thi ETS chấm tự động
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-indigo-300 shrink-0" /> Mở khóa nhanh qua VietQR
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-indigo-300 shrink-0" /> Chứng chỉ trực tuyến
              </span>
            </div>
          </div>

          {/* Right Live Preview Card (Glassmorphism đồng bộ AuthBrandPanel) */}
          <div className="lg:col-span-5">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                    <Trophy className="w-5 h-5 text-indigo-200" />
                  </div>
                  <div>
                    <p className="text-xs text-indigo-200">Kết quả học viên tiêu biểu</p>
                    <p className="font-bold text-white">TOEIC Listening &amp; Reading</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/15 text-indigo-100 border border-white/20">
                  865 / 990
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs text-indigo-100 mb-1.5">
                    <span>Tiến độ hoàn thành khóa học</span>
                    <span className="font-semibold">88%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                    <div className="h-full w-[88%] rounded-full bg-gradient-to-r from-indigo-400 via-blue-400 to-purple-400" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-xl bg-white/10 border border-white/10">
                    <div className="flex items-center gap-1.5 text-xs text-indigo-200">
                      <Headphones className="w-3.5 h-3.5 text-indigo-300" /> Listening
                    </div>
                    <p className="text-xl font-extrabold text-white mt-1">450 / 495</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/10 border border-white/10">
                    <div className="flex items-center gap-1.5 text-xs text-indigo-200">
                      <BookOpen className="w-3.5 h-3.5 text-indigo-300" /> Reading
                    </div>
                    <p className="text-xl font-extrabold text-white mt-1">415 / 495</p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/15 flex items-center justify-between text-xs text-indigo-200">
                <span>Đồng bộ 3 cổng: Học viên • Giảng viên • Admin</span>
                <Link to="/store" className="text-white font-semibold hover:underline">
                  Học thử →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Bar */}
      <section className="bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {STATS.map((s) => (
            <div key={s.label}>
              <p className="text-2xl sm:text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                {s.value}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Problem vs Solution */}
      <section id="giai-phap" className="py-16 sm:py-20 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Vì sao chọn TOEIC Master
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
              Giải quyết triệt để rào cản khi tự học ngoại ngữ
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm">
              <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-100 font-bold text-lg">
                <AlertCircle className="w-5 h-5 text-slate-500" />
                Khó khăn thường gặp
              </div>
              <ul className="space-y-3">
                {PAIN_POINTS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative overflow-hidden bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800/70 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm">
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-600 via-blue-500 to-purple-600" />
              <div className="flex items-center gap-2.5 text-indigo-700 dark:text-indigo-300 font-bold text-lg">
                <CheckCircle2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Giải pháp tại TOEIC Master
              </div>
              <ul className="space-y-3">
                {SOLUTIONS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section id="tinh-nang" className="py-16 sm:py-20 bg-white dark:bg-slate-900/50 border-y border-slate-200/70 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Hệ sinh thái học tập
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
              Tính năng nổi bật của nền tảng
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all"
                >
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
                    {f.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Course Roadmaps */}
      <section id="lo-trinh" className="py-16 sm:py-20 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Khóa học &amp; Học phí
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
              Chọn lộ trình phù hợp với mục tiêu của bạn
            </h2>
          </div>

          <div
            className={`grid gap-6 ${
              displayedRoadmaps.length === 1
                ? 'md:grid-cols-1 max-w-md mx-auto'
                : displayedRoadmaps.length === 2
                  ? 'md:grid-cols-2 max-w-4xl mx-auto'
                  : 'md:grid-cols-3'
            }`}
          >
            {loadingCourses && courses.length === 0 ? (
              <div className="col-span-full text-center py-8 text-sm text-slate-500 dark:text-slate-400">
                Đang tải danh sách khóa học từ hệ thống...
              </div>
            ) : (
              displayedRoadmaps.map((r) => (
                <div
                  key={r.id || r.title}
                className={`relative overflow-hidden rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-all bg-white dark:bg-slate-900 ${
                  r.featured
                    ? 'border-2 border-indigo-600 shadow-xl shadow-indigo-600/10'
                    : 'border border-slate-200/80 dark:border-slate-800 shadow-sm'
                }`}
              >
                {r.featured && (
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-indigo-600 via-blue-500 to-purple-600" />
                )}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        r.featured
                          ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white'
                          : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                      }`}
                    >
                      {r.badge}
                    </span>
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {r.target}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{r.title}</h3>
                  <p className="text-xs mt-1 text-slate-500 dark:text-slate-400">{r.duration}</p>

                  <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-4">{r.price}</p>

                  <ul className="mt-5 space-y-2.5 text-sm">
                    {r.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                        <span className="text-slate-600 dark:text-slate-300">{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to="/store"
                  className={`mt-7 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    r.featured
                      ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white shadow-md shadow-indigo-600/20'
                      : 'bg-slate-900 dark:bg-slate-800 text-white hover:bg-indigo-600'
                  }`}
                >
                  Đăng ký tại Cửa hàng
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Instructors */}
      <section id="giang-vien" className="py-16 sm:py-20 bg-white dark:bg-slate-900/50 border-y border-slate-200/70 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Đội ngũ chuyên môn
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
              Giảng viên giàu kinh nghiệm đồng hành
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {INSTRUCTORS.map((ins) => (
              <div
                key={ins.name}
                className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-4 shadow-sm"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white font-bold flex items-center justify-center shrink-0 shadow-sm">
                    {ins.initials}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">{ins.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{ins.role}</p>
                  </div>
                </div>
                <span className="inline-block px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                  {ins.score}
                </span>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{ins.exp}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-20 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Cảm nhận học viên
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
              Học viên nói gì về TOEIC Master
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-1 text-indigo-500 mb-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{t.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t.course}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                    {t.result}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="hoi-dap" className="py-16 sm:py-20 bg-white dark:bg-slate-900/50 border-t border-slate-200/70 dark:border-slate-800">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Câu hỏi thường gặp
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
              Giải đáp nhanh trước khi bắt đầu
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-base text-slate-900 dark:text-white"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA Banner (Đồng bộ AuthBrandPanel) */}
      <section className="relative overflow-hidden py-14 bg-gradient-to-br from-slate-950 via-indigo-950 to-indigo-900 text-white">
        <div className="absolute -top-20 -right-20 w-72 h-72 bg-indigo-500/25 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Sẵn sàng bắt đầu lộ trình chinh phục mục tiêu?
            </h2>
            <p className="text-sm sm:text-base text-indigo-200 mt-1.5">
              Đăng nhập vào hệ thống hoặc chọn khóa học đầu tiên của bạn ngay hôm nay.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              to={portalPath}
              className="px-6 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white shadow-lg shadow-indigo-600/30 transition-all"
            >
              {isAuthenticated ? 'Vào cổng học tập' : 'Đăng nhập ngay'}
            </Link>
            <Link
              to="/store"
              className="px-6 py-3 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors"
            >
              Xem khóa học
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-950 text-slate-400 py-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm">
          <div className="flex items-center gap-2 font-semibold text-slate-200">
            <GraduationCap className="w-4 h-4 text-indigo-400" />
            <span>TOEIC Master — Hệ Thống Luyện Thi &amp; Quản Lý Đào Tạo</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/store" className="hover:text-white transition-colors">
              Cửa hàng khóa học
            </Link>
            <Link to="/login" className="hover:text-white transition-colors">
              Đăng nhập
            </Link>
            <Link to="/portal" className="hover:text-white transition-colors">
              Cổng học tập
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
