import { api } from './axios';

/**
 * AUTH API MODULE — thin functions, one per endpoint.
 * Components never build URLs; they call these. If the backend
 * changes, only this file changes.
 */
export const authApi = {
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data).then((r) => r.data),
  resetPassword: (data) => api.post('/auth/reset-password', data).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};
