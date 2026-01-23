import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL && !import.meta.env.VITE_API_URL.endsWith("/api")
    ? `${import.meta.env.VITE_API_URL}/api`
    : import.meta.env.VITE_API_URL || "/api",
  withCredentials: true, 
  headers: {
    "Content-Type": "application/json",
  },
});


api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
    }

    if (!error.response) {
      console.error("Network error:", error.message);
    }

    return Promise.reject(error);
  }
);

export default api;
