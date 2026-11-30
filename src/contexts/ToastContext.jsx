// contexts/ToastContext.jsx
import { createContext, useContext } from 'react';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/ui/Toast';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const parentCtx = useContext(ToastContext);
  const { toasts, toast, removeToast } = useToast();

  // Nếu đã nằm trong ToastProvider cha (ví dụ từ App.jsx), tái sử dụng context cha để không bị nhân đôi ToastContainer
  if (parentCtx) {
    return children;
  }

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastContainer toasts={toasts} onClose={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToastContext() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToastContext must be inside ToastProvider');
  return ctx;
}
