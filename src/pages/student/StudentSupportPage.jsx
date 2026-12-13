import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, CheckCircle, LifeBuoy, Send, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { studentPortalService } from '../../services/studentService';

export default function StudentSupportPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [requestType, setRequestType] = useState('Hỗ trợ tài khoản & khóa học');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [tickets, setTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  const loadTickets = useCallback(async () => {
    try {
      setLoadingTickets(true);
      const res = await studentPortalService.getMyTickets();
      const rows = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      setTickets(rows);
    } catch {
      // ignore initial load errors
    } finally {
      setLoadingTickets(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const openTicketDetail = async (ticketId) => {
    try {
      const res = await studentPortalService.getTicketDetail(ticketId);
      setSelectedTicket(res?.data || res);
    } catch (err) {
      setErrorMsg(err?.message || 'Không thể tải chi tiết yêu cầu hỗ trợ.');
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!selectedTicket?.id || !replyText.trim() || sendingReply) return;
    setSendingReply(true);
    try {
      await studentPortalService.replyTicket(selectedTicket.id, replyText.trim());
      setReplyText('');
      await openTicketDetail(selectedTicket.id);
      await loadTickets();
    } catch (err) {
      setErrorMsg(err?.message || 'Không thể gửi phản hồi.');
    } finally {
      setSendingReply(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMsg('');
    setSubmitted(false);
    setSubmitting(true);
    try {
      await studentPortalService.createSupportTicket({
        subject,
        message,
        requestType,
      });
      setSubmitted(true);
      setSubject('');
      setMessage('');
      await loadTickets();
    } catch (err) {
      setErrorMsg(err?.message || 'Không thể gửi yêu cầu hỗ trợ. Vui lòng thử lại sau.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-5">
        <button
          type="button"
          onClick={() => navigate('/hoc-vien')}
          className="inline-flex items-center gap-2 rounded-lg border border-transparent px-3 py-2 text-sm font-medium text-slate-600 hover:border-slate-200 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:border-slate-800 dark:hover:bg-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại không gian học viên
        </button>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
          <div className="flex items-start gap-4">
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-2.5 text-blue-700 dark:border-blue-900/70 dark:bg-blue-950/50 dark:text-blue-400">
              <LifeBuoy className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                Trung tâm hỗ trợ học viên
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Xin chào {user?.hoTen || 'bạn'}, gửi yêu cầu để đội ngũ TOEIC Master hỗ trợ kịp thời.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-7">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Gửi yêu cầu hỗ trợ</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Vui lòng mô tả vấn đề cụ thể. Bộ phận hỗ trợ sẽ phản hồi trong giờ làm việc.
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm font-medium text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300"
            >
              {errorMsg}
            </div>
          )}

          {submitted && (
            <div
              role="status"
              className="mt-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <CheckCircle className="h-4 w-4 shrink-0" />
              Yêu cầu của bạn đã được ghi nhận.
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="support-type" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">
                Loại yêu cầu
              </label>
              <select
                id="support-type"
                value={requestType}
                onChange={(event) => setRequestType(event.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option>Hỗ trợ tài khoản & khóa học</option>
                <option>Hỗ trợ thanh toán</option>
                <option>Hỗ trợ bài học & phòng thi</option>
                <option>Góp ý hoặc yêu cầu khác</option>
              </select>
            </div>

            <div>
              <label htmlFor="support-subject" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">
                Tiêu đề
              </label>
              <input
                id="support-subject"
                required
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="Tóm tắt vấn đề bạn cần hỗ trợ"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="support-message" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">
                Nội dung
              </label>
              <textarea
                id="support-message"
                required
                rows={5}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Mô tả chi tiết vấn đề..."
                className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Đang gửi...' : 'Gửi yêu cầu'}
            </button>
          </form>

          <p className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Liên hệ trực tiếp:{' '}
            <a className="font-semibold text-blue-700 hover:underline dark:text-blue-400" href="mailto:cskh@toeicmaster.vn">
              cskh@toeicmaster.vn
            </a>
          </p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-7 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-blue-700 dark:text-blue-400" />
              Lịch sử yêu cầu hỗ trợ của bạn
            </h2>
            <span className="text-xs text-slate-500">{tickets.length} yêu cầu</span>
          </div>

          {loadingTickets ? (
            <p className="text-xs text-slate-500">Đang tải danh sách yêu cầu...</p>
          ) : tickets.length === 0 ? (
            <p className="text-xs text-slate-500">Bạn chưa gửi yêu cầu hỗ trợ nào.</p>
          ) : (
            <div className="space-y-2.5">
              {tickets.map((t) => {
                const st = String(t.trang_thai || '').toLowerCase();
                const statusLabel =
                  st === 'da xu ly'
                    ? 'Đã xử lý'
                    : st === 'da dong'
                      ? 'Đã đóng'
                      : st === 'dang xu ly'
                        ? 'Đang xử lý'
                        : 'Mới gửi';
                return (
                  <div
                    key={t.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{t.tieu_de}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                        {t.phan_hoi_moi_nhat || `Danh mục: ${t.danh_muc} • ${t.ngay_tao ? new Date(t.ngay_tao).toLocaleDateString('vi-VN') : ''}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {statusLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => openTicketDetail(t.id)}
                        className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-semibold hover:bg-blue-100"
                      >
                        Xem & Phản hồi
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {selectedTicket && (
            <div className="mt-4 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-slate-50 dark:bg-slate-950 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{selectedTicket.tieu_de}</h3>
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  Đóng
                </button>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {(selectedTicket.replies || []).map((rep) => (
                  <div
                    key={rep.id}
                    className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-slate-500">
                      <strong className="text-slate-800 dark:text-slate-200">{rep.senderName}</strong>
                      <span>{rep.createdAt ? new Date(rep.createdAt).toLocaleString('vi-VN') : ''}</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{rep.message}</p>
                  </div>
                ))}
              </div>
              {String(selectedTicket.trang_thai || '').toLowerCase() !== 'da dong' && (
                <form onSubmit={handleSendReply} className="flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Nhập phản hồi bổ sung..."
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={sendingReply || !replyText.trim()}
                    className="px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-semibold"
                  >
                    {sendingReply ? 'Đang gửi...' : 'Gửi'}
                  </button>
                </form>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
