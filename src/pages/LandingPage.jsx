// src/pages/LandingPage.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  BookOpen,
  Award,
  CheckCircle2,
  ArrowRight,
  Users,
  Clock,
  BarChart3,
  ShoppingBag,
  LogIn,
  ChevronDown,
  AlertCircle,
  PlayCircle,
  Zap,
  Headphones,
  Sun,
  Moon,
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
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('adminDarkMode') === 'true';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('adminDarkMode', String(darkMode));
  }, [darkMode]);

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
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 flex flex-col selection:bg-blue-700 selection:text-white">
      {/* Top Announcement Strip */}
      <div className="bg-[#0F172A] text-slate-200 border-b border-slate-800 text-xs py-2 px-4 text-center">
        <span>
          Ưu đãi học phí: Nhập mã{' '}
          <span className="font-mono font-semibold text-white bg-slate-800 border border-slate-700 px-1.5 py-0.5 rounded">
            TOEIC20
          </span>{' '}
          giảm 20% khi đăng ký tại{' '}
        </span>
        <Link to="/store" className="text-blue-400 hover:text-blue-300 underline font-medium">
          Cửa hàng khóa học
        </Link>
      </div>

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-white dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-blue-700 flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div className="min-w-0">
              <span className="font-bold text-sm sm:text-base tracking-tight text-slate-900 dark:text-white block leading-none whitespace-nowrap">
                TOEIC Master
              </span>
              <span className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 whitespace-nowrap">
                Luyện thi &amp; Đào tạo chuẩn ETS
              </span>
            </div>
          </Link>

          <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#giai-phap" className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
              Giải pháp
            </a>
            <a href="#tinh-nang" className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
              Tính năng
            </a>
            <a href="#lo-trinh" className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
              Lộ trình
            </a>
            <a href="#giang-vien" className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
              Giảng viên
            </a>
            <a href="#hoi-dap" className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
              Hỏi đáp
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to="/store"
              aria-label="Cửa hàng khóa học"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
              <span className="hidden sm:inline">Cửa hàng</span>
            </Link>
            <Link
              to={portalPath}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium bg-blue-700 hover:bg-blue-800 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>{isAuthenticated ? 'Vào hệ thống' : 'Đăng nhập'}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Editorial Hero Section */}
      <section className="bg-white dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 py-14 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Nền tảng học TOEIC &amp; IELTS trực tuyến
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-slate-900 dark:text-white leading-[1.16]">
              Học TOEIC bài bản, đo lường điểm số rõ ràng qua từng chặng.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Kết hợp bài giảng video chia theo chuyên đề, phòng thi thử chuẩn ETS chấm điểm tức thì và lộ trình đồng hành cùng giảng viên.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={portalPath}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm sm:text-base font-medium bg-blue-700 hover:bg-blue-800 text-white transition-colors"
              >
                <span>{isAuthenticated ? 'Vào cổng học tập' : 'Đăng nhập / Bắt đầu học'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/store"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm sm:text-base font-medium bg-white dark:bg-[#111827] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 transition-colors"
              >
                <ShoppingBag className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                <span>Khám phá khóa học</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                <span>Đề thi ETS chấm tự động</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                <span>Mở khóa nhanh qua VietQR</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                <span>Chứng chỉ trực tuyến</span>
              </span>
            </div>
          </div>

          {/* Right Product Snapshot */}
          <div className="lg:col-span-5">
            <div className="bg-[#F8FAFC] dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Báo cáo năng lực học viên
                  </p>
                  <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                    TOEIC Listening &amp; Reading
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                    865
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400"> / 990</span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300 mb-1.5">
                    <span>Tiến độ hoàn thành lộ trình</span>
                    <span className="font-semibold text-slate-900 dark:text-white tabular-nums">88%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full w-[88%] rounded-full bg-blue-700 dark:bg-blue-500" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-lg bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <Headphones className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                      <span>Listening</span>
                    </div>
                    <p className="text-xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                      450 <span className="text-xs font-normal text-slate-500">/ 495</span>
                    </p>
                  </div>
                  <div className="p-3.5 rounded-lg bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <BookOpen className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                      <span>Reading</span>
                    </div>
                    <p className="text-xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                      415 <span className="text-xs font-normal text-slate-500">/ 495</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Cổng Học viên • Giảng viên • Admin</span>
                <Link
                  to="/store"
                  className="text-blue-700 dark:text-blue-400 font-semibold hover:underline"
                >
                  Xem khóa học →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Bar */}
      <section className="bg-[#F8FAFC] dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
          {STATS.map((s) => (
            <div key={s.label} className="py-6 sm:py-8 px-4 text-center lg:text-left">
              <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                {s.value}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Problem vs Solution */}
      <section id="giai-phap" className="py-16 sm:py-20 bg-white dark:bg-[#0B1120]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Vì sao chọn TOEIC Master
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
              Giải quyết trực tiếp rào cản khi tự học ngoại ngữ
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-start">
            <div className="py-2">
              <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-semibold text-base pb-4 border-b border-slate-200 dark:border-slate-800">
                <AlertCircle className="w-4 h-4 text-slate-500" />
                <span>Khó khăn thường gặp</span>
              </div>
              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {PAIN_POINTS.map((item) => (
                  <li key={item} className="py-4 flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#F8FAFC] dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-semibold text-base pb-4 border-b border-slate-200 dark:border-slate-800">
                <CheckCircle2 className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <span>Giải pháp tại TOEIC Master</span>
              </div>
              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {SOLUTIONS.map((item) => (
                  <li key={item} className="py-4 last:pb-0 flex items-start gap-3 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-blue-700 dark:text-blue-400 mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features (Asymmetric Editorial Layout) */}
      <section
        id="tinh-nang"
        className="py-16 sm:py-20 bg-[#F8FAFC] dark:bg-[#111827]/40 border-y border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-4 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Hệ sinh thái học tập
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Mọi công cụ học và luyện đề trong một hệ thống
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Thiết kế tập trung vào việc học thực chất: xem bài giảng, làm đề thi thử, nộp bài cho giảng viên và theo dõi sự tiến bộ rõ ràng.
            </p>
            <div className="pt-2">
              <Link
                to="/store"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                <span>Xem danh mục khóa học</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 grid sm:grid-cols-2 gap-x-8 gap-y-8">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] flex items-center justify-center shrink-0 text-blue-700 dark:text-blue-400">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                      {f.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {f.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Course Roadmaps */}
      <section id="lo-trinh" className="py-16 sm:py-20 bg-white dark:bg-[#0B1120]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                Khóa học &amp; Học phí
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
                Chọn lộ trình phù hợp với mục tiêu của bạn
              </h2>
            </div>
            <Link
              to="/store"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline shrink-0"
            >
              <span>Xem tất cả tại Cửa hàng</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div
            className={`grid gap-6 ${
              displayedRoadmaps.length === 1
                ? 'md:grid-cols-1 max-w-md'
                : displayedRoadmaps.length === 2
                  ? 'md:grid-cols-2 max-w-4xl'
                  : 'md:grid-cols-3'
            }`}
          >
            {loadingCourses && courses.length === 0 ? (
              <div className="col-span-full text-center py-10 text-sm text-slate-500 dark:text-slate-400">
                Đang tải danh sách khóa học từ hệ thống...
              </div>
            ) : (
              displayedRoadmaps.map((r) => (
                <div
                  key={r.id || r.title}
                  className={`rounded-xl p-6 sm:p-7 flex flex-col justify-between bg-[#F8FAFC] dark:bg-[#111827] ${
                    r.featured
                      ? 'border border-blue-700 dark:border-blue-600 ring-1 ring-blue-700/15'
                      : 'border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs mb-4">
                      <span
                        className={`font-semibold ${
                          r.featured
                            ? 'text-blue-700 dark:text-blue-400'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {r.badge}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 font-medium">
                        {r.target}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{r.title}</h3>
                    <p className="text-xs mt-1 text-slate-500 dark:text-slate-400">{r.duration}</p>

                    <p className="text-2xl font-bold text-slate-900 dark:text-white mt-4 tabular-nums">
                      {r.price}
                    </p>

                    <ul className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-sm">
                      {r.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-blue-700 dark:text-blue-400" />
                          <span className="text-slate-600 dark:text-slate-300">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to="/store"
                    className={`mt-7 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      r.featured
                        ? 'bg-blue-700 hover:bg-blue-800 text-white'
                        : 'bg-white dark:bg-[#0B1120] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    <span>Đăng ký tại Cửa hàng</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Instructors */}
      <section
        id="giang-vien"
        className="py-16 sm:py-20 bg-[#F8FAFC] dark:bg-[#111827]/40 border-y border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Đội ngũ chuyên môn
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
              Giảng viên trực tiếp biên soạn và đồng hành
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {INSTRUCTORS.map((ins) => (
              <div
                key={ins.name}
                className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-sm flex items-center justify-center shrink-0">
                    {ins.initials}
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">{ins.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{ins.role}</p>
                  </div>
                </div>
                <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                  {ins.score}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {ins.exp}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-20 bg-white dark:bg-[#0B1120]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Kết quả thực tế
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
              Phản hồi từ học viên đã hoàn thành lộ trình
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <figure
                key={t.name}
                className="bg-[#F8FAFC] dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between"
              >
                <blockquote className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t.course}</p>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                    {t.result}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="hoi-dap"
        className="py-16 sm:py-20 bg-[#F8FAFC] dark:bg-[#111827]/40 border-t border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Câu hỏi thường gặp
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
              Giải đáp nhanh trước khi bắt đầu
            </h2>
          </div>

          <div className="lg:col-span-8 divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-base text-slate-900 dark:text-white hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="py-14 bg-[#0F172A] text-white border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Sẵn sàng bắt đầu lộ trình chinh phục mục tiêu?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-1.5">
              Đăng nhập vào hệ thống hoặc chọn khóa học đầu tiên của bạn ngay hôm nay.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              to={portalPath}
              className="px-5 py-2.5 rounded-lg text-sm font-medium bg-blue-700 hover:bg-blue-600 text-white transition-colors"
            >
              {isAuthenticated ? 'Vào cổng học tập' : 'Đăng nhập ngay'}
            </Link>
            <Link
              to="/store"
              className="px-5 py-2.5 rounded-lg text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors"
            >
              Xem khóa học
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-[#0B1120] text-slate-400 py-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm">
          <div className="flex items-center gap-2 font-medium text-slate-200">
            <GraduationCap className="w-4 h-4 text-blue-400" />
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
