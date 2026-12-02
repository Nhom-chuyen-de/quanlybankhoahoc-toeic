// src/services/adminService.js
import { apiRequest } from './apiClient';

export const userService = {
  getUsers: async () => (await apiRequest('/admin/users')).data,
  getUserById: async () => {
    throw new Error('Not implemented');
  },
  createUser: async (data) => (await apiRequest('/admin/users', { method: 'POST', body: JSON.stringify(data) })).data,
  updateUser: async () => {
    throw new Error('Not implemented');
  },
  updateUserStatus: async (id, status) =>
    (await apiRequest(`/admin/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })).data,
  deleteUser: async () => {
    throw new Error('Not implemented');
  },
};

export const courseService = {
  getCourses: async () => (await apiRequest('/admin/courses')).data,
  getCourseById: async () => {
    throw new Error('Not implemented');
  },
  updateCourseStatus: async () => {
    throw new Error('Not implemented');
  },
  deleteCourse: async () => {
    throw new Error('Not implemented');
  },
};

export const orderService = {
  getOrders: async () => (await apiRequest('/admin/orders')).data,
  getOrderById: async (id) => (await apiRequest(`/admin/orders/${id}`)).data,
  createInvoice: async (id) => (await apiRequest(`/admin/orders/${id}/invoice`, { method: 'POST', body: JSON.stringify({}) })).data,
};

export const paymentService = {
  list: async () => (await apiRequest('/admin/payments')).data,
  manualConfirm: async (id) =>
    (await apiRequest(`/admin/payments/${id}/manual-confirm`, { method: 'POST', body: JSON.stringify({}) })).data,
  gateways: async () => (await apiRequest('/admin/payment-gateways')).data,
  createGateway: async (data) =>
    (await apiRequest('/admin/payment-gateways', { method: 'POST', body: JSON.stringify(data) })).data,
  updateGateway: async (id, data) =>
    (await apiRequest(`/admin/payment-gateways/${id}`, { method: 'PUT', body: JSON.stringify(data) })).data,
  toggleGateway: async (id) =>
    (await apiRequest(`/admin/payment-gateways/${id}/toggle`, { method: 'PATCH', body: JSON.stringify({}) })).data,
};

export const dashboardService = {
  getStats: async () => (await apiRequest('/admin/dashboard')).data,
  getRevenueChart: async () => {
    throw new Error('Not implemented');
  },
};

export const authService = {
  // TODO: nối API POST /api/admin/auth/login
  login: async (credentials) => {
    throw new Error('Not implemented');
  },

  // TODO: nối API POST /api/admin/auth/logout
  logout: async () => {
    throw new Error('Not implemented');
  },

  // TODO: nối API GET /api/admin/auth/me
  getMe: async () => {
    throw new Error('Not implemented');
  },
};
