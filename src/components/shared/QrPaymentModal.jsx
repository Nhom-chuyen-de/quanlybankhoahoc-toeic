// src/components/shared/QrPaymentModal.jsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Sparkles,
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
  const [qrMode, setQrMode] = useState('dynamic');
  const [imgErrorMap, setImgErrorMap] = useState({});
  const [orderStatusMap, setOrderStatusMap] = useState(() => buildInitialOrderStatusMap(orders));
  const [notifiedMap, setNotifiedMap] = useState({});
  const [isChecking, setIsChecking] = useState(false);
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
    async (orderId, { manual = false } = {}) => {
      if (!orderId) return;
      if (manual) setIsChecking(true);
      try {
        const res = await studentPortalService.getOrderPaymentStatus(orderId, { sync: manual });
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
            toast.success(`Thanh toán thành công! Đã mở khóa "${data.courseTitle || 'khóa học'}".`);
            onOrderPaid?.(data);
          } else if (manual && !data.paid) {
            toast.info('Chưa nhận được biến động chuyển khoản. Hệ thống sẽ tự kiểm tra tiếp sau vài giây.');
          }
        }
      } catch {
        if (manual) {
          toast.warning('Không thể kiểm tra trạng thái lúc này, vui lòng thử lại.');
        }
      } finally {
        if (manual) setIsChecking(false);
      }
    },
    [onOrderPaid, toast]
  );

  const handleNotifyPaid = async (orderId) => {
    if (!orderId || isChecking || notifiedMap[orderId]) return;
    setIsChecking(true);
    try {
      const res = await studentPortalService.notifyOrderPaid(orderId);
      if (res?.data?.alreadyPaid) {
        await checkOrderStatus(orderId, { manual: false });
      } else {
        setNotifiedMap((prev) => ({ ...prev, [orderId]: true }));
        toast.success('Đã gửi thông báo tới Quản trị viên! Hệ thống sẽ tự mở khóa ngay khi Admin duyệt.');
      }
    } catch (err) {
      toast.error(err?.message || 'Không gửi được thông báo tới Admin, vui lòng thử lại.');
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    if (!activeOrder?.orderId || isActiveStopped) return undefined;
    const timer = setInterval(() => {
      checkOrderStatus(activeOrder.orderId, { manual: false });
    }, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [activeOrder?.orderId, isActiveStopped, checkOrderStatus]);

  if (!activeOrder) return null;

  const paymentInfo = activeOrder.paymentInfo || {};
  const sepayCheckout = activeOrder.sepayCheckout || null;
  const bankName = paymentInfo.bankName || 'Vietcombank';
  const accountNumber = paymentInfo.accountNumber || '1021478100';
  const accountName = paymentInfo.accountName || 'NGUYEN AI NHU';
  const amount = Number(paymentInfo.amount ?? activeOrder.finalAmount ?? 0);
  const transferContent = paymentInfo.transferContent || activeOrder.transferContent || '';
  const staticQrUrl = paymentInfo.staticQrUrl || '/mb-qr.png';
  const dynamicFailed = Boolean(imgErrorMap[activeOrder.orderId]);
  const displayQrSrc =
    qrMode === 'static' || dynamicFailed || !paymentInfo.qrImageUrl
      ? staticQrUrl
      : paymentInfo.qrImageUrl;

  const copyValue = async (label, value) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(String(value));
      toast.success(`Đã sao chép ${label}`);
    } catch {
      toast.warning(`Không thể tự sao chép. Vui lòng copy thủ công: ${value}`);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 my-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm sm:text-base text-slate-900 dark:text-white">
                Thanh Toán Chuyển Khoản VietQR ({bankName})
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Khóa học tự động mở khóa ngay sau khi ngân hàng xác nhận chuyển khoản
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800"
            aria-label="Đóng cửa sổ thanh toán"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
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
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                      selected
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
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
            <div className="py-6 px-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-600/25">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-black text-emerald-900 dark:text-emerald-200">
                Thanh Toán Thành Công — Đã Mở Khóa Khóa Học!
              </h4>
              <p className="text-xs sm:text-sm text-emerald-700 dark:text-emerald-300 max-w-md mx-auto">
                Khóa học <strong>{activeOrder.courseTitle}</strong> đã được kích hoạt vào tài khoản của bạn.
                {activeState?.transactionCode && (
                  <span className="block mt-1 font-mono text-[11px]">
                    Mã giao dịch: {activeState.transactionCode}
                  </span>
                )}
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-2.5">
                {onGoToLearning && (
                  <button
                    type="button"
                    onClick={() => onGoToLearning(activeOrder)}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-md flex items-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Vào Học Ngay</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs font-bold"
                >
                  {allPaid ? 'Đóng' : 'Thanh Toán Đơn Tiếp Theo'}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              <div className="md:col-span-5 flex flex-col items-center space-y-3">
                <div className="w-full max-w-[260px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white p-2.5 shadow-sm">
                  <img
                    src={displayQrSrc}
                    alt={`Mã QR thanh toán ${bankName} ${accountNumber}`}
                    onError={() => {
                      setImgErrorMap((prev) => ({ ...prev, [activeOrder.orderId]: true }));
                    }}
                    className="w-full h-auto rounded-xl object-contain"
                  />
                </div>
                <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setQrMode('dynamic')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                      qrMode === 'dynamic' && !dynamicFailed
                        ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    VietQR Tự Điền
                  </button>
                  <button
                    type="button"
                    onClick={() => setQrMode('static')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                      qrMode === 'static' || dynamicFailed
                        ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Ảnh QR {bankName} Gốc
                  </button>
                </div>
              </div>

              <div className="md:col-span-7 space-y-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 space-y-2 text-xs">
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Khóa học thanh toán
                  </div>
                  <div className="font-extrabold text-sm text-slate-900 dark:text-white line-clamp-2">
                    {activeOrder.courseTitle}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-slate-500">Ngân hàng</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">{bankName}</span>
                  </div>
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-slate-500">Chủ tài khoản</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">{accountName}</span>
                  </div>
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-slate-500">Số tài khoản</span>
                    <button
                      type="button"
                      onClick={() => copyValue('số tài khoản', accountNumber)}
                      className="inline-flex items-center gap-1.5 font-mono font-black text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      <span>{accountNumber}</span>
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-slate-500">Số tiền chính xác</span>
                    <button
                      type="button"
                      onClick={() => copyValue('số tiền', amount)}
                      className="inline-flex items-center gap-1.5 font-black text-rose-600 text-sm hover:underline"
                    >
                      <span>{amount.toLocaleString('vi-VN')} đ</span>
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300/80 dark:border-amber-800 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
                      Nội dung chuyển khoản (Bắt buộc giữ đúng):
                    </span>
                    <button
                      type="button"
                      onClick={() => copyValue('nội dung chuyển khoản', transferContent)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-extrabold"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </button>
                  </div>
                  <div className="font-mono font-black text-base text-amber-950 dark:text-amber-100 tracking-wider select-all">
                    {transferContent}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    {activeState?.status === 'cancelled' || activeState?.status === 'failed' ? (
                      <span className="font-semibold text-rose-600 dark:text-rose-400">
                        Đơn hàng này đã {activeState.status === 'cancelled' ? 'bị hủy' : 'thất bại'}.
                      </span>
                    ) : (
                      <>
                        <span className="inline-block w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                        <span>Đang chờ hệ thống xác nhận giao dịch tự động…</span>
                      </>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isChecking || activeState?.status === 'cancelled' || Boolean(notifiedMap[activeOrder.orderId])}
                      onClick={() => handleNotifyPaid(activeOrder.orderId)}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
                      <span>
                        {notifiedMap[activeOrder.orderId]
                          ? 'Đã báo Admin — Chờ duyệt'
                          : isChecking
                            ? 'Đang gửi…'
                            : 'Tôi Đã Thanh Toán'}
                      </span>
                    </button>
                    <a
                      href="/ho-tro"
                      className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center justify-center transition-colors"
                    >
                      Liên hệ Admin
                    </a>
                  </div>
                </div>

                {sepayCheckout?.enabled && sepayCheckout?.checkoutUrl && sepayCheckout?.fields && (
                  <form action={sepayCheckout.checkoutUrl} method="POST" className="pt-1">
                    {Object.keys(sepayCheckout.fields).map((field) => (
                      <input
                        key={field}
                        type="hidden"
                        name={field}
                        value={sepayCheckout.fields[field] ?? ''}
                      />
                    ))}
                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>
                        Thanh Toán Qua Cổng SePay ({sepayCheckout.env === 'production' ? 'Live' : 'Sandbox'})
                      </span>
                    </button>
                  </form>
                )}

                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>
                    Khóa học chỉ mở khóa khi webhook ngân hàng xác nhận đã nhận đủ tiền với đúng mã đơn.
                  </span>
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
