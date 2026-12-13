// src/components/shared/ErrorBoundary.jsx
import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import Button from '../ui/Button';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  handleGoDashboard = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = `${import.meta.env.BASE_URL}admin`;
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120] p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#111827] rounded-xl border border-[#E2E8F0] dark:border-[#1F2937] p-8 shadow-sm text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-slate-100">
                Đã xảy ra lỗi hiển thị
              </h2>
              <p className="text-sm text-[#475569] dark:text-slate-400 mt-1">
                Giao diện gặp sự cố ngoài dự kiến. Dữ liệu của bạn vẫn an toàn.
              </p>
            </div>

            {this.state.error && (
              <div className="p-3 bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1F2937] rounded-lg text-left">
                <p className="font-mono text-xs text-rose-600 dark:text-rose-400 break-words">
                  {String(this.state.error?.message || this.state.error)}
                </p>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1"
                icon={Home}
                onClick={this.handleGoDashboard}
              >
                Về Dashboard
              </Button>
              <Button
                variant="primary"
                className="flex-1"
                icon={RefreshCw}
                onClick={this.handleReload}
              >
                Tải lại trang
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
