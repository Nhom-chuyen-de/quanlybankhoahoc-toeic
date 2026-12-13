// layouts/Sidebar.jsx
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, GraduationCap, Tag, BookOpen, School,
  CalendarDays, ClipboardCheck, UserCheck, ShoppingCart, CreditCard,
  RotateCcw, Ticket, MessageCircle, Award, BarChart3, Settings,
  ChevronRight, ChevronLeft, GraduationCap as Logo,
} from 'lucide-react';
import { NAV_GROUPS } from '../constants/enums';
import { moderationService } from '../services/adminService';
import { useAuth } from '../context/AuthContext';

const iconMap = {
  LayoutDashboard, Users, GraduationCap, Tag, BookOpen, School,
  CalendarDays, ClipboardCheck, UserCheck, ShoppingCart, CreditCard,
  RotateCcw, Ticket, MessageCircle, Award, BarChart3, Settings,
};

export default function Sidebar({ collapsed, onToggle }) {
  const location = useLocation();
  const { user } = useAuth();
  const [pendingModerationCount, setPendingModerationCount] = useState(0);
  const displayName = user?.hoTen || 'Quản trị viên';
  const displayEmail = user?.email || 'admin@demo.local';
  const initial = displayName.trim().charAt(0).toUpperCase() || 'A';

  useEffect(() => {
    let mounted = true;
    const refreshPendingModerationCount = async () => {
      try {
        const items = await moderationService.list();
        if (!Array.isArray(items)) {
          throw new Error('API kiểm duyệt trả về dữ liệu không hợp lệ.');
        }
        if (mounted) {
          setPendingModerationCount(items.filter((item) => item.status === 'pending').length);
        }
      } catch (error) {
        console.error('Không thể tải số nội dung chờ kiểm duyệt:', error);
      }
    };

    refreshPendingModerationCount();
    window.addEventListener('admin-moderation-updated', refreshPendingModerationCount);
    return () => {
      mounted = false;
      window.removeEventListener('admin-moderation-updated', refreshPendingModerationCount);
    };
  }, []);

  return (
    <aside
      className={`
        relative flex flex-col h-screen bg-white dark:bg-[#111827]
        border-r border-slate-200 dark:border-slate-800
        transition-all duration-200 ease-in-out shrink-0
        ${collapsed ? 'w-16' : 'w-64'}
      `}
    >
      {/* Logo */}
      <Link
        to="/"
        title="Về trang chủ Landing Page"
        className={`flex items-center gap-3 px-4 h-16 border-b border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${collapsed ? 'justify-center' : ''}`}
      >
        <div className="w-8 h-8 bg-blue-700 rounded-lg flex items-center justify-center shrink-0">
          <Logo className="h-4.5 w-4.5 text-white" style={{ width: '1.125rem', height: '1.125rem' }} />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-tight tracking-tight">TOEIC/IELTS</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">Hệ thống quản trị</p>
          </div>
        )}
      </Link>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-3">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="space-y-0.5">
            {/* Group label */}
            {!collapsed && (
              <p className="px-2.5 mb-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                <span>{group.label}</span>
                {group.badge && pendingModerationCount > 0 && (
                  <span className="bg-rose-600 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-md leading-none">
                    {pendingModerationCount}
                  </span>
                )}
              </p>
            )}
            {collapsed && group.badge && pendingModerationCount > 0 && (
              <div className="flex justify-center mb-1">
                <span className="w-2 h-2 bg-rose-600 rounded-full" />
              </div>
            )}
            {group.items.map((item) => {
              const Icon = iconMap[item.icon];
              const isActive = location.pathname === item.path ||
                (item.path !== '/admin' && location.pathname.startsWith(item.path));
              return (
                <NavLink
                  key={item.key}
                  to={item.path}
                  title={collapsed ? item.label : undefined}
                  className={`
                    flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm font-medium
                    transition-colors duration-150 group relative
                    ${isActive
                      ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                    }
                    ${collapsed ? 'justify-center' : ''}
                  `}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-blue-700 dark:bg-blue-500 rounded-r" />
                  )}
                  {Icon && <Icon className={`shrink-0 ${isActive ? 'text-blue-700 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300'}`} style={{ width: '1.125rem', height: '1.125rem' }} />}
                  {!collapsed && <span className="truncate">{item.label}</span>}
                  {/* Tooltip khi thu gọn */}
                  {collapsed && (
                    <span className="
                      absolute left-full ml-2 px-2.5 py-1.5 bg-slate-900 dark:bg-slate-800 text-white
                      text-xs rounded-lg border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100
                      pointer-events-none transition-opacity duration-150 z-50 shadow-xs
                    ">
                      {item.label}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Toggle button */}
      <button
        type="button"
        onClick={onToggle}
        aria-label={collapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'}
        className="
          absolute -right-3 top-20 z-10
          w-6 h-6 rounded-full
          bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700
          flex items-center justify-center shadow-xs
          hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-blue-300 dark:hover:border-blue-700
          transition-colors duration-150
        "
      >
        {collapsed
          ? <ChevronRight className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
          : <ChevronLeft className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
        }
      </button>

      {/* Bottom admin info */}
      {!collapsed && (
        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-800 dark:bg-slate-700 flex items-center justify-center text-white text-xs font-semibold shrink-0">
              {initial}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{displayName}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{displayEmail}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
