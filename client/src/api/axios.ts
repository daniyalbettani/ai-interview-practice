import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import type { ApiErrorResponse } from "../types";

const rawApiUrl = (import.meta.env.VITE_API_URL ?? "").trim().replace(/^["']|["']$/g, "");

// Ensure VITE_API_URL always has a protocol so Axios never throws "Invalid URL"
const normalizeBaseUrl = (value: string): string => {
  if (!value) {
    return "http://localhost:5000/api";
  }
  const withProtocol =
    value.startsWith("http://") || value.startsWith("https://") || value.startsWith("/")
      ? value
      : `https://${value}`;
  return withProtocol.replace(/\/+$/, "");
};

const baseURL = normalizeBaseUrl(rawApiUrl);

// Shared Axios instance so every API call uses the same base URL and auth header
const api = axios.create({
  baseURL,
});

// Attach the saved JWT to every outgoing request if the user is logged in
api.interceptors.request.use((config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Extracts a friendly, readable message from an Axios or unknown error
export const getApiErrorMessage = (error: unknown, fallback = "Something went wrong"): string => {
  if (error instanceof AxiosError) {
    const data = error.response?.data as Partial<ApiErrorResponse> | undefined;
    if (data && typeof data.message === "string" && data.message.trim()) {
      return data.message;
    }
    if (!error.response) {
      return "Cannot reach the server right now. Please check your connection or try again in a moment.";
    }
    if (error.message) {
      return error.message;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
};

export default api;
