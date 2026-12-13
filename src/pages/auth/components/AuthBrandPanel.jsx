// src/pages/auth/components/AuthBrandPanel.jsx
import { Link } from 'react-router-dom';
import { GraduationCap, BookOpen, Clock, CheckCircle2 } from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: BookOpen,
    title: 'Lộ trình phân tầng 450+ đến 850+',
    desc: 'Bài giảng chia theo từng chuyên đề Listening & Reading, bám sát cấu trúc đề ETS.',
  },
  {
    icon: Clock,
    title: 'Phòng thi thử chuẩn ETS chấm điểm tức thì',
    desc: 'Lưu lịch sử làm bài, phân tích câu sai và theo dõi tiến độ theo thời gian thực.',
  },
  {
    icon: CheckCircle2,
    title: 'Kích hoạt khóa học tự động qua VietQR',
    desc: 'Hoàn tất chuyển khoản ngân hàng và mở khóa bài học ngay trên cổng học viên.',
  },
];

const METRICS = [
  { value: '15.000+', label: 'Học viên theo học' },
  { value: '94%', label: 'Đạt mục tiêu đầu ra' },
  { value: '200+', label: 'Bài giảng & Đề ETS' },
];

export default function AuthBrandPanel() {
  return (
    <aside className="bg-[#0F172A] text-slate-100 border-b lg:border-b-0 lg:border-r border-slate-800 px-6 py-6 sm:px-10 sm:py-8 lg:px-12 lg:py-12 flex flex-col justify-between lg:w-5/12 xl:w-[44%] shrink-0">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-lg bg-blue-700 flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white block leading-tight group-hover:text-blue-300 transition-colors">
                TOEIC Master
              </span>
              <span className="text-xs text-slate-400 block">
                Hệ thống luyện thi &amp; đào tạo trực tuyến
              </span>
            </div>
          </Link>
        </div>

        {/* Concise Editorial Intro */}
        <div className="mt-6 lg:mt-12 max-w-md">
          <h1 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-tight text-white leading-snug">
            Luyện thi TOEIC có lộ trình, đo lường rõ ràng từng chặng.
          </h1>
          <p className="mt-3 text-sm text-slate-300 leading-relaxed hidden sm:block">
            Đồng bộ tài khoản học tập, bài giảng video, phòng thi thử ETS và tương tác trực tiếp với giảng viên trên một nền tảng duy nhất.
          </p>
        </div>

        {/* Highlights (Desktop & Tablet) */}
        <div className="hidden lg:block mt-10 border-t border-slate-800 divide-y divide-slate-800 max-w-md">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="py-4 flex items-start gap-3.5">
                <Icon className="w-4 h-4 text-blue-400 shrink-0 mt-1" />
                <div>
                  <h2 className="text-sm font-semibold text-white leading-snug">{item.title}</h2>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Grounded Proof (Desktop only so mobile stays compact) */}
      <div className="hidden lg:block mt-10 pt-6 border-t border-slate-800 max-w-md space-y-6">
        <div className="grid grid-cols-3 gap-4">
          {METRICS.map((item) => (
            <div key={item.label}>
              <p className="text-lg font-bold text-white tabular-nums">{item.value}</p>
              <p className="text-xs text-slate-400 mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>

        <blockquote className="pt-5 border-t border-slate-800/80">
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            &ldquo;Lộ trình chia theo từng chặng và phần thống kê câu sai phòng thi ETS giúp mình nâng Listening từ 200 lên 425 điểm sau 6 tuần.&rdquo;
          </p>
          <footer className="mt-2.5 flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium text-slate-200">Nguyễn Minh Quân</span>
            <span>410 → 785 TOEIC</span>
          </footer>
        </blockquote>
      </div>
    </aside>
  );
}
