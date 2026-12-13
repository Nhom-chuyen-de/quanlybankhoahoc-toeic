// src/pages/auth/components/LoginForm.jsx
import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, AlertCircle, Ban } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { ROLES, ROLE_HOME } from '../../../constants/roles';
import { useToastContext } from '../../../contexts/ToastContext';
import { studentAuthService } from '../../../services/studentService';

export default function LoginForm({ onForgotPassword }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const toast = useToastContext();

  const resolvePostLoginPath = useCallback((userRole) => {
    if (userRole === ROLES.STUDENT) {
      const candidate = location.state?.redirectTo || searchParams.get('redirect');
      if (candidate && candidate.startsWith('/') && !candidate.startsWith('//')) {
        return candidate;
      }
      try {
        if (sessionStorage.getItem('pending_store_action')) {
          return '/store';
        }
      } catch {
        // ignore
      }
    } else {
      try {
        sessionStorage.removeItem('pending_store_action');
      } catch {
        // ignore
      }
    }
    return ROLE_HOME[userRole] || '/hoc-vien';
  }, [location.state, searchParams]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Lỗi form validation
  const [errors, setErrors] = useState({});

  // Banner lỗi xác thực từ API
  const [mockErrorBanner, setMockErrorBanner] = useState(null); // 'wrong_credentials' | 'account_locked' | 'network_error' | null

  // Lắng nghe sự kiện đăng nhập Google thành công từ Tab mới (/auth/google)
  useEffect(() => {
    let bc = null;
    try {
      bc = new BroadcastChannel('toeic_google_oauth');
      bc.onmessage = (event) => {
        if (event.data?.type === 'GOOGLE_AUTH_SUCCESS' && event.data?.user) {
          login(event.data.user, event.data.token);
          toast.success('Đăng nhập Google thành công!');
          navigate(resolvePostLoginPath(event.data.user.vaiTro), { replace: true });
        }
      };
    } catch {
      // Fallback sang storage listener
    }

    const handleStorageChange = (e) => {
      if (e.key === 'auth_user' && e.newValue) {
        try {
          const syncedUser = JSON.parse(e.newValue);
          if (syncedUser?.vaiTro) {
            login(syncedUser, localStorage.getItem('auth_token'));
            navigate(resolvePostLoginPath(syncedUser.vaiTro), { replace: true });
          }
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      if (bc) bc.close();
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [login, navigate, toast, resolvePostLoginPath]);

  // Mở trực tiếp trang Đăng nhập Google thực tế (https://accounts.google.com/o/oauth2/v2/auth) ở Tab mới
  const handleGoogleLogin = () => {
    const googleClientId =
      import.meta.env.VITE_GOOGLE_CLIENT_ID ||
      '1090097218269-pbtsgcrjfi2j7occtqonga8lk5btio20.apps.googleusercontent.com';
    const envRedirectUri = import.meta.env.VITE_GOOGLE_REDIRECT_URI;
    const appBaseUrl = import.meta.env.BASE_URL || '/';
    const callbackPath = `${appBaseUrl.replace(/\/$/, '')}/auth/google/callback`;
    const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    const redirectUri =
      envRedirectUri && (!/localhost|127\.0\.0\.1/i.test(envRedirectUri) || isLocalHost)
        ? envRedirectUri
        : `${window.location.origin}${callbackPath}`;
    const scope = 'openid email profile';
    const oauthState =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    try {
      localStorage.setItem('google_oauth_state', oauthState);
    } catch {
      // ignore
    }

    const authUrl =
      `https://accounts.google.com/o/oauth2/v2/auth` +
      `?client_id=${encodeURIComponent(googleClientId)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&response_type=token` +
      `&scope=${encodeURIComponent(scope)}` +
      `&state=${encodeURIComponent(oauthState)}` +
      `&prompt=select_account`;

    const newTab = window.open(authUrl, '_blank');
    if (!newTab) {
      window.location.href = authUrl;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMockErrorBanner(null);

    const newErrors = {};
    if (!email.trim()) {
      newErrors.email = 'Vui lòng nhập email';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email không đúng định dạng';
    }

    if (!password) {
      newErrors.password = 'Vui lòng nhập mật khẩu';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      const res = await studentAuthService.login({ email, password, rememberMe });
      setIsLoading(false);

      if (res.success && res.data) {
        const loggedUser = login(res.data.user, res.data.token);
        toast.success(`Đăng nhập thành công! Chào mừng ${loggedUser.hoTen}`);
        const targetPath = resolvePostLoginPath(loggedUser.vaiTro);
        navigate(targetPath);
        return;
      }
    } catch (apiErr) {
      setIsLoading(false);
      if (apiErr.isNetworkError) {
        setMockErrorBanner('network_error');
        toast.error('Không thể kết nối đến máy chủ Backend. Vui lòng kiểm tra dịch vụ.');
        return;
      }
      if (apiErr.message?.includes('khóa')) {
        setMockErrorBanner('account_locked');
        toast.warning('Tài khoản đã bị khóa.');
      } else {
        setMockErrorBanner('wrong_credentials');
        toast.error(apiErr.message || 'Email hoặc mật khẩu không chính xác.');
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Nút đăng nhập Google */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        className="w-full h-11 flex items-center justify-center gap-2.5 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-medium text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-700/20"
      >
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
          />
        </svg>
        <span>Tiếp tục với Google</span>
      </button>

      {/* Đường phân cách */}
      <div className="relative flex items-center justify-center my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200 dark:border-slate-800" />
        </div>
        <span className="relative px-3 bg-white dark:bg-[#111827] text-xs text-slate-500 dark:text-slate-400">
          Hoặc dùng email và mật khẩu
        </span>
      </div>

      {/* Banner lỗi xác thực */}
      {mockErrorBanner === 'wrong_credentials' && (
        <div
          role="alert"
          className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Email hoặc mật khẩu không đúng. Vui lòng kiểm tra lại.</span>
        </div>
      )}

      {mockErrorBanner === 'account_locked' && (
        <div
          role="alert"
          className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2"
        >
          <Ban className="w-4 h-4 shrink-0" />
          <span>Tài khoản đã bị khóa. Vui lòng liên hệ ban quản trị để được hỗ trợ.</span>
        </div>
      )}

      {mockErrorBanner === 'network_error' && (
        <div
          role="alert"
          className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Không thể kết nối đến máy chủ Backend. Vui lòng khởi động dịch vụ Backend.</span>
        </div>
      )}

      {/* Form nhập liệu */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Email */}
        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Email <span className="text-rose-600">*</span>
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
              <Mail className="w-4 h-4" />
            </span>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: null }));
              }}
              placeholder="email@example.com"
              className={`w-full h-11 pl-10 pr-3.5 rounded-lg border text-sm transition-colors outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 ${
                errors.email
                  ? 'border-rose-500 focus:border-rose-600 focus:ring-2 focus:ring-rose-500/20'
                  : 'border-slate-300 dark:border-slate-700 focus:border-blue-700 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-700/20'
              }`}
            />
          </div>
          {errors.email && (
            <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium">
              {errors.email}
            </p>
          )}
        </div>

        {/* Mật khẩu */}
        <div>
          <label
            htmlFor="login-password"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Mật khẩu <span className="text-rose-600">*</span>
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
              <Lock className="w-4 h-4" />
            </span>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: null }));
              }}
              placeholder="••••••••"
              className={`w-full h-11 pl-10 pr-10 rounded-lg border text-sm transition-colors outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 ${
                errors.password
                  ? 'border-rose-500 focus:border-rose-600 focus:ring-2 focus:ring-rose-500/20'
                  : 'border-slate-300 dark:border-slate-700 focus:border-blue-700 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-700/20'
              }`}
            />
            <button
              type="button"
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium">
              {errors.password}
            </p>
          )}
        </div>

        {/* Ghi nhớ & Quên mật khẩu */}
        <div className="flex items-center justify-between text-xs pt-0.5">
          <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600 dark:text-slate-400">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 dark:bg-slate-900 accent-blue-700"
            />
            <span>Ghi nhớ đăng nhập (30 ngày)</span>
          </label>

          <button
            type="button"
            onClick={onForgotPassword}
            className="font-medium text-blue-700 dark:text-blue-400 hover:underline focus:outline-none"
          >
            Quên mật khẩu?
          </button>
        </div>

        {/* Nút Đăng nhập */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full h-11 flex items-center justify-center gap-2 px-4 rounded-lg font-medium text-sm text-white bg-blue-700 hover:bg-blue-800 active:bg-blue-900 disabled:opacity-70 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-blue-700/30"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Đang đăng nhập...</span>
            </>
          ) : (
            <>
              <span>Đăng nhập</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
