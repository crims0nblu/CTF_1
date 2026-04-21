// src/services/api.ts
import axios, { AxiosError, type InternalAxiosRequestConfig, type AxiosResponse } from "axios";

export type User = {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  bio?: string;
  links?: Record<string, unknown>;
  earnings?: number;
};

type AuthResponse = {
  user: User;
  accessToken: string;
};

// ─── Configuration ───────────────────────────────────────────────────────────
const BASE_URL = (import.meta as any).env.VITE_API_URL 
  || (import.meta as any).env.VITE_API_BASE_URL 
  || "/api";

let accessToken: string | null = null;
let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;
let refreshSubscribers: Array<(token: string | null) => void> = [];

const onRefreshed = (token: string | null) => {
  refreshSubscribers.splice(0).forEach((callback) => callback(token));
};

export const setAccessToken = (token: string | null) => {
  accessToken = token;
  if (token) {
    localStorage.setItem("accessToken", token);
  } else {
    localStorage.removeItem("accessToken");
  }
};

export const getAccessToken = () => accessToken;

// ─── Axios Instance ──────────────────────────────────────────────────────────
export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,        // Important for refresh token (httpOnly cookie)
});

// ─── Request Interceptor ─────────────────────────────────────────────────────
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessToken && config.headers) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Response Interceptor (Auto Refresh on 401) ─────────────────────────────
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/refresh")
    ) {
      originalRequest._retry = true;

      if (!isRefreshing) {
        isRefreshing = true;

        refreshPromise = api
          .post<AuthResponse>("/auth/refresh")
          .then((response) => {
            const newToken = response.data.accessToken;
            setAccessToken(newToken);
            onRefreshed(newToken);
            return newToken;
          })
          .catch((refreshError) => {
            setAccessToken(null);
            onRefreshed(null);
            // Redirect to login if refresh fails
            window.location.href = "/login";
            throw refreshError;
          })
          .finally(() => {
            isRefreshing = false;
            refreshPromise = null;
          });
      }

      // Wait for refresh to complete and retry original request
      return refreshPromise!.then((token) => {
        if (!token) {
          return Promise.reject(error);
        }

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${token}`;
        }

        return api(originalRequest);
      });
    }

    return Promise.reject(error);
  }
);

export default api;