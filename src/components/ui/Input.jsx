// components/ui/Input.jsx
import { forwardRef } from 'react';

const Input = forwardRef(function Input(
  { label, error, hint, icon: Icon, className = '', containerClass = '', required = false, ...props },
  ref
) {
  return (
    <div className={`flex flex-col gap-1.5 ${containerClass}`}>
      {label && (
        <label className="text-sm font-medium text-[#0F172A] dark:text-slate-200">
          {label}
          {required && <span className="text-rose-600 dark:text-rose-400 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icon className="h-4 w-4 text-slate-400 dark:text-slate-500" />
          </div>
        )}
        <input
          ref={ref}
          className={`
            block w-full rounded-lg border px-3 py-2.5 text-sm
            bg-white dark:bg-[#111827] text-[#0F172A] dark:text-slate-100
            placeholder-slate-400 dark:placeholder-slate-500
            focus:outline-none focus:ring-2 transition-colors duration-150
            ${error
              ? 'border-rose-500 focus:ring-rose-500/25 focus:border-rose-500'
              : 'border-[#E2E8F0] dark:border-[#1F2937] hover:border-slate-300 dark:hover:border-slate-700 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8] dark:focus:ring-blue-500/30 dark:focus:border-blue-500'
            }
            ${Icon ? 'pl-10' : ''}
            ${className}
          `}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
      {hint && !error && <p className="text-xs text-[#475569] dark:text-slate-400">{hint}</p>}
    </div>
  );
});

export default Input;
