import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json"
  }
});

let accessToken = null;
let refreshPromise = null;

export const setAccessToken = (token) => {
  accessToken = token;
};

// One shared refresh operation for the entire application.
export function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = api.post("/auth/refresh")
      .then(({ data }) => {
        setAccessToken(data.accessToken);
        return data;
      })
      .catch((error) => {
        setAccessToken(null);
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

// Attach access token to requests.
api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

// Show consistent feedback for successful changes and API failures.
const isAuthRequest = (url = "") => /\/auth\/(login|register|refresh|logout)/.test(url);
const notify = (type, message) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("dts:toast", { detail: { type, message } }));
  }
};

// Automatically refresh expired access tokens and report API outcomes.
api.interceptors.response.use(
  (response) => {
    const method = (response.config?.method || "get").toLowerCase();
    if (["post", "put", "patch", "delete"].includes(method) && !isAuthRequest(response.config?.url)) {
      notify("success", response.data?.message || "Changes saved successfully.");
    }
    return response;
  },

  async (error) => {
    const original = error.config;

    if (!original) return Promise.reject(error);

    if (!isAuthRequest(original.url) && error.response?.status !== 401) {
      const message = error.response?.data?.message || error.message || "Something went wrong. Please try again.";
      notify("error", message);
    }

    if (error.response?.status !== 401) {
      return Promise.reject(error);
    }

    const isAuthEndpoint =
      original.url?.includes("/auth/login") ||
      original.url?.includes("/auth/register") ||
      original.url?.includes("/auth/refresh") ||
      original.url?.includes("/auth/logout");

    if (isAuthEndpoint || original._retry) {
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      const data = await refreshAccessToken();

      original.headers = original.headers || {};
      original.headers.Authorization = `Bearer ${data.accessToken}`;

      return api(original);
    } catch (refreshError) {
      setAccessToken(null);
      return Promise.reject(refreshError);
    }
  }
);

export default api;