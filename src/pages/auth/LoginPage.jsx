// src/pages/auth/LoginPage.jsx
import React, { useState, useEffect } from 'react';
import { useSearchParams, useLocation, Link } from 'react-router-dom';
import { LogIn, UserPlus, Sun, Moon, ArrowLeft } from 'lucide-react';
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
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] flex flex-col lg:flex-row text-slate-900 dark:text-slate-100 font-sans transition-colors selection:bg-blue-700 selection:text-white">
      {/* Cột trái: Thông tin TOEIC Master */}
      <AuthBrandPanel />

      {/* Cột phải: Form xác thực */}
      <main className="flex-1 flex flex-col justify-between p-4 sm:p-8 lg:p-12">
        {/* Thanh điều hướng gọn phía trên */}
        <div className="w-full max-w-[440px] mx-auto flex items-center justify-between gap-4 pb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Trang chủ</span>
          </Link>

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        {/* Khối form chính */}
        <div className="w-full max-w-[440px] mx-auto my-auto bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 sm:p-8">
          {isForgotPassword ? (
            <ForgotPasswordForm onBackToLogin={() => setIsForgotPassword(false)} />
          ) : (
            <>
              <div className="mb-6">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {tab === 'login' ? 'Đăng nhập tài khoản' : 'Tạo tài khoản học viên'}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {tab === 'login'
                    ? 'Truy cập không gian học tập, lớp học và lịch sử thi thử của bạn.'
                    : 'Đăng ký để lưu tiến độ học tập và kích hoạt khóa học trực tuyến.'}
                </p>
              </div>

              {/* Thanh chuyển tab */}
              <div
                role="tablist"
                aria-label="Tùy chọn xác thực"
                className="grid grid-cols-2 p-1 mb-6 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-xs sm:text-sm font-medium"
              >
                <button
                  type="button"
                  role="tab"
                  id="tab-login"
                  aria-selected={tab === 'login'}
                  aria-controls="panel-login"
                  onClick={() => setTab('login')}
                  className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md transition-colors ${
                    tab === 'login'
                      ? 'bg-white dark:bg-[#111827] text-slate-900 dark:text-white shadow-xs font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Đăng nhập</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  id="tab-register"
                  aria-selected={tab === 'register'}
                  aria-controls="panel-register"
                  onClick={() => setTab('register')}
                  className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md transition-colors ${
                    tab === 'register'
                      ? 'bg-white dark:bg-[#111827] text-slate-900 dark:text-white shadow-xs font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Đăng ký</span>
                </button>
              </div>

              {tab === 'login' ? (
                <div id="panel-login" role="tabpanel" aria-labelledby="tab-login">
                  <LoginForm onForgotPassword={() => setIsForgotPassword(true)} />
                </div>
              ) : (
                <div id="panel-register" role="tabpanel" aria-labelledby="tab-register">
                  <RegisterForm onSuccess={() => setTab('login')} />
                </div>
              )}
            </>
          )}
        </div>

        {/* Chân trang hỗ trợ */}
        <div className="w-full max-w-[440px] mx-auto pt-6 text-center">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cần hỗ trợ? Liên hệ{' '}
            <span className="font-medium text-slate-700 dark:text-slate-300">1900 6868</span> hoặc{' '}
            <a
              href="mailto:cskh@toeicmaster.vn"
              className="text-blue-700 dark:text-blue-400 hover:underline font-medium"
            >
              cskh@toeicmaster.vn
            </a>
          </p>
        </div>
      </main>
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
