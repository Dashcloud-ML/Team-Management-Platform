import { api } from './axios';

export const dashboardApi = {
  stats: () => api.get('/dashboard/stats').then((r) => r.data),
  charts: () => api.get('/dashboard/charts').then((r) => r.data),
  activities: () => api.get('/activities').then((r) => r.data),
};
