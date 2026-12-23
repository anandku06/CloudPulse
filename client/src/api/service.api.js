import api from "./axios";
export const services = (params) => api.get("/services", { params });
export const createService = (data) => api.post("/services", data);
export const updateService = (id, data) => api.patch(`/services/${id}`, data);
