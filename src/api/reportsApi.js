import { api } from './axios';

export const reportsApi = {
  get: () => api.get('/reports').then((r) => r.data),
};
