import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export function getNotificationsWsUrl() {
  const token = localStorage.getItem("clinic_token");
  const base = API_BASE_URL.replace(/^http/, "ws") + "/ws/notifications";
  return token ? `${base}?token=${encodeURIComponent(token)}` : base;
}

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Attach the JWT token (if present) to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("clinic_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Centralized error handling: normalize error messages and handle 401s.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("clinic_token");
      localStorage.removeItem("clinic_user");
      if (!window.location.pathname.includes("/login")) {
        window.location.href = "/login";
      }
    }
    const message =
      error.response?.data?.detail ||
      error.message ||
      "Something went wrong. Please try again.";
    return Promise.reject(new Error(typeof message === "string" ? message : "Request failed."));
  }
);

export default api;
