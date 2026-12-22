import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 90000,
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use((response) => response, (error) => {
  if (error.response?.status === 401 && !error.config?.url?.startsWith('/auth/')) {
    localStorage.removeItem('token');
    const next = window.location.pathname + window.location.search;
    window.location.assign(`/login?next=${encodeURIComponent(next)}`);
  }
  return Promise.reject(error);
});

export const apiError = (error, fallback = 'Unable to complete the request.') => {
  if (!error.response) return 'Cannot reach the server. Please make sure the backend is running and try again.';
  if (error.response.status === 404 && typeof error.response.data === 'string') return 'API route unavailable. Please restart the backend server.';
  return error.response.data?.message || fallback;
};
export default api;
