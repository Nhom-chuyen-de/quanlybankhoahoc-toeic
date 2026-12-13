// components/ui/Tabs.jsx
import { useState } from 'react';

export default function Tabs({ tabs = [], defaultTab, onChange, className = '' }) {
  const [active, setActive] = useState(defaultTab ?? tabs[0]?.key);

  const handleChange = (key) => {
    setActive(key);
    onChange?.(key);
  };

  const activeTab = tabs.find((t) => t.key === active);

  return (
    <div className={className}>
      {/* Tab bar */}
      <div role="tablist" className="flex gap-1 border-b border-[#E2E8F0] dark:border-[#1F2937] mb-5 overflow-x-auto scrollbar-none">
        {tabs.map((tab) => {
          const isActive = active === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleChange(tab.key)}
              className={`
                flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg whitespace-nowrap
                border-b-2 transition-colors duration-150
                ${isActive
                  ? 'border-[#1D4ED8] text-[#1D4ED8] dark:border-blue-500 dark:text-blue-400'
                  : 'border-transparent text-[#475569] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-200'
                }
              `}
            >
              {tab.icon && <tab.icon className="h-4 w-4 shrink-0" />}
              {tab.label}
              {tab.count !== undefined && (
                <span
                  className={`
                    text-xs px-1.5 py-0.5 rounded-md font-medium tabular-nums
                    ${isActive
                      ? 'bg-blue-50 text-[#1D4ED8] dark:bg-blue-950/60 dark:text-blue-300'
                      : 'bg-slate-100 text-[#475569] dark:bg-slate-800 dark:text-slate-400'
                    }
                  `}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {/* Active tab content */}
      {activeTab?.content}
    </div>
  );
}
