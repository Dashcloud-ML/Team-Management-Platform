import { api } from './axios';

export const teamsApi = {
  list: () => api.get('/teams').then((r) => r.data),
  create: (data) => api.post('/teams', data).then((r) => r.data),
  addMember: (id, userId) => api.patch(`/teams/${id}`, { add: userId }).then((r) => r.data),
  removeMember: (id, userId) => api.patch(`/teams/${id}`, { remove: userId }).then((r) => r.data),
  remove: (id) => api.delete(`/teams/${id}`).then((r) => r.data),
};
