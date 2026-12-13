/**
 * @file teacherService.js
 * @description API Service phân hệ Giảng viên (Teacher) kết nối với Backend Express/MSSQL.
 * Sử dụng Fetch API tiêu chuẩn, tự động gắn JWT Bearer token và chuẩn hóa phản hồi/lỗi.
 */

const BASE_URL =
  import.meta.env?.VITE_API_URL || (import.meta.env?.PROD ? '/api/v1' : 'http://localhost:5000/api/v1');

/**
 * Lấy token xác thực từ LocalStorage
 * @returns {string|null}
 */
export function getAuthToken() {
  try {
    return localStorage.getItem('auth_token') || null;
  } catch {
    return null;
  }
}

/**
 * Wrapper thực thi HTTP Request đến Teacher API
 * @param {string} endpoint - Đường dẫn sau /teacher (vd: /dashboard)
 * @param {RequestInit} [options={}] - Tuỳ chọn fetch
 * @returns {Promise<any>} Dữ liệu từ response.data
 */
async function teacherRequest(endpoint, options = {}) {
  const token = getAuthToken();
  const url = `${BASE_URL}/teacher${endpoint}`;

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (_netErr) {
    const error = new Error('Không thể kết nối đến máy chủ backend (Network Error)');
    error.statusCode = 0;
    throw error;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const error = new Error(payload?.message || `Yêu cầu thất bại với mã lỗi HTTP ${response.status}`);
    error.statusCode = response.status;
    error.errors = payload?.errors || null;

    if (response.status === 401) {
      error.isUnauthorized = true;
    } else if (response.status === 403) {
      error.isForbidden = true;
    } else if (response.status === 404) {
      error.isNotFound = true;
    } else if (response.status === 409) {
      error.isConflict = true;
    }

    throw error;
  }

  return payload?.data !== undefined ? payload.data : payload;
}

