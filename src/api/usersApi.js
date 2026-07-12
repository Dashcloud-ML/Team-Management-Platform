import { api } from './axios';

export const usersApi = {
  list: () => api.get('/users').then((r) => r.data),
};
