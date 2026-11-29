// src/pages/auth/components/AuthBrandPanel.jsx
import {
  GraduationCap,
  BadgeCheck,
  BookOpen,
  Laptop,
  Award,
  Star,
  Users,
  Sparkles,
} from 'lucide-react';

export default function AuthBrandPanel() {
  const features = [
    {
      icon: BookOpen,
      title: 'Kho khóa học đa dạng từ 450 đến 850+',
      desc: 'Lộ trình bài bản, bài giảng video sắc nét bám sát format đề thi mới nhất.',
      badge: 'Chuẩn ETS',
    },
    {
      icon: Laptop,
      title: 'Học trực tuyến linh hoạt 24/7 trọn đời',
      desc: 'Tự chủ thời gian học mọi lúc mọi nơi trên cả máy tính và điện thoại.',
      badge: 'Đa nền tảng',
    },
    {
      icon: Award,
      title: 'Giảng viên xuất sắc 950+ TOEIC',
      desc: 'Đội ngũ giáo viên tận tâm, đồng hành giải đáp thắc mắc trong suốt khóa học.',
      badge: 'Top 1% GV',
    },
  ];

  const quickStats = [
    { value: '50.000+', label: 'Học viên theo học' },
    { value: '98.4%', label: 'Đạt mục tiêu đầu ra' },
    { value: '4.9/5★', label: 'Đánh giá hài lòng' },
  ];

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-indigo-900 p-8 sm:p-12 lg:p-14 text-white flex flex-col justify-between min-h-[240px] lg:min-h-full lg:w-5/12 xl:w-1/2 select-none">
      {/* Họa tiết nền: Lưới chấm tinh tế */}
      <div
        className="absolute inset-0 pointer-events-none opacity-15"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Quầng sáng Aurora đa sắc */}
      <div className="absolute -top-32 -left-32 w-[420px] h-[420px] bg-indigo-500/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-32 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 left-1/4 w-96 h-96 bg-purple-500/25 rounded-full blur-3xl pointer-events-none" />

      {/* Phần trên: Logo, Tên thương hiệu & Huy hiệu */}
      <div className="relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 lg:mb-10">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 p-0.5 shadow-lg shadow-indigo-500/30">
              <div className="w-full h-full rounded-[14px] bg-slate-950/30 backdrop-blur-md flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black tracking-tight leading-tight text-white">
                  TOEIC Master
                </h2>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
                  PRO
                </span>
              </div>
              <p className="text-[11px] text-indigo-300/80 font-medium mt-0.5">
                Hệ sinh thái luyện thi thông minh
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-white shadow-sm">
            <BadgeCheck className="w-4 h-4 text-amber-300 shrink-0" />
            <span>Khóa học TOEIC chuẩn quốc tế</span>
          </div>
        </div>

        {/* Tiêu đề & mô tả tập trung vào Khóa học */}
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Lộ trình cá nhân hóa chuẩn Format ETS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight leading-snug lg:leading-[1.22] mb-4 text-white">
            Học TOEIC online chất lượng cao,{' '}
            <span className="bg-gradient-to-r from-amber-200 via-indigo-200 to-sky-200 bg-clip-text text-transparent">
              bứt phá mục tiêu điểm số
            </span>{' '}
            cùng các khóa học hàng đầu
          </h1>
          <p className="text-indigo-100/85 text-sm sm:text-[15px] leading-relaxed mb-7">
            Sở hữu trọn đời các khóa học TOEIC từ mất gốc đến 850+. Bài giảng video chi tiết, tài liệu độc quyền và hỗ trợ giải đáp chuyên sâu 24/7.
          </p>
        </div>

        {/* Dải thống kê nổi bật */}
        <div className="hidden sm:grid grid-cols-3 gap-3 max-w-xl mb-7">
          {quickStats.map((st, i) => (
            <div
              key={i}
              className="px-4 py-3 rounded-2xl bg-white/[0.06] backdrop-blur-md border border-white/10 text-left"
            >
              <p className="text-lg sm:text-xl font-black text-white tracking-tight">{st.value}</p>
              <p className="text-[11px] text-indigo-200/80 font-medium mt-0.5">{st.label}</p>
            </div>
          ))}
        </div>

        {/* 3 Thẻ tính năng về khóa học */}
        <div className="hidden sm:grid sm:grid-cols-1 gap-3 max-w-xl">
          {features.map((item, idx) => (
            <div
              key={idx}
              className="group flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 hover:border-white/20 transition-all duration-200"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/30 to-blue-500/30 border border-white/15 flex items-center justify-center shrink-0 mt-0.5 text-white group-hover:scale-105 transition-transform">
                <item.icon className="w-5 h-5 text-indigo-200" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-white leading-tight">{item.title}</h3>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/10 text-indigo-200 shrink-0">
                    {item.badge}
                  </span>
                </div>
                <p className="text-xs text-indigo-200/80 mt-1 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Phần dưới: Lời chứng thực học viên mua khóa học */}
      <div className="relative z-10 hidden lg:block mt-8 pt-6 border-t border-white/10">
        <div className="p-5 rounded-2xl bg-white/[0.08] backdrop-blur-xl border border-white/15 shadow-xl">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="w-4 h-4 fill-amber-300 text-amber-300" />
              ))}
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-white">
              <Users className="w-3.5 h-3.5 text-amber-300" />
              <span>50.000+ học viên tin tưởng</span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-indigo-50/95 italic leading-relaxed mb-3.5">
            "Khóa học TOEIC 750+ rất chi tiết và dễ hiểu, video bài giảng bài bản giúp mình đạt 865 TOEIC ngay lần thi đầu tiên."
          </p>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-300 to-orange-400 text-slate-950 font-black text-xs flex items-center justify-center ring-2 ring-white/30 shrink-0">
              MQ
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-white leading-tight">
                Nguyễn Minh Quân
              </p>
              <p className="text-[11px] text-indigo-200/80 leading-tight mt-0.5">
                Học viên khóa Chinh Phục TOEIC 800+ • Đạt 865/990
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