export const teacherService = {
  /* ==========================================================================
     GIAI ĐOẠN 1: DASHBOARD & PROFILE
     ========================================================================== */
  getDashboard: () => teacherRequest('/dashboard'),

  getUpcomingClasses: (limit = 10) =>
    teacherRequest(`/dashboard/upcoming-classes?limit=${encodeURIComponent(limit)}`),

  getPendingGrading: (limit = 10) =>
    teacherRequest(`/dashboard/pending-grading?limit=${encodeURIComponent(limit)}`),

  getProfile: () => teacherRequest('/profile'),

  updateProfile: (data) =>
    teacherRequest('/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  changePassword: (data) =>
    teacherRequest('/profile/change-password', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  /* ==========================================================================
     GIAI ĐOẠN 2: COURSES, CHAPTERS & CONTENTS
     ========================================================================== */
  getCourses: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.q) qs.append('q', params.q);
    if (params.trangThai || params.status) qs.append('trangThai', params.trangThai || params.status);
    if (params.page) qs.append('page', params.page);
    if (params.limit) qs.append('limit', params.limit);
    const query = qs.toString();
    return teacherRequest(`/courses${query ? `?${query}` : ''}`);
  },

  getCategories: () => teacherRequest('/categories'),

  uploadFile: async (file) => {
    const token = getAuthToken();
    const response = await fetch(`${BASE_URL}/teacher/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-File-Name': encodeURIComponent(file.name),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: file,
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(payload?.message || `Tải file thất bại (${response.status})`);
    }
    return payload?.data !== undefined ? payload.data : payload;
  },

  createCategory: (data) =>
    teacherRequest('/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  createCourse: (data) =>
    teacherRequest('/courses', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getCourseDetail: (courseId) =>
    teacherRequest(`/courses/${encodeURIComponent(courseId)}`),

  getChapters: (courseId) =>
    teacherRequest(`/courses/${encodeURIComponent(courseId)}/chapters`),

  getChapterDetail: (courseId, chapterId) =>
    teacherRequest(`/courses/${encodeURIComponent(courseId)}/chapters/${encodeURIComponent(chapterId)}`),

  createChapter: (courseId, data) =>
    teacherRequest(`/courses/${encodeURIComponent(courseId)}/chapters`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateChapter: (courseId, chapterId, data) =>
    teacherRequest(`/courses/${encodeURIComponent(courseId)}/chapters/${encodeURIComponent(chapterId)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteChapter: (courseId, chapterId) =>
    teacherRequest(`/courses/${encodeURIComponent(courseId)}/chapters/${encodeURIComponent(chapterId)}`, {
      method: 'DELETE',
    }),

  getContents: (chapterId) =>
    teacherRequest(`/chapters/${encodeURIComponent(chapterId)}/contents`),

  getContentDetail: (contentId) =>
    teacherRequest(`/contents/${encodeURIComponent(contentId)}`),

  createContent: (chapterId, data) =>
    teacherRequest(`/chapters/${encodeURIComponent(chapterId)}/contents`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateContent: (contentId, data) =>
    teacherRequest(`/contents/${encodeURIComponent(contentId)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteContent: (contentId) =>
    teacherRequest(`/contents/${encodeURIComponent(contentId)}`, {
      method: 'DELETE',
    }),

  /* ==========================================================================
     GIAI ĐOẠN 3: CLASSES, STUDENTS & ASSIGNMENTS
     ========================================================================== */
  getClasses: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.q) qs.append('q', params.q);
    if (params.trangThai || params.status) qs.append('trangThai', params.trangThai || params.status);
    if (params.page) qs.append('page', params.page);
    if (params.limit) qs.append('limit', params.limit);
    const query = qs.toString();
    return teacherRequest(`/classes${query ? `?${query}` : ''}`);
  },

  createClass: (data) =>
    teacherRequest('/classes', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getClassDetail: (classId) =>
    teacherRequest(`/classes/${encodeURIComponent(classId)}`),

  getClassStudents: (classId, params = {}) => {
    const qs = new URLSearchParams();
    if (params.q) qs.append('q', params.q);
    if (params.status) qs.append('status', params.status);
    const query = qs.toString();
    return teacherRequest(`/classes/${encodeURIComponent(classId)}/students${query ? `?${query}` : ''}`);
  },

  getStudentDetailInClass: (classId, studentId) =>
    teacherRequest(`/classes/${encodeURIComponent(classId)}/students/${encodeURIComponent(studentId)}`),

  getAssignments: (classId) =>
    teacherRequest(`/classes/${encodeURIComponent(classId)}/assignments`),

  createAssignment: (classId, data) =>
    teacherRequest(`/classes/${encodeURIComponent(classId)}/assignments`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getAssignmentDetail: (assignmentId) =>
    teacherRequest(`/assignments/${encodeURIComponent(assignmentId)}`),

  updateAssignment: (assignmentId, data) =>
    teacherRequest(`/assignments/${encodeURIComponent(assignmentId)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteAssignment: (assignmentId) =>
    teacherRequest(`/assignments/${encodeURIComponent(assignmentId)}`, {
      method: 'DELETE',
    }),

  getAssignmentSubmissions: (assignmentId) =>
    teacherRequest(`/assignments/${encodeURIComponent(assignmentId)}/submissions`),

  getSubmissionDetail: (submissionId) =>
    teacherRequest(`/submissions/${encodeURIComponent(submissionId)}`),

  /* ==========================================================================
     GIAI ĐOẠN 4: GRADING, SCHEDULE & ATTENDANCE
     ========================================================================== */
  getGradingPending: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.classId) qs.append('classId', params.classId);
    if (params.status) qs.append('status', params.status);
    if (params.page) qs.append('page', params.page);
    if (params.limit) qs.append('limit', params.limit);
    const query = qs.toString();
    return teacherRequest(`/grading/pending${query ? `?${query}` : ''}`);
  },

  async getExamResults() {
    return teacherRequest('/exam-results');
  },

  gradeSubmission: (submissionId, data) =>
    teacherRequest(`/submissions/${encodeURIComponent(submissionId)}/grade`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getGradingStats: () =>
    teacherRequest('/grading/stats'),

  getSchedules: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.classId) qs.append('classId', params.classId);
    if (params.fromDate) qs.append('fromDate', params.fromDate);
    if (params.toDate) qs.append('toDate', params.toDate);
    const query = qs.toString();
    return teacherRequest(`/schedules${query ? `?${query}` : ''}`);
  },

  createSchedule: (data) =>
    teacherRequest('/schedules', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getScheduleDetail: (scheduleId) =>
    teacherRequest(`/schedules/${encodeURIComponent(scheduleId)}`),

  updateSchedule: (scheduleId, data) =>
    teacherRequest(`/schedules/${encodeURIComponent(scheduleId)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteSchedule: (scheduleId) =>
    teacherRequest(`/schedules/${encodeURIComponent(scheduleId)}`, {
      method: 'DELETE',
    }),

  getAttendance: (scheduleId) =>
    teacherRequest(`/schedules/${encodeURIComponent(scheduleId)}/attendance`),

  saveAttendance: (scheduleId, attendanceRecords) =>
    teacherRequest(`/schedules/${encodeURIComponent(scheduleId)}/attendance`, {
      method: 'POST',
      body: JSON.stringify({ records: attendanceRecords }),
    }),

  getClassAttendanceStats: (classId) =>
    teacherRequest(`/classes/${encodeURIComponent(classId)}/attendance-stats`),

  /* ==========================================================================
     GIAI ĐOẠN 5: REPORTS & SUPPORT
     ========================================================================== */
  getReports: () =>
    teacherRequest('/reports'),

  getOverviewReport: () =>
    teacherRequest('/reports/overview'),

  getClassReport: (classId) =>
    teacherRequest(`/reports/classes/${encodeURIComponent(classId)}`),

  createReport: (data) =>
    teacherRequest('/reports', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getTickets: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.trangThai || params.status) qs.append('trangThai', params.trangThai || params.status);
    const query = qs.toString();
    return teacherRequest(`/support/tickets${query ? `?${query}` : ''}`);
  },

  createTicket: (data) =>
    teacherRequest('/support/tickets', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getTicketDetail: (ticketId) =>
    teacherRequest(`/support/tickets/${encodeURIComponent(ticketId)}`),

  replyTicket: (ticketId, noiDung) =>
    teacherRequest(`/support/tickets/${encodeURIComponent(ticketId)}/reply`, {
      method: 'POST',
      body: JSON.stringify({ noiDung }),
    }),
};

export default teacherService;
