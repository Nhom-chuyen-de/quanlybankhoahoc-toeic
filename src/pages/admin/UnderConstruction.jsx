// pages/admin/UnderConstruction.jsx
// Trang giữ chỗ cho các trang chưa xây dựng
import { Construction } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';

export default function UnderConstruction({ title, subtitle, breadcrumbs = [] }) {
  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} breadcrumbs={breadcrumbs} />
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-16 h-16 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl flex items-center justify-center mb-5">
          <Construction className="h-8 w-8 text-amber-600 dark:text-amber-400" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">Đang xây dựng</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
          Tính năng này đang được phát triển và sẽ sớm ra mắt. Vui lòng quay lại sau.
        </p>
      </div>
    </div>
  );
}
