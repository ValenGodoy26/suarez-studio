import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.trim() || "http://localhost:4000/api";

export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");
const ADMIN_LOGIN_PATH = "/admin/login";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: false,
});

export function getAdminToken() {
  return localStorage.getItem("suarez_admin_token");
}

export function clearAdminSession() {
  localStorage.removeItem("suarez_admin_token");
  localStorage.removeItem("suarez_admin_user");
}

export function setAdminToken(token) {
  if (token) {
    localStorage.setItem("suarez_admin_token", token);
  } else {
    clearAdminSession();
  }
}

export function resolveAssetUrl(url) {
  if (!url || typeof url !== "string") return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_ORIGIN}${url.startsWith("/") ? url : `/${url}`}`;
}

api.interceptors.request.use((config) => {
  const token = getAdminToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const currentPath = window.location.pathname;
    const isAdminArea = currentPath.startsWith("/admin");
    const isLoginRequest = error?.config?.url?.includes("/auth/login");

    if (status === 401 && isAdminArea && !isLoginRequest) {
      clearAdminSession();

      if (currentPath !== ADMIN_LOGIN_PATH) {
        const next = encodeURIComponent(`${window.location.pathname}${window.location.search}`);
        window.location.replace(`${ADMIN_LOGIN_PATH}?expired=1&next=${next}`);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
