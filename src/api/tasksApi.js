import { api } from './axios';

export const tasksApi = {
  get: (id) => api.get(`/tasks/${id}`).then((r) => r.data),
  create: (data) => api.post('/tasks', data).then((r) => r.data),
  update: (id, data) => api.patch(`/tasks/${id}`, data).then((r) => r.data),
  move: (id, status) => api.patch(`/tasks/${id}`, { status }).then((r) => r.data),
  remove: (id) => api.delete(`/tasks/${id}`).then((r) => r.data),
  addComment: (id, text) => api.post(`/tasks/${id}/comments`, { text }).then((r) => r.data),
  addAttachment: (id, meta) => api.post(`/tasks/${id}/attachments`, meta).then((r) => r.data),
};
