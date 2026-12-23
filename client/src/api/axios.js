import axios from "axios";
import toast from "react-hot-toast";
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("cloudpulse_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(
  (r) => r,
  (error) => {
    if (
      error.response?.status === 401 &&
      localStorage.getItem("cloudpulse_token")
    ) {
      localStorage.removeItem("cloudpulse_token");
      localStorage.removeItem("cloudpulse_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);
export const message = (error) =>
  error.response?.data?.errors?.[0]?.message ||
  error.response?.data?.message ||
  "Something went wrong";
export { toast };
export default api;
