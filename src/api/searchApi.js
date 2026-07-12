import { api } from './axios';

export const searchApi = {
  query: (q) => api.get('/search', { params: { q } }).then((r) => r.data),
};
