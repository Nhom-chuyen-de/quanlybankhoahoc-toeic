// components/shared/ConfirmDialog.jsx
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Xác nhận',
  description = 'Bạn có chắc chắn muốn thực hiện hành động này không?',
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  variant = 'danger', // 'danger' | 'warning'
  loading = false,
}) {
  const isDanger = variant === 'danger';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title=""
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={isDanger ? 'danger' : 'warning'}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center text-center gap-4 py-2">
        <div
          className={`w-12 h-12 rounded-xl border flex items-center justify-center ${
            isDanger
              ? 'bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:border-rose-800/60'
              : 'bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800/60'
          }`}
        >
          <AlertTriangle
            className={`h-6 w-6 ${
              isDanger ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'
            }`}
          />
        </div>
        <div>
          <h3 className="text-base font-semibold text-[#0F172A] dark:text-slate-100 mb-1">{title}</h3>
          <p className="text-sm text-[#475569] dark:text-slate-400">{description}</p>
        </div>
      </div>
    </Modal>
  );
}
