// components/ui/Toast.jsx
import { useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

const toastConfig = {
  success: {
    icon: CheckCircle,
    bg: 'bg-white dark:bg-[#111827] border-emerald-200 dark:border-emerald-800/70',
    text: 'text-[#0F172A] dark:text-slate-100',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  error: {
    icon: XCircle,
    bg: 'bg-white dark:bg-[#111827] border-rose-200 dark:border-rose-800/70',
    text: 'text-[#0F172A] dark:text-slate-100',
    iconColor: 'text-rose-600 dark:text-rose-400',
  },
  warning: {
    icon: AlertTriangle,
    bg: 'bg-white dark:bg-[#111827] border-amber-200 dark:border-amber-800/70',
    text: 'text-[#0F172A] dark:text-slate-100',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  info: {
    icon: Info,
    bg: 'bg-white dark:bg-[#111827] border-blue-200 dark:border-blue-800/70',
    text: 'text-[#0F172A] dark:text-slate-100',
    iconColor: 'text-[#1D4ED8] dark:text-blue-400',
  },
};

// Single toast item
export function ToastItem({ id, type = 'success', message, onClose, duration = 3500 }) {
  const config = toastConfig[type] ?? toastConfig.success;
  const Icon = config.icon;

  useEffect(() => {
    const timer = setTimeout(() => onClose(id), duration);
    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  return (
    <div
      role="status"
      className={`
        flex items-start gap-3 p-3.5 rounded-xl border shadow-sm
        min-w-72 max-w-sm w-full pointer-events-auto
        animate-in slide-in-from-right-4 fade-in duration-200
        ${config.bg}
      `}
    >
      <Icon className={`h-5 w-5 mt-0.5 shrink-0 ${config.iconColor}`} />
      <p className={`flex-1 text-sm font-medium ${config.text}`}>{message}</p>
      <button
        type="button"
        onClick={() => onClose(id)}
        aria-label="Đóng thông báo"
        className="shrink-0 p-0.5 rounded text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/60"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

// Toast container (rendered at top-right corner)
export function ToastContainer({ toasts, onClose }) {
  return (
    <div className="fixed top-[4.25rem] right-4 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} {...toast} onClose={onClose} />
      ))}
    </div>
  );
}
