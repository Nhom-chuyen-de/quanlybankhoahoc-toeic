// components/shared/EmptyState.jsx
import { InboxIcon } from 'lucide-react';

export default function EmptyState({
  icon: Icon = InboxIcon,
  title = 'Không có dữ liệu',
  description = 'Chưa có bản ghi nào được tìm thấy.',
  action,
  className = '',
}) {
  return (
    <div className={`flex flex-col items-center justify-center py-14 px-4 text-center ${className}`}>
      <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-[#E2E8F0] dark:border-[#1F2937] mb-4">
        <Icon className="h-8 w-8 text-slate-400 dark:text-slate-500" />
      </div>
      <h3 className="text-base font-semibold text-[#0F172A] dark:text-slate-200 mb-1">{title}</h3>
      <p className="text-sm text-[#475569] dark:text-slate-400 max-w-sm">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
