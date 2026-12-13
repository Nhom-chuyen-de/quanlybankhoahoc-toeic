// components/ui/Badge.jsx

const colorMap = {
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  red: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
  danger: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
  pink: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
  yellow: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  warning: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  orange: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  blue: 'bg-blue-50 text-[#1D4ED8] border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60',
  primary: 'bg-blue-50 text-[#1D4ED8] border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60',
  indigo: 'bg-blue-50 text-[#1D4ED8] border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60',
  teal: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800/60',
  purple: 'bg-slate-100 text-slate-700 border-slate-300/80 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
  gray: 'bg-slate-100 text-[#475569] border-[#E2E8F0] dark:bg-slate-800/80 dark:text-slate-300 dark:border-[#1F2937]',
  slate: 'bg-slate-100 text-[#475569] border-[#E2E8F0] dark:bg-slate-800/80 dark:text-slate-300 dark:border-[#1F2937]',
};

const sizeMap = {
  xs: 'text-[11px] px-1.5 py-0.5',
  sm: 'text-xs px-2 py-0.5',
  md: 'text-xs px-2.5 py-1',
};

export default function Badge({ children, color, variant, size = 'sm', className = '' }) {
  const resolvedColor = color ?? variant ?? 'gray';
  const sizeClass = sizeMap[size] ?? sizeMap.sm;

  return (
    <span
      className={`inline-flex items-center font-medium rounded-md border ${sizeClass} ${colorMap[resolvedColor] ?? colorMap.gray} ${className}`}
    >
      {children}
    </span>
  );
}
