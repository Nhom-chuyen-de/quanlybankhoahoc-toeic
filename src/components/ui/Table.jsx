// components/ui/Table.jsx
import { useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

export default function Table({
  columns = [],
  data = [],
  selectable = false,
  selectedIds = [],
  onSelectChange,
  pageSize = 10,
  totalItems,
  currentPage = 1,
  onPageChange,
  loading = false,
  emptyState,
}) {
  // Internal pagination nếu không truyền handler ngoài
  const [internalPage, setInternalPage] = useState(1);
  const isControlled = typeof onPageChange === 'function';
  const page = isControlled ? currentPage : internalPage;
  const total = totalItems ?? data.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const displayData = isControlled
    ? data
    : data.slice((page - 1) * pageSize, page * pageSize);

  const handlePage = (p) => {
    if (isControlled) onPageChange(p);
    else setInternalPage(p);
  };

  const allIds = displayData.map((row) => row.id);
  const allSelected = allIds.length > 0 && allIds.every((id) => selectedIds.includes(id));
  const someSelected = allIds.some((id) => selectedIds.includes(id));

  const toggleAll = () => {
    if (!onSelectChange) return;
    if (allSelected) {
      onSelectChange(selectedIds.filter((id) => !allIds.includes(id)));
    } else {
      onSelectChange([...new Set([...selectedIds, ...allIds])]);
    }
  };

  const toggleOne = (id) => {
    if (!onSelectChange) return;
    if (selectedIds.includes(id)) {
      onSelectChange(selectedIds.filter((x) => x !== id));
    } else {
      onSelectChange([...selectedIds, id]);
    }
  };

  const rangeStart = total === 0 ? 0 : Math.min((page - 1) * pageSize + 1, total);
  const rangeEnd = total === 0 ? 0 : Math.min(page * pageSize, total);

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] dark:border-[#1F2937] bg-white dark:bg-[#111827]">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F8FAFC] dark:bg-[#0B1120] border-b border-[#E2E8F0] dark:border-[#1F2937] text-xs font-semibold text-[#475569] dark:text-slate-400 uppercase tracking-wider">
            <tr>
              {selectable && (
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    ref={(el) => { if (el) el.indeterminate = someSelected && !allSelected; }}
                    onChange={toggleAll}
                    aria-label="Chọn tất cả"
                    className="rounded border-slate-300 dark:border-slate-600 text-[#1D4ED8] focus:ring-[#1D4ED8]"
                  />
                </th>
              )}
              {columns.map((col, idx) => {
                const colKey = col.key || col.accessor || col.dataIndex || `col-${idx}`;
                return (
                  <th
                    key={colKey}
                    className={`px-4 py-3 whitespace-nowrap ${col.headerClass ?? ''}`}
                    style={{ width: col.width }}
                  >
                    {col.title ?? col.header ?? ''}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1F2937]">
            {loading ? (
              Array.from({ length: pageSize }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  {selectable && <td className="px-4 py-3"><div className="h-4 w-4 bg-slate-200 dark:bg-slate-800 rounded" /></td>}
                  {columns.map((col, idx) => (
                    <td key={col.key || col.accessor || idx} className="px-4 py-3">
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : displayData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="py-16 text-center">
                  {emptyState ?? <span className="text-[#475569] dark:text-slate-400">Không có dữ liệu</span>}
                </td>
              </tr>
            ) : (
              displayData.map((row) => (
                <tr
                  key={row.id}
                  className={`
                    transition-colors duration-150
                    ${selectedIds.includes(row.id)
                      ? 'bg-blue-50/70 dark:bg-blue-950/30'
                      : 'bg-white dark:bg-[#111827] hover:bg-[#F8FAFC] dark:hover:bg-slate-800/50'
                    }
                  `}
                >
                  {selectable && (
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(row.id)}
                        onChange={() => toggleOne(row.id)}
                        aria-label={`Chọn dòng ${row.id}`}
                        className="rounded border-slate-300 dark:border-slate-600 text-[#1D4ED8] focus:ring-[#1D4ED8]"
                      />
                    </td>
                  )}
                  {columns.map((col, idx) => {
                    const colKey = col.key || col.accessor || col.dataIndex;
                    const cellVal = colKey !== undefined ? row[colKey] : undefined;
                    return (
                      <td key={colKey || idx} className={`px-4 py-3 text-[#0F172A] dark:text-slate-200 ${col.cellClass ?? ''}`}>
                        {col.render
                          ? col.render(cellVal !== undefined ? cellVal : row, row, idx)
                          : (cellVal ?? '—')}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#475569] dark:text-slate-400">
        <span className="tabular-nums">
          Hiển thị{' '}
          <span className="font-medium text-[#0F172A] dark:text-slate-200">
            {rangeStart}–{rangeEnd}
          </span>{' '}
          trong{' '}
          <span className="font-medium text-[#0F172A] dark:text-slate-200">{total}</span> bản ghi
        </span>
        <div className="flex items-center gap-1">
          <PagBtn onClick={() => handlePage(1)} disabled={page === 1} label="Trang đầu"><ChevronsLeft className="h-4 w-4" /></PagBtn>
          <PagBtn onClick={() => handlePage(page - 1)} disabled={page === 1} label="Trang trước"><ChevronLeft className="h-4 w-4" /></PagBtn>
          {[...Array(totalPages)].map((_, i) => {
            const p = i + 1;
            if (totalPages <= 7 || p === 1 || p === totalPages || Math.abs(p - page) <= 1) {
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => handlePage(p)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium tabular-nums transition-colors ${
                    p === page
                      ? 'bg-[#1D4ED8] text-white dark:bg-blue-600'
                      : 'text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {p}
                </button>
              );
            }
            if (Math.abs(p - page) === 2) return <span key={p} className="px-1 text-slate-400">…</span>;
            return null;
          })}
          <PagBtn onClick={() => handlePage(page + 1)} disabled={page === totalPages} label="Trang sau"><ChevronRight className="h-4 w-4" /></PagBtn>
          <PagBtn onClick={() => handlePage(totalPages)} disabled={page === totalPages} label="Trang cuối"><ChevronsRight className="h-4 w-4" /></PagBtn>
        </div>
      </div>
    </div>
  );
}

function PagBtn({ children, onClick, disabled, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="w-8 h-8 flex items-center justify-center rounded-lg text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
    >
      {children}
    </button>
  );
}
