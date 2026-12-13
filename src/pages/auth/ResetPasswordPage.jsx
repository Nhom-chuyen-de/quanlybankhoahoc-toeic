// src/pages/auth/ResetPasswordPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Lock, Eye, EyeOff, CheckCircle2, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import AuthBrandPanel from './components/AuthBrandPanel';
import { studentAuthService } from '../../services/studentService';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const email = searchParams.get('email') || '';
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Xác nhận ngầm khi người dùng mở liên kết từ Email
  useEffect(() => {
    if (!email || !token) return;
    studentAuthService
      .confirmReset({ email, token })
      .then(() => {
        try {
          const bc = new BroadcastChannel('toeic_password_reset');
          bc.postMessage({ type: 'RESET_EMAIL_CONFIRMED', email, token });
          bc.close();
        } catch {
          // ignore
        }
      })
      .catch(() => {
        // silent
      });
  }, [email, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setError('Mật khẩu mới phải có tối thiểu 6 ký tự');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không trùng khớp');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const res = await studentAuthService.resetPassword({
        email: email.trim(),
        token,
        newPassword,
      });
      setIsLoading(false);
      if (res.success) {
        setIsSuccess(true);
      }
    } catch (err) {
      setIsLoading(false);
      setError(err.message || 'Liên kết đặt lại mật khẩu đã hết hạn hoặc không hợp lệ.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] flex flex-col lg:flex-row text-slate-900 dark:text-slate-100 font-sans">
      <AuthBrandPanel />

      <main className="flex-1 flex flex-col justify-between p-4 sm:p-8 lg:p-12">
        <div className="w-full max-w-[440px] mx-auto pb-4">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại đăng nhập</span>
          </Link>
        </div>

        <div className="w-full max-w-[440px] mx-auto my-auto bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 sm:p-8">
          <div className="space-y-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Khôi phục mật khẩu
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Thiết lập mật khẩu mới cho tài khoản {email ? <span className="font-medium text-slate-800 dark:text-slate-200">{email}</span> : 'của bạn'}.
              </p>
            </div>

            {isSuccess ? (
              <div className="space-y-4">
                <div
                  role="status"
                  className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs space-y-1.5"
                >
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Đổi mật khẩu thành công</span>
                  </div>
                  <p className="leading-relaxed">
                    Mật khẩu mới của bạn đã được cập nhật. Bạn có thể đăng nhập ngay bây giờ.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/login', { replace: true })}
                  className="w-full h-11 flex items-center justify-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 font-medium text-sm text-white transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại trang đăng nhập</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {error && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="new-password"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Mật khẩu mới <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      id="new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Tối thiểu 6 ký tự"
                      autoComplete="new-password"
                      className="w-full h-11 pl-10 pr-10 rounded-lg border border-slate-300 dark:border-slate-700 focus:border-blue-700 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-700/20 text-sm transition-colors outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400"
                    />
                    <button
                      type="button"
                      aria-label={showNewPassword ? 'Ẩn mật khẩu mới' : 'Hiển thị mật khẩu mới'}
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirm-password"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Xác nhận mật khẩu mới <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      id="confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Nhập lại mật khẩu mới"
                      autoComplete="new-password"
                      className="w-full h-11 pl-10 pr-10 rounded-lg border border-slate-300 dark:border-slate-700 focus:border-blue-700 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-700/20 text-sm transition-colors outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400"
                    />
                    <button
                      type="button"
                      aria-label={showConfirmPassword ? 'Ẩn mật khẩu xác nhận' : 'Hiển thị mật khẩu xác nhận'}
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 flex items-center justify-center gap-2 px-4 rounded-lg font-medium text-sm text-white bg-blue-700 hover:bg-blue-800 active:bg-blue-900 disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang lưu mật khẩu...</span>
                    </>
                  ) : (
                    <span>Đặt lại mật khẩu</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="w-full max-w-[440px] mx-auto pt-6 text-center">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            TOEIC Master • Hệ thống luyện thi &amp; đào tạo trực tuyến
          </p>
        </div>
      </main>
    </div>
  );
}
