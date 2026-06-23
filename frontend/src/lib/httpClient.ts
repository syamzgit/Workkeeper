import axios, {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import {
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
  clearTokens,
} from "./tokenManager";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api";
const IS_DEV = import.meta.env.DEV;

export interface ApiError {
  status: number;
  message: string;
  errors?: Record<string, string[]>;
  traceId?: string;
}

export function isApiError(value: unknown): value is ApiError {
  return typeof value === "object" && value !== null && "status" in value;
}

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30_000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

http.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (IS_DEV) {
      console.debug(`[API] → ${config.method?.toUpperCase()} ${config.url}`);
    }
    return config;
  },
  (error) => Promise.reject(error),
);

let _refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) throw new Error("No refresh token available");

  // Plain axios (not `http`) to avoid interceptor recursion on 401.
  const response = await axios.post<{
    accessToken: string;
    refreshToken: string;
  }>(`${API_BASE_URL}/auth/refresh`, { refreshToken });

  const newToken = response.data.accessToken;
  setAccessToken(newToken);

  // The backend ROTATES the refresh token on every refresh (the old one is
  // revoked server-side). Persist the new one, otherwise the next refresh
  // sends a dead token and the user gets logged out on the following reload.
  if (response.data.refreshToken) {
    setRefreshToken(response.data.refreshToken);
  }

  return newToken;
}

http.interceptors.response.use(
  (response: AxiosResponse) => {
    if (IS_DEV) {
      console.debug(
        `[API] ← ${response.status} ${response.config.url}`,
      );
    }
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      originalRequest.url !== "/auth/refresh"
    ) {
      originalRequest._retry = true;

      try {
        // Dedupe concurrent 401s so we only refresh once.
        if (!_refreshPromise) {
          _refreshPromise = refreshAccessToken().finally(() => {
            _refreshPromise = null;
          });
        }
        const newToken = await _refreshPromise;
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
        }
        return http(originalRequest);
      } catch {
        clearTokens();
        window.location.href = "/login";
        return Promise.reject(buildApiError(error));
      }
    }

    return Promise.reject(buildApiError(error));
  },
);

function buildApiError(error: AxiosError): ApiError {
  const status = error.response?.status ?? 0;
  const data = error.response?.data as Record<string, unknown> | undefined;

  // .NET ProblemDetails shape: { title, detail, errors, traceId }.
  const message =
    (data?.detail as string) ??
    (data?.title as string) ??
    error.message ??
    "An unexpected error occurred";

  return {
    status,
    message,
    errors: data?.errors as Record<string, string[]> | undefined,
    traceId: data?.traceId as string | undefined,
  };
}
