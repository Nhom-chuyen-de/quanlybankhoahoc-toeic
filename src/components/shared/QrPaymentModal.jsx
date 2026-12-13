// src/components/shared/QrPaymentModal.jsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  QrCode,
  X,
} from 'lucide-react';
import { studentPortalService } from '../../services/studentService';
import { useToastContext } from '../../contexts/ToastContext';

const POLL_INTERVAL_MS = 3000;

function buildInitialOrderStatusMap(orders) {
  const initial = {};
  for (const o of orders) {
    if (o?.orderId) {
      initial[o.orderId] = {
        paid: Boolean(o.paid),
        unlocked: Boolean(o.unlocked),
        status: o.status || 'pending',
        transactionCode: o.transactionCode || null,
      };
    }
  }
  return initial;
}

function QrPaymentModalContent({
  orders,
  onClose,
  onOrderPaid,
  onGoToLearning,
}) {
  const toast = useToastContext();
  const [activeIndex, setActiveIndex] = useState(0);
  const [imgErrorMap, setImgErrorMap] = useState({});
  const [imgLoadedMap, setImgLoadedMap] = useState({});
  const [orderStatusMap, setOrderStatusMap] = useState(() => buildInitialOrderStatusMap(orders));
  const notifiedPaidRef = useRef(new Set());

  const activeOrder = orders[activeIndex] || orders[0] || null;
  const activeState = activeOrder?.orderId ? orderStatusMap[activeOrder.orderId] : null;
  const isActivePaid = Boolean(activeState?.paid && activeState?.unlocked);
  const isActiveStopped =
    isActivePaid || ['cancelled', 'failed'].includes(String(activeState?.status || '').toLowerCase());

  const allPaid = useMemo(
    () =>
      orders.length > 0 &&
      orders.every((o) => {
        const st = orderStatusMap[o.orderId];
        return Boolean(st?.paid && st?.unlocked);
      }),
    [orders, orderStatusMap]
  );

  const checkOrderStatus = useCallback(
    async (orderId) => {
      if (!orderId) return null;
      try {
        const res = await studentPortalService.getOrderPaymentStatus(orderId, { sync: true });
        const data = res?.data;
        if (res?.success && data) {
          setOrderStatusMap((prev) => ({
            ...prev,
            [orderId]: {
              paid: Boolean(data.paid),
              unlocked: Boolean(data.unlocked),
              status: data.status,
              transactionCode: data.transactionCode || null,
            },
          }));

          if (data.paid && data.unlocked && !notifiedPaidRef.current.has(orderId)) {
            notifiedPaidRef.current.add(orderId);
            toast.success(`Thanh toán thành công! Đã tự động mở khóa "${data.courseTitle || 'khóa học'}".`);
            onOrderPaid?.(data);
          }
          return data;
        }
      } catch {
        // Giữ polling tự động ở lần kiểm tra tiếp theo
      }
      return null;
    },
    [onOrderPaid, toast]
  );

  useEffect(() => {
    if (!activeOrder?.orderId || isActiveStopped) return undefined;
    const timer = setInterval(() => {
      checkOrderStatus(activeOrder.orderId);
    }, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [activeOrder?.orderId, isActiveStopped, checkOrderStatus]);

  if (!activeOrder) return null;

  const paymentInfo = activeOrder.paymentInfo || {};
  const bankName = paymentInfo.bankName || 'TPBank';
  const accountNumber = paymentInfo.accountNumber || '00003720908';
  const accountName = paymentInfo.accountName || 'NGUYEN THANH DAT';
  const amount = Number(paymentInfo.amount ?? activeOrder.finalAmount ?? 0);
  const transferContent = paymentInfo.transferContent || activeOrder.transferContent || '';
  const staticQrUrl = paymentInfo.staticQrUrl || '/tpbank-qr.png';
  const dynamicFailed = Boolean(imgErrorMap[activeOrder.orderId]);
  const displayQrSrc =
    dynamicFailed || !paymentInfo.qrImageUrl ? staticQrUrl : paymentInfo.qrImageUrl;

  const copyValue = async (label, value) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(String(value));
      toast.success(`Đã sao chép ${label}`);
    } catch {
      toast.warning(`Vui lòng sao chép thủ công: ${value}`);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-slate-950/60 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        className="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] rounded-xl max-w-xl w-full shadow-sm overflow-hidden animate-in zoom-in-95 duration-200 my-auto"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0] dark:border-[#1F2937] bg-[#F8FAFC] dark:bg-[#0B1120]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm sm:text-base text-[#0F172A] dark:text-slate-100">
                Quét mã thanh toán ({bankName})
              </h3>
              <p className="text-xs text-[#475569] dark:text-slate-400">
                Quét mã QR để chuyển khoản — khóa học sẽ tự động mở khóa khi nhận đủ tiền
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/60"
            aria-label="Đóng cửa sổ thanh toán"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {orders.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {orders.map((ord, idx) => {
                const st = orderStatusMap[ord.orderId];
                const done = Boolean(st?.paid && st?.unlocked);
                const selected = idx === activeIndex;
                return (
                  <button
                    key={ord.orderId}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                      selected
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8] dark:bg-blue-600 dark:border-blue-600'
                        : 'bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-300 border-[#E2E8F0] dark:border-[#1F2937] hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className={`w-3.5 h-3.5 ${selected ? 'text-emerald-200' : 'text-emerald-600 dark:text-emerald-400'}`} />
                    ) : (
                      <Clock className="w-3.5 h-3.5 opacity-75" />
                    )}
                    <span className="max-w-[180px] truncate">{ord.courseTitle || `Đơn #${idx + 1}`}</span>
                  </button>
                );
              })}
            </div>
          )}

          {isActivePaid ? (
            <div className="py-6 px-5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h4 className="text-lg font-semibold text-emerald-900 dark:text-emerald-200">
                Thanh toán thành công — Đã mở khóa
              </h4>
              <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 max-w-md mx-auto">
                Khóa học <strong className="font-semibold">{activeOrder.courseTitle}</strong> đã được kích hoạt vào tài khoản của bạn.
                {activeState?.transactionCode && (
                  <span className="block mt-1 font-mono text-xs">
                    Mã giao dịch: {activeState.transactionCode}
                  </span>
                )}
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-2.5">
                {onGoToLearning && (
                  <button
                    type="button"
                    onClick={() => onGoToLearning(activeOrder)}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors inline-flex items-center gap-1.5"
                  >
                    <span>Vào học ngay</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-[#111827] text-emerald-800 dark:text-emerald-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-sm font-medium transition-colors"
                >
                  {allPaid ? 'Đóng' : 'Thanh toán đơn tiếp theo'}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-5 flex flex-col items-center space-y-2">
                <div className="w-full max-w-[235px] min-h-[220px] rounded-xl border border-[#E2E8F0] dark:border-[#1F2937] bg-white p-3 flex items-center justify-center relative">
                  {!imgLoadedMap[`${activeOrder.orderId}:${displayQrSrc}`] && (
                    <span className="text-xs text-slate-400">Đang tải mã QR…</span>
                  )}
                  <img
                    src={displayQrSrc}
                    alt={`Mã QR thanh toán ${bankName} ${accountNumber}`}
                    onLoad={() => {
                      setImgLoadedMap((prev) => ({ ...prev, [`${activeOrder.orderId}:${displayQrSrc}`]: true }));
                    }}
                    onError={() => {
                      setImgErrorMap((prev) => ({ ...prev, [activeOrder.orderId]: true }));
                    }}
                    className={`w-full h-auto rounded-lg object-contain ${
                      imgLoadedMap[`${activeOrder.orderId}:${displayQrSrc}`] ? 'block' : 'hidden'
                    }`}
                  />
                </div>
                <p className="text-xs text-[#475569] dark:text-slate-400 text-center">
                  Quét mã bằng ứng dụng ngân hàng
                </p>
              </div>

              <div className="md:col-span-7 space-y-3">
                <div className="px-3.5 py-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1F2937]">
                  <span className="text-[11px] font-medium text-[#475569] dark:text-slate-400 uppercase tracking-wider">
                    Khóa học thanh toán
                  </span>
                  <div className="font-semibold text-sm text-[#0F172A] dark:text-slate-100 line-clamp-2 mt-0.5">
                    {activeOrder.courseTitle}
                  </div>
                </div>

                <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1F2937] divide-y divide-[#E2E8F0] dark:divide-[#1F2937] text-xs">
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-[#475569] dark:text-slate-400">Ngân hàng</span>
                    <span className="font-semibold text-[#0F172A] dark:text-slate-100">{bankName}</span>
                  </div>
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-[#475569] dark:text-slate-400">Chủ tài khoản</span>
                    <span className="font-semibold text-[#0F172A] dark:text-slate-100">{accountName}</span>
                  </div>
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-[#475569] dark:text-slate-400">Số tài khoản</span>
                    <button
                      type="button"
                      onClick={() => copyValue('số tài khoản', accountNumber)}
                      title="Sao chép số tài khoản"
                      className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline"
                    >
                      <span>{accountNumber}</span>
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-[#475569] dark:text-slate-400">Số tiền cần chuyển</span>
                    <div className="text-right">
                      <span className="font-bold tabular-nums text-rose-600 dark:text-rose-400 text-base">
                        {amount.toLocaleString('vi-VN')} đ
                      </span>
                      {paymentInfo.isTestAmount && Number(paymentInfo.orderAmount || 0) > amount && (
                        <div className="text-[11px] text-[#475569] dark:text-slate-400 tabular-nums">
                          Học phí khóa học: {Number(paymentInfo.orderAmount).toLocaleString('vi-VN')} đ
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="block text-[11px] font-medium text-amber-800 dark:text-amber-300">
                      Nội dung chuyển khoản (Bắt buộc giữ đúng)
                    </span>
                    <span className="font-mono font-bold text-sm sm:text-base text-amber-950 dark:text-amber-100 tracking-wide select-all break-all">
                      {transferContent}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyValue('nội dung chuyển khoản', transferContent)}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Sao chép</span>
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-blue-50/60 dark:bg-blue-950/25 border border-blue-200/80 dark:border-blue-800/50 space-y-1">
                  {activeState?.status === 'cancelled' || activeState?.status === 'failed' ? (
                    <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                      Đơn hàng này đã {activeState.status === 'cancelled' ? 'bị hủy' : 'thất bại'}.
                    </p>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#1D4ED8] dark:text-blue-300">
                        <span className="inline-flex items-center gap-2">
                          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Đang chờ hệ thống ghi nhận chuyển khoản…</span>
                        </span>
                        <Link to="/ho-tro" className="text-xs font-medium underline shrink-0">
                          Hỗ trợ
                        </Link>
                      </div>
                      <p className="text-xs text-[#475569] dark:text-slate-400">
                        Sau khi chuyển khoản đúng số tiền và nội dung bên trên, khóa học sẽ tự động mở khóa sau vài giây.
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function QrPaymentModal({
  isOpen,
  orders = [],
  onClose,
  onOrderPaid,
  onGoToLearning,
}) {
  if (!isOpen || !orders || orders.length === 0) return null;
  const sessionKey = orders.map((o) => o?.orderId).filter(Boolean).join(',');
  return (
    <QrPaymentModalContent
      key={sessionKey}
      orders={orders}
      onClose={onClose}
      onOrderPaid={onOrderPaid}
      onGoToLearning={onGoToLearning}
    />
  );
}
