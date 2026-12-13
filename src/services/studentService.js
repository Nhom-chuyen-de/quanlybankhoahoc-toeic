// src/services/studentService.js
import { apiRequest } from './apiClient';

export const studentAuthService = {
  async register(formData) {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(formData),
    });
  },

  async login(credentials) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  async googleLogin(payload) {
    return apiRequest('/auth/google', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async forgotPassword(email) {
    return apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async confirmReset({ email, token }) {
    return apiRequest(
      `/auth/confirm-reset?email=${encodeURIComponent(email)}&token=${encodeURIComponent(token)}`,
      { method: 'GET' }
    );
  },

  async getResetStatus(email, pollToken = '') {
    return apiRequest(
      `/auth/reset-status?email=${encodeURIComponent(email)}&pollToken=${encodeURIComponent(pollToken)}`,
      { method: 'GET' }
    );
  },

  async verifyResetOtp({ email, otp }) {
    return apiRequest('/auth/verify-reset-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });
  },

  async resetPassword({ email, token, otp, newPassword }) {
    return apiRequest('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, token, otp, newPassword }),
    });
  },

  async getMe() {
    return apiRequest('/auth/me', { method: 'GET' });
  },
};

export const studentPortalService = {
  async getPortalOverview() {
    return apiRequest('/learning/portal-overview', { method: 'GET' });
  },

  async submitAssignment(assignmentId, duongDanFile) {
    return apiRequest(`/learning/assignments/${assignmentId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ duongDanFile }),
    });
  },

  async getStoreCourses() {
    return apiRequest('/courses', { method: 'GET' });
  },

  async getProfile() {
    return apiRequest('/users/profile', { method: 'GET' });
  },

  async updateProfile(profileData) {
    return apiRequest('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  },

  async changePassword(passwordData) {
    return apiRequest('/users/change-password', {
      method: 'PUT',
      body: JSON.stringify(passwordData),
    });
  },

  async validateCoupon({ code, amount, courseId, courses }) {
    return apiRequest('/orders/validate-coupon', {
      method: 'POST',
      body: JSON.stringify({ code, amount, courseId, courses }),
    });
  },

  async checkout(checkoutData) {
    return apiRequest('/orders/checkout', {
      method: 'POST',
      body: JSON.stringify(checkoutData),
    });
  },

  async initQRPayment(checkoutData) {
    return apiRequest('/orders/qr-init', {
      method: 'POST',
      body: JSON.stringify(checkoutData),
    });
  },

  async getOrderQrPayment(orderId) {
    return apiRequest(`/orders/${encodeURIComponent(orderId)}/status?sync=1`, {
      method: 'GET',
    });
  },

  async getOrderPaymentStatus(orderId, { sync = false } = {}) {
    const query = sync ? '?sync=1' : '';
    return apiRequest(`/orders/${encodeURIComponent(orderId)}/status${query}`, {
      method: 'GET',
    });
  },

  async notifyOrderPaid(orderId) {
    return apiRequest(`/orders/${encodeURIComponent(orderId)}/notify-paid`, {
      method: 'POST',
    });
  },

  async cancelOrder(orderId) {
    return apiRequest(`/orders/${encodeURIComponent(orderId)}/cancel`, {
      method: 'POST',
    });
  },

  async requestRefund(orderId, reason) {
    return apiRequest(`/orders/${encodeURIComponent(orderId)}/refund`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },

  async getMyOrders() {
    return apiRequest('/orders/my-orders', {
      method: 'GET',
    });
  },

  async completeLesson(courseId, lessonId) {
    return apiRequest(`/learning/courses/${courseId}/lessons/${lessonId}/complete`, {
      method: 'POST',
    });
  },

  async uncompleteLesson(courseId, lessonId) {
    return apiRequest(`/learning/courses/${courseId}/lessons/${lessonId}/complete`, {
      method: 'DELETE',
    });
  },

  async getLessonNotes(courseId, lessonId) {
    return apiRequest(`/learning/courses/${courseId}/lessons/${lessonId}/notes`, {
      method: 'GET',
    });
  },

  async addLessonNote(courseId, lessonId, noteData) {
    return apiRequest(`/learning/courses/${courseId}/lessons/${lessonId}/notes`, {
      method: 'POST',
      body: JSON.stringify(noteData),
    });
  },

  async deleteLessonNote(courseId, lessonId, noteId) {
    return apiRequest(`/learning/courses/${courseId}/lessons/${lessonId}/notes/${noteId}`, {
      method: 'DELETE',
    });
  },

  async getAvailableQuizzes() {
    return apiRequest('/exams/quizzes', { method: 'GET' });
  },

  async getQuiz(quizId) {
    return apiRequest(`/exams/quizzes/${encodeURIComponent(quizId)}`, { method: 'GET' });
  },

  async getMyScores() {
    return apiRequest('/exams/my-scores', { method: 'GET' });
  },

  async getMyExamScores() {
    return apiRequest('/exams/ets-scores', { method: 'GET' });
  },

  async submitExam(quizId, answers) {
    return apiRequest(`/exams/quizzes/${quizId || 'default'}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
  },

  async getEtsTest() {
    return apiRequest('/exams/ets-test', { method: 'GET' });
  },

  async submitEtsTest(examId, answers) {
    return apiRequest('/exams/ets-test/submit', {
      method: 'POST',
      body: JSON.stringify({ examId, answers }),
    });
  },

  async submitCourseReview(courseId, reviewData) {
    return apiRequest(`/support/courses/${courseId || 'default'}/reviews`, {
      method: 'POST',
      body: JSON.stringify(reviewData),
    });
  },

  async createSupportTicket(ticketData) {
    return apiRequest('/support/tickets', {
      method: 'POST',
      body: JSON.stringify(ticketData),
    });
  },

  async getMyTickets() {
    return apiRequest('/support/my-tickets', { method: 'GET' });
  },

  async getTicketDetail(ticketId) {
    return apiRequest(`/support/tickets/${encodeURIComponent(ticketId)}`, { method: 'GET' });
  },

  async replyTicket(ticketId, message) {
    return apiRequest(`/support/tickets/${encodeURIComponent(ticketId)}/replies`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  },

  async getNotifications() {
    return apiRequest('/support/notifications', { method: 'GET' });
  },

  async markNotificationRead(notifId) {
    return apiRequest(`/support/notifications/${encodeURIComponent(notifId)}/read`, {
      method: 'PATCH',
    });
  },
};
