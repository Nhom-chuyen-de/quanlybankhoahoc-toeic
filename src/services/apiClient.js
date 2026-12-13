// src/services/apiClient.js
const API_BASE_URL =
  import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api/v1' : 'http://localhost:5000/api/v1');

export function getApiOrigin() {
  try {
    if (typeof window !== 'undefined') {
      return new URL(API_BASE_URL, window.location.origin).origin;
    }
    return new URL(API_BASE_URL).origin;
  } catch {
    return typeof window !== 'undefined' ? window.location.origin : '';
  }
}

export function resolveBackendAssetUrl(rawUrl) {
  const value = String(rawUrl || '').trim();
  if (!value) return '';
  if (/^(javascript|vbscript|data:text\/html):/i.test(value)) return '';
  if (/^https?:\/\//i.test(value) || value.startsWith('data:') || value.startsWith('blob:')) {
    return value;
  }
  const normalizedPath = value.startsWith('/') ? value : `/${value}`;
  const origin = getApiOrigin();
  return origin ? `${origin}${normalizedPath}` : normalizedPath;
}

export async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  const token = localStorage.getItem('auth_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const error = new Error(data.message || `Lỗi yêu cầu: ${res.statusText}`);
      error.status = res.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      const err = new Error('Không thể kết nối đến máy chủ Backend. Vui lòng kiểm tra lại dịch vụ.');
      err.isNetworkError = true;
      throw err;
    }
    throw error;
  }
}
