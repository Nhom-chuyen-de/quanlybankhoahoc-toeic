// components/ui/Select.jsx
import { ChevronDown } from 'lucide-react';
import { forwardRef } from 'react';

const Select = forwardRef(function Select(
  {
    label,
    error,
    options = [],
    placeholder,
    className = '',
    containerClass = '',
    required = false,
    children,
    ...props
  },
  ref
) {
  // Kiểm tra nếu options đã có option rỗng (value === '')
  const hasEmptyOption = options.some((opt) => opt.value === '');
  const shouldRenderPlaceholder = !children && !hasEmptyOption && placeholder;

  return (
    <div className={`flex flex-col gap-1.5 ${containerClass}`}>
      {label && (
        <label className="text-sm font-medium text-[#0F172A] dark:text-slate-200">
          {label}
          {required && <span className="text-rose-600 dark:text-rose-400 ml-1">*</span>}
        </label>
      )}
      <div className="relative inline-block w-full">
        <select
          ref={ref}
          className={`
            block w-full rounded-lg border pl-3 pr-8 py-2.5 text-sm appearance-none cursor-pointer
            bg-white dark:bg-[#111827] text-[#0F172A] dark:text-slate-100
            focus:outline-none focus:ring-2 transition-colors duration-150
            ${error
              ? 'border-rose-500 focus:ring-rose-500/25 focus:border-rose-500'
              : 'border-[#E2E8F0] dark:border-[#1F2937] hover:border-slate-300 dark:hover:border-slate-700 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8] dark:focus:ring-blue-500/30 dark:focus:border-blue-500'
            }
            ${className}
          `}
          {...props}
        >
          {shouldRenderPlaceholder && <option value="">{placeholder}</option>}
          {children}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
      </div>
      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
});

export default Select;
