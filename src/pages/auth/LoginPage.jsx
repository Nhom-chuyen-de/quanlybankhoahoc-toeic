import React, { useState, useEffect } from 'react';
import { useSearchParams, useLocation, Link } from 'react-router-dom';
import { LogIn, UserPlus, Sun, Moon, ShieldCheck, ArrowLeft } from 'lucide-react';
import AuthBrandPanel from './components/AuthBrandPanel';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import ForgotPasswordForm from './components/ForgotPasswordForm';
import { ToastProvider } from '../../contexts/ToastContext';

function LoginPageContent() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const paramTab = searchParams.get('tab');
  const tab =
    paramTab === 'register' || (!paramTab && location.state?.tab === 'register')
      ? 'register'
      : 'login';

  const setTab = (nextTab) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('tab', nextTab);
        return next;
      },
      { replace: true }
    );
  };

  const [isForgotPassword, setIsForgotPassword] = useState(false);

  // Quản lý chế độ sáng / tối đồng bộ toàn ứng dụng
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

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col lg:flex-row text-slate-800 dark:text-slate-100 font-sans transition-colors selection:bg-indigo-500 selection:text-white">
      {/* CỘT TRÁI (Khối giới thiệu thương hiệu) */}
      <AuthBrandPanel />

      {/* CỘT PHẢI (Form xác thực với hiệu ứng nền Aurora tinh tế) */}
      <div className="w-full lg:w-7/12 xl:w-1/2 flex items-center justify-center p-4 sm:p-8 lg:p-12 relative overflow-hidden">
        {/* Quầng sáng trang trí nền cột phải */}
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-blue-500/10 dark:bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-lg bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl shadow-[0_20px_60px_-15px_rgba(15,23,42,0.1)] dark:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.6)] border border-slate-200/80 dark:border-slate-800 p-6 sm:p-10 relative transition-all overflow-hidden">
          {/* Thanh điểm nhấn gradient trên đỉnh card */}
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-indigo-600 via-blue-500 to-purple-600" />

          {/* Nút bật/tắt Dark Mode góc trên phải card */}
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            className="absolute top-5 right-5 sm:top-7 sm:right-7 p-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-600/30"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          {/* Màn hình Quên Mật Khẩu */}
          {isForgotPassword ? (
            <ForgotPasswordForm onBackToLogin={() => setIsForgotPassword(false)} />
          ) : (
            <>
              {/* Tiêu đề & Phụ đề đổi theo Tab */}
              <div className="pr-12 mb-6">
                <Link
                  to="/store"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 mb-3 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Quay lại trang bán khóa học</span>
                </Link>
                <div className="block">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Cổng xác thực tài khoản</span>
                  </span>
                </div>
                <h2 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {tab === 'login' ? 'Chào mừng bạn trở lại!' : 'Đăng ký tài khoản học viên'}
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {tab === 'login'
                    ? 'Đăng nhập để vào không gian học tập và quản lý các khóa học của bạn.'
                    : 'Tạo tài khoản học viên để nhận ưu đãi khóa học và trải nghiệm bài học dùng thử miễn phí.'}
                </p>
              </div>

              {/* Thanh chuyển tab dạng segmented hiện đại */}
              <div
                role="tablist"
                aria-label="Tùy chọn xác thực"
                className="grid grid-cols-2 p-1.5 mb-6 rounded-2xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/60 dark:border-slate-700/60 text-xs sm:text-sm font-medium"
              >
                <button
                  type="button"
                  role="tab"
                  id="tab-login"
                  aria-selected={tab === 'login'}
                  aria-controls="panel-login"
                  onClick={() => setTab('login')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl transition-all duration-200 ${
                    tab === 'login'
                      ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-600/25 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <LogIn className="w-4 h-4" />
                  <span>Đăng nhập</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  id="tab-register"
                  aria-selected={tab === 'register'}
                  aria-controls="panel-register"
                  onClick={() => setTab('register')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl transition-all duration-200 ${
                    tab === 'register'
                      ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-600/25 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Đăng ký</span>
                </button>
              </div>

              {/* Nội dung Form tương ứng */}
              <div className="transition-opacity duration-200">
                {tab === 'login' ? (
                  <div id="panel-login" role="tabpanel" aria-labelledby="tab-login">
                    <LoginForm onForgotPassword={() => setIsForgotPassword(true)} />
                  </div>
                ) : (
                  <div id="panel-register" role="tabpanel" aria-labelledby="tab-register">
                    <RegisterForm onSuccess={() => setTab('login')} />
                  </div>
                )}
              </div>
            </>
          )}

          {/* Chân card */}
          <div className="mt-8 pt-5 border-t border-slate-100 dark:border-slate-800/80 text-center">
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              Hotline hỗ trợ 24/7: <span className="font-semibold text-slate-600 dark:text-slate-300">1900 6868</span> •{' '}
              <a href="mailto:cskh@toeicmaster.vn" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium transition-colors">
                cskh@toeicmaster.vn
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <ToastProvider>
      <LoginPageContent />
    </ToastProvider>
  );
}
