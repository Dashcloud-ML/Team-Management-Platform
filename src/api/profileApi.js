import { api } from './axios';

export const profileApi = {
  update: (data) => api.patch('/profile', data).then((r) => r.data),
  changePassword: (data) => api.post('/profile/password', data).then((r) => r.data),
  updatePrefs: (prefs) => api.patch('/profile/preferences', prefs).then((r) => r.data),
};
