// components/shared/StatCard.jsx
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import Card from '../ui/Card';

const colorMap = {
  indigo: 'bg-blue-50 border-blue-200/80 text-[#1D4ED8] dark:bg-blue-950/40 dark:border-blue-800/60 dark:text-blue-400',
  blue: 'bg-blue-50 border-blue-200/80 text-[#1D4ED8] dark:bg-blue-950/40 dark:border-blue-800/60 dark:text-blue-400',
  green: 'bg-emerald-50 border-emerald-200/80 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800/60 dark:text-emerald-400',
  yellow: 'bg-amber-50 border-amber-200/80 text-amber-700 dark:bg-amber-950/40 dark:border-amber-800/60 dark:text-amber-400',
  red: 'bg-rose-50 border-rose-200/80 text-rose-700 dark:bg-rose-950/40 dark:border-rose-800/60 dark:text-rose-400',
  purple: 'bg-slate-100 border-[#E2E8F0] text-[#0F172A] dark:bg-slate-800 dark:border-[#1F2937] dark:text-slate-200',
  teal: 'bg-teal-50 border-teal-200/80 text-teal-700 dark:bg-teal-950/40 dark:border-teal-800/60 dark:text-teal-400',
};

export default function StatCard({
  icon: Icon,
  label,
  value,
  change,
  trend = 'neutral',
  color = 'blue',
  suffix,
  invertTrend = false,
}) {
  const iconClass = colorMap[color] ?? colorMap.blue;

  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const isPositive = invertTrend ? trend === 'down' : trend === 'up';
  const isNegative = invertTrend ? trend === 'up' : trend === 'down';

  const trendColor =
    isPositive ? 'text-emerald-600 dark:text-emerald-400' :
    isNegative ? 'text-rose-600 dark:text-rose-400' :
    'text-[#475569] dark:text-slate-400';

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[#475569] dark:text-slate-400 font-medium mb-1">{label}</p>
          <p className="text-2xl font-bold text-[#0F172A] dark:text-slate-100 tabular-nums">
            {value}
            {suffix && <span className="text-sm font-medium ml-1 text-[#475569] dark:text-slate-400">{suffix}</span>}
          </p>
          {change && (
            <div className={`flex items-center gap-1 mt-1.5 text-xs font-medium ${trendColor}`}>
              <TrendIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{change} so với tháng trước</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-lg border shrink-0 ${iconClass}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </Card>
  );
}
