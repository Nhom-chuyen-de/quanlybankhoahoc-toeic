// components/shared/PageHeader.jsx

export default function PageHeader({
  title,
  subtitle,
  actions,
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-xl font-semibold text-[#0F172A] dark:text-slate-100">{title}</h1>
        {subtitle && <p className="text-sm text-[#475569] dark:text-slate-400 mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-3 shrink-0">{actions}</div>}
    </div>
  );
}
