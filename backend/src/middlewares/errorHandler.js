import { apiError } from '../utils/response.js';

export function errorHandler(err, req, res, _next) {
  console.error('[Error Handler]', err);
  const status = err.status || 500;
  const isDev = process.env.NODE_ENV === 'development';
  const message = status >= 500 && !isDev
    ? 'Lỗi máy chủ nội bộ'
    : (err.message || 'Lỗi máy chủ nội bộ');
  return apiError(res, message, status, isDev ? err.stack : null);
}
