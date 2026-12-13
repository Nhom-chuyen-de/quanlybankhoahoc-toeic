import { useState } from 'react';
import { ArrowLeft, CheckCircle, LifeBuoy, Send } from 'lucide-react';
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
      </div>
    </main>
  );
}
