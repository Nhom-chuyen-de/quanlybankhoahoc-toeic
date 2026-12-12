// components/ui/Button.jsx

const variants = {
  primary:
    'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white border border-transparent shadow-xs focus-visible:ring-[#1D4ED8] dark:bg-blue-600 dark:hover:bg-blue-700',
  secondary:
    'bg-white hover:bg-slate-50 text-[#0F172A] border border-[#E2E8F0] shadow-xs focus-visible:ring-[#1D4ED8] dark:bg-[#111827] dark:text-slate-200 dark:border-[#1F2937] dark:hover:bg-slate-800',
  outline:
    'bg-transparent hover:bg-slate-100 text-[#0F172A] border border-[#E2E8F0] focus-visible:ring-[#1D4ED8] dark:text-slate-200 dark:border-[#1F2937] dark:hover:bg-slate-800',
  danger:
    'bg-rose-600 hover:bg-rose-700 text-white border border-transparent shadow-xs focus-visible:ring-rose-600',
  ghost:
    'bg-transparent hover:bg-slate-100 text-[#475569] hover:text-[#0F172A] border border-transparent focus-visible:ring-[#1D4ED8] dark:hover:bg-slate-800 dark:text-slate-300 dark:hover:text-slate-100',
  success:
    'bg-emerald-600 hover:bg-emerald-700 text-white border border-transparent shadow-xs focus-visible:ring-emerald-600',
  warning:
    'bg-amber-600 hover:bg-amber-700 text-white border border-transparent shadow-xs focus-visible:ring-amber-600',
};

const sizes = {
  xs: 'px-2.5 py-1.5 text-xs',
  sm: 'px-3 py-2 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-base',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon: Icon = null,
  iconPosition = 'left',
  className = '',
  onClick,
  type = 'button',
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`
        inline-flex items-center justify-center gap-2 rounded-lg font-medium
        transition-colors duration-150
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-[#0B1120]
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant] ?? variants.primary}
        ${sizes[size] ?? sizes.md}
        ${className}
      `}
      {...rest}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
        </svg>
      )}
      {!loading && Icon && iconPosition === 'left' && <Icon className="h-4 w-4 shrink-0" />}
      {children}
      {!loading && Icon && iconPosition === 'right' && <Icon className="h-4 w-4 shrink-0" />}
    </button>
  );
}
