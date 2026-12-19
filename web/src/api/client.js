import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sc_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !window.location.pathname.includes('/login')) {
      localStorage.removeItem('sc_token');
      localStorage.removeItem('sc_user');
    }
    return Promise.reject(err);
  }
);

export const getErrorMessage = (err, fallback = 'Đã xảy ra lỗi, vui lòng thử lại') =>
  err?.response?.data?.message || err?.message || fallback;

export default api;
