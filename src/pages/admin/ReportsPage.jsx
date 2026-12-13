// src/pages/admin/ReportsPage.jsx
import { useState, useEffect } from 'react';
import {
  BarChart3, Users, BookOpen, TrendingUp, Download,
  Filter, Plus, Trash2, Clock, RefreshCw
} from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import { useToastContext } from '../../contexts/ToastContext';
import { reportCategories } from '../../mock/reports';
import { reportService, courseService, classService, dashboardService } from '../../services/adminService';

const categoryIconMap = {
  Users: Users,
  BookOpen: BookOpen,
  TrendingUp: TrendingUp,
};
const statColorMap = {
  indigo: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400',
  blue: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400',
  green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
  red: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400',
};

const formatBadge = {
  CSV: { color: 'blue', label: 'CSV (.csv)' },
};
const reportTypeLabels = {
  users: 'Người dùng',
  courses: 'Khóa học',
  revenue: 'Doanh thu',
};
const formatDateTimeInput = (date) => {
  const pad = (value) => String(value).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export default function ReportsPage() {
  const toast = useToastContext();
  const showToast = (msg, type = 'success') => {
    if (typeof toast === 'function') toast(msg, type);
    else if (toast?.showToast) toast.showToast(msg, type);
    else if (type === 'error' && toast?.error) toast.error(msg);
    else if (toast?.success) toast.success(msg);
  };

  // Selected Category (1 of 3: users, courses, revenue)
  const [selectedType, setSelectedType] = useState('revenue');

  // Filter Form State - Định dạng dd/MM/yyyy HH:mm
  const [startDate, setStartDate] = useState(() => {
    const now = new Date();
    return formatDateTimeInput(new Date(now.getFullYear(), now.getMonth(), 1));
  });
  const [endDate, setEndDate] = useState(() => formatDateTimeInput(new Date()));
  const [courseFilter, setCourseFilter] = useState('all');
  const [classFilter, setClassFilter] = useState('all');
  const [exportFormat, setExportFormat] = useState('CSV');
  const [isGenerating, setIsGenerating] = useState(false);

  // Generated Reports List State
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState([]);
  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [deleteId, setDeleteId] = useState(null);

  const loadReportData = async () => {
    try {
      const [reportResult, courseResult, classResult, statsResult] = await Promise.all([
        reportService.list({ page: 1, limit: 100 }),
        courseService.getCourses({ page: 1, limit: 100 }),
        classService.list({ page: 1, limit: 100 }),
        dashboardService.getStats(),
      ]);
      setReports(reportResult);
      setCourses(courseResult);
      setClasses(classResult);
      setStats(statsResult);
    } catch (error) { showToast(error.message || 'Không tải được báo cáo.', 'error'); }
  };
  useEffect(() => { loadReportData(); }, []);

  // Handle Generate Report - Tên theo mẫu: Báo cáo {loại} {từ ngày} - {đến ngày}
  const handleGenerateReport = async (e) => {
    e.preventDefault();
    setIsGenerating(true);

    try {
      const report = await reportService.generate({ type: selectedType, format: exportFormat, startDate, endDate, courseId: courseFilter, classId: classFilter });
      const typeLabel = report.typeLabel || reportTypeLabels[report.type] || 'Báo cáo';
      setReports((previous) => [{ ...report, typeLabel }, ...previous]);
      showToast(`Đã tạo báo cáo ${typeLabel} (${report.rowCount ?? 0} dòng) dạng CSV.`);
    } catch (error) { showToast(error.message || 'Không tạo được báo cáo.', 'error'); }
    finally { setIsGenerating(false); }
  };

  // Handle Delete Report
  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    try { await reportService.remove(deleteId); setReports((prev) => prev.filter((r) => r.id !== deleteId)); showToast('Đã xóa tệp báo cáo khỏi bộ lưu trữ'); }
    catch (error) { showToast(error.message || 'Không xóa được báo cáo.', 'error'); }
    setDeleteId(null);
  };

  const handleDownload = async (report) => {
    try { await reportService.download(report.id); }
    catch (error) { showToast(error.message || 'Không tải được báo cáo.', 'error'); }
  };

  // Table Columns - Đã bỏ cột "Mã tệp" và "Dung lượng", Người tạo chỉ hiện họ tên
  const columns = [
    {
      header: 'Tên báo cáo',
      accessor: 'name',
      render: (_, row) => (
        <div className="max-w-md flex items-center gap-2.5">
          <Badge color={formatBadge[row.format]?.color || 'gray'} size="sm">
            {row.format}
          </Badge>
          <span className="font-semibold text-gray-900 dark:text-gray-100 text-sm line-clamp-1">
            {row.name}
          </span>
        </div>
      ),
    },
    {
      header: 'Phân loại',
      accessor: 'typeLabel',
      render: (typeLabel) => (
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
          {typeLabel}
        </span>
      ),
    },
    {
      header: 'Người tạo',
      accessor: 'author',
      render: (author) => (
        <span className="text-xs font-medium text-gray-800 dark:text-gray-200">{author}</span>
      ),
    },
    {
      header: 'Ngày tạo',
      accessor: 'createdAt',
      render: (createdAt) => (
        <span className="text-xs font-mono text-gray-600 dark:text-gray-400">{createdAt}</span>
      ),
    },
    {
      header: 'Hết hạn (30 ngày)',
      accessor: 'expiresAt',
      render: (expiresAt) => (
        <div className="flex items-center gap-1 text-xs font-mono text-gray-500">
          <Clock className="w-3.5 h-3.5 text-gray-400" />
          <span>{expiresAt}</span>
        </div>
      ),
    },
    {
      header: 'Thao tác',
      accessor: 'actions',
      render: (_, row) => (
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDownload(row)}
            className="text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 flex items-center gap-1 text-xs"
          >
            <Download className="w-3.5 h-3.5" />
            Tải về
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDeleteId(row.id)}
            className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 p-1.5"
            title="Xóa tệp lưu"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Báo cáo & Thống kê"
        subtitle="Tạo và tải báo cáo từ dữ liệu SQL Server: người dùng, khóa học và doanh thu"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = categoryIconMap[stat.icon] || (stat.icon === 'Clock' ? Clock : BarChart3);
          const colorClass = statColorMap[stat.color] || statColorMap.indigo;
          return (
            <div key={stat.id} className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
                <span className={`w-9 h-9 rounded-lg flex items-center justify-center ${colorClass}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <p className="mt-3 text-xl font-bold text-slate-900 dark:text-slate-100">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* 3 THẺ CHỌN LOẠI BÁO CÁO */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {reportCategories.map((cat) => {
          const Icon = categoryIconMap[cat.icon] || BarChart3;
          const isSelected = selectedType === cat.id;

          return (
            <div
              key={cat.id}
              onClick={() => setSelectedType(cat.id)}
              className={`
                p-5 rounded-xl border cursor-pointer transition-colors duration-150 group
                ${isSelected
                  ? 'bg-white dark:bg-[#111827] border-blue-700 dark:border-blue-500 ring-1 ring-blue-700/20'
                  : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }
              `}
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  isSelected
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                  isSelected
                    ? 'text-blue-700 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-400'
                    : 'text-slate-500 bg-slate-100 dark:bg-slate-800 dark:text-slate-400'
                }`}>
                  {isSelected ? 'Đang chọn' : 'Chọn loại'}
                </span>
              </div>

              <h3 className="font-semibold text-base text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                {cat.title}
              </h3>

              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                {cat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* FORM BỘ LỌC VÀ NÚT TẠO BÁO CÁO */}
      <div className="bg-white dark:bg-[#111827] p-5 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
              Cấu hình phạm vi xuất dữ liệu
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Loại đang chọn: <strong className="text-blue-700 dark:text-blue-400 font-semibold">
              {reportCategories.find((c) => c.id === selectedType)?.title}
            </strong>
          </span>
        </div>

        <form onSubmit={handleGenerateReport} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-end">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Từ ngày
            </label>
            <Input
              type="text"
              placeholder="dd/MM/yyyy HH:mm"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Đến ngày
            </label>
            <Input
              type="text"
              placeholder="dd/MM/yyyy HH:mm"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Khóa học
            </label>
            <Select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
            >
              <option value="all">Tất cả khóa học</option>
              {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
            </Select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Lớp học
            </label>
            <Select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
            >
              <option value="all">Tất cả lớp học</option>
              {classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </Select>
          </div>

          <div className="flex gap-2">
            <div className="w-28 shrink-0">
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Định dạng
              </label>
              <Select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value)}
              >
                <option value="CSV">CSV (.csv)</option>
              </Select>
            </div>

            <Button
              type="submit"
              disabled={isGenerating}
              className="flex-1 bg-blue-700 hover:bg-blue-800 text-white flex items-center justify-center gap-1.5 text-xs h-10 mt-auto"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Đang xuất...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Tạo báo cáo
                </>
              )}
            </Button>
          </div>
        </form>
      </div>

      {/* BẢNG BÁO CÁO ĐÃ TẠO */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-base text-slate-900 dark:text-slate-100">
              Báo cáo đã tạo
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Các tệp báo cáo được lưu trữ trong vòng 30 ngày kể từ lúc sinh dữ liệu
            </p>
          </div>
          <Badge color="blue" size="sm">{reports.length} tệp sẵn sàng</Badge>
        </div>

        <Table
          columns={columns}
          data={reports}
          pageSize={6}
          emptyText="Chưa có báo cáo nào được sinh"
        />
      </div>

      {/* CONFIRM DIALOG XÓA BÁO CÁO */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleConfirmDelete}
        title="Xóa tệp báo cáo"
        description="Bạn có chắc chắn muốn xóa tệp báo cáo này khỏi bộ nhớ lưu tạm? Tệp sẽ không thể khôi phục."
        confirmLabel="Xóa tệp"
        cancelLabel="Hủy"
        variant="danger"
      />
    </div>
  );
}
