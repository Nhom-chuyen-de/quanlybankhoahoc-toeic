// components/ui/Card.jsx

export default function Card({ children, className = '', padding = true, hover = false }) {
  return (
    <div
      className={`
        bg-white dark:bg-[#111827] rounded-xl border border-[#E2E8F0] dark:border-[#1F2937]
        shadow-xs
        ${padding ? 'p-5' : ''}
        ${hover ? 'hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm transition-all duration-150 cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, actions, className = '' }) {
  return (
    <div className={`flex items-start justify-between gap-4 mb-4 ${className}`}>
      <div>
        <h3 className="text-base font-semibold text-[#0F172A] dark:text-slate-100">{title}</h3>
        {subtitle && <p className="text-sm text-[#475569] dark:text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
