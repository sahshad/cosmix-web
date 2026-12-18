import { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { api } from './api';
import { useAuthStore } from '@/features/auth/store';
import {
  handleInvalidSession,
  isAuthRefreshError,
  refreshAccessToken,
} from '@/features/auth/lib/token-refresh';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Requests that must never trigger the refresh flow: the refresh call itself
// (a 401 here means the session is genuinely gone, not "needs a refresh"),
// and login/register, whose 401s are credential errors, not expired tokens.
const AUTH_ENDPOINTS = ['/auth/refresh', '/auth/login', '/auth/register'];

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig;
    const status = error.response?.status;
    const isAuthEndpoint = AUTH_ENDPOINTS.some((url) => originalRequest?.url?.includes(url));

    if (status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;

      try {
        const newToken = await refreshAccessToken();
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        if (isAuthRefreshError(refreshError) && refreshError.kind === 'invalid') {
          handleInvalidSession();
        }
        return Promise.reject(refreshError);
      }
    }

    if (status === 403) {
      console.error('Forbidden');
    }

    return Promise.reject(error);
  }
);
