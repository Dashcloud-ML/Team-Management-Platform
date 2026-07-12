import { api } from './axios';

export const projectsApi = {
  // params: { status?, archived? } -> axios serializes to ?status=…&archived=…
  list: (params) => api.get('/projects', { params }).then((r) => r.data),
  get: (id) => api.get(`/projects/${id}`).then((r) => r.data),
  create: (data) => api.post('/projects', data).then((r) => r.data),
  update: (id, data) => api.patch(`/projects/${id}`, data).then((r) => r.data),
  archive: (id, archived) => api.patch(`/projects/${id}`, { archived }).then((r) => r.data),
  remove: (id) => api.delete(`/projects/${id}`).then((r) => r.data),
};
