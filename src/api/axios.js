import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

/**
 * CENTRALIZED AXIOS INSTANCE — assignment requires "Axios + API
 * Interceptors + Centralized Error Handling". This is that file.
 *
 * Every feature imports THIS instead of raw axios, so auth headers
 * and error handling live in exactly one place.
 */
export const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

/**
 * REQUEST INTERCEPTOR — runs before every request leaves the app.
 * Job: attach the JWT so protected endpoints know who we are.
 */
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token; // read store outside React
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * RESPONSE INTERCEPTOR — runs on every response.
 * Job 1: on 401 (expired/invalid token) force-logout everywhere at once.
 * Job 2: normalize errors so components can always read err.message.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || 'Something went wrong. Please try again.';

    if (status === 401 && useAuthStore.getState().token) {
      useAuthStore.getState().logout(); // session died -> clean slate
    }

    return Promise.reject(new Error(message));
  }
);
