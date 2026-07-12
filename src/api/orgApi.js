import { api } from './axios';

export const orgApi = {
  get: () => api.get('/organization').then((r) => r.data),
  update: (data) => api.patch('/organization', data).then((r) => r.data),
  invite: (data) => api.post('/organization/invite', data).then((r) => r.data),
  removeMember: (id) => api.delete(`/organization/members/${id}`).then((r) => r.data),
  changeRole: (id, role) => api.patch(`/organization/members/${id}/role`, { role }).then((r) => r.data),
};
