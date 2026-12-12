// src/pages/LandingPage.jsx
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  BookOpen,
  Award,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Users,
  ShieldCheck,
  Clock,
  BarChart3,
  ShoppingBag,
  LogIn,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLE_HOME } from '../constants/roles';

const FEATURES = [
  {
    icon: BookOpen,
    title: 'Kho bài giảng & Lộ trình chuẩn',
    desc: 'Hệ thống chương và bài học video, tài liệu TOEIC/IELTS bài bản từ nền tảng đến nâng cao.',
    color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400',
  },
  {
    icon: Clock,
    title: 'Phòng thi thử chuẩn ETS',
    desc: 'Làm bài kiểm tra trắc nghiệm & đề thi TOEIC Listening/Reading, chấm điểm tự động và lưu lịch sử.',
    color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400',
  },
  {
    icon: Users,
    title: 'Quản lý lớp học & Giảng viên',
    desc: 'Lịch học, điểm danh, giao bài tập và chấm điểm trực tiếp giữa giảng viên và học viên.',
    color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400',
  },
  {
    icon: ShieldCheck,
    title: 'Thanh toán VietQR & SePay tự động',
    desc: 'Hỗ trợ mã giảm giá, thanh toán QR ngân hàng và tự động mở khóa khóa học ngay sau khi chuyển khoản.',
    color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400',
  },
  {
    icon: BarChart3,
    title: 'Theo dõi tiến độ & Báo cáo',
    desc: 'Thống kê tiến độ hoàn thành bài học, điểm thi theo thời gian thực cho học viên và quản trị viên.',
    color: 'bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400',
  },
  {
    icon: Award,
    title: 'Chứng chỉ hoàn thành',
    desc: 'Cấp và quản lý chứng chỉ hoàn thành khóa học minh bạch sau khi đạt đủ điều kiện.',
    color: 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400',
  },
];

const ROADMAPS = [
  {
    badge: 'Nền tảng',
    title: 'TOEIC 450+ Mất gốc',
    desc: 'Củng cố ngữ pháp trọng tâm, từ vựng cốt lõi và kỹ năng nghe Part 1–2.',
    target: 'Mục tiêu 450+',
  },
  {
    badge: 'Phổ biến nhất',
    title: 'TOEIC 650+ Cấp tốc',
    desc: 'Chiến lược giải đề Listening & Reading toàn diện, luyện đề ETS sát thực tế.',
    target: 'Mục tiêu 650+',
  },
  {
    badge: 'Học thuật',
    title: 'IELTS Foundation 5.5',
    desc: 'Xây dựng nền tảng 4 kỹ năng Nghe – Nói – Đọc – Viết cho người mới bắt đầu.',
    target: 'Mục tiêu 5.5+',
  },
];

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const portalPath = isAuthenticated && user ? ROLE_HOME[user.vaiTro] || '/portal' : '/login';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white block leading-none">
                TOEIC Master
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Hệ thống đào tạo trực tuyến
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#tinh-nang" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Tính năng
            </a>
            <a href="#lo-trinh" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Lộ trình học
            </a>
            <Link to="/store" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Cửa hàng khóa học
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/store"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              Khóa học
            </Link>
            <Link
              to={portalPath}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors"
            >
              <LogIn className="w-4 h-4" />
              {isAuthenticated ? 'Vào hệ thống' : 'Đăng nhập'}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/80 via-white to-slate-50 dark:from-indigo-950/30 dark:via-slate-950 dark:to-slate-950 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Nền tảng luyện thi TOEIC &amp; IELTS chuẩn quốc tế
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Học thông minh, luyện đề sát thực tế và{' '}
              <span className="text-indigo-600 dark:text-indigo-400">bứt phá điểm số</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              TOEIC Master tích hợp đầy đủ cổng Học viên, Giảng viên và Quản trị đào tạo: từ khóa học
              video, thi thử ETS, lớp học trực tuyến đến thanh toán VietQR tự động mở khóa.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to={portalPath}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm sm:text-base font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/20 transition-all"
              >
                {isAuthenticated ? 'Tiếp tục vào cổng học tập' : 'Đăng nhập / Bắt đầu ngay'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/store"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm sm:text-base font-semibold bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600 transition-all"
              >
                <ShoppingBag className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Xem danh sách khóa học
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-4 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Đề thi ETS chấm tự động
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Mở khóa ngay qua VietQR
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Cấp chứng chỉ trực tuyến
              </span>
            </div>
          </div>

          {/* Right Highlight Card */}
          <div className="lg:col-span-5">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Hệ sinh thái 3 phân hệ
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    Quản lý đào tạo đồng bộ
                  </h2>
                </div>
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center">
                  <Award className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { role: 'Học viên', desc: 'Học bài giảng, làm bài thi ETS, theo dõi tiến độ & chứng chỉ' },
                  { role: 'Giảng viên', desc: 'Xây dựng khóa học, quản lý lớp, giao bài tập & chấm điểm' },
                  { role: 'Quản trị viên', desc: 'Kiểm duyệt nội dung, đơn hàng, mã giảm giá & báo cáo' },
                ].map((item) => (
                  <div
                    key={item.role}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.role}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="tinh-nang" className="py-16 bg-white dark:bg-slate-900 border-y border-slate-200/70 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Tính năng nổi bật của hệ thống
            </h2>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-2">
              Mọi công cụ cần thiết cho việc học, giảng dạy và vận hành trung tâm ngoại ngữ trực tuyến.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors"
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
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

      {/* Roadmaps */}
      <section id="lo-trinh" className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Lộ trình luyện thi tiêu biểu
              </h2>
              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-1">
                Chọn mục tiêu phù hợp và đăng ký trực tiếp tại cửa hàng khóa học.
              </p>
            </div>
            <Link
              to="/store"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Xem tất cả khóa học <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {ROADMAPS.map((r) => (
              <div
                key={r.title}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between shadow-sm"
              >
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 mb-3">
                    {r.badge}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{r.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">{r.desc}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {r.target}
                  </span>
                  <Link
                    to="/store"
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                  >
                    Đăng ký ngay <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
            <GraduationCap className="w-4 h-4 text-indigo-600" />
            <span>TOEIC Master — Hệ Thống Luyện Thi &amp; Quản Lý Đào Tạo</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/store" className="hover:text-indigo-600 transition-colors">
              Cửa hàng khóa học
            </Link>
            <Link to="/login" className="hover:text-indigo-600 transition-colors">
              Đăng nhập
            </Link>
            <Link to="/portal" className="hover:text-indigo-600 transition-colors">
              Cổng học tập
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
