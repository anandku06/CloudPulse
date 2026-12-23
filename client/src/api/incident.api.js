import api from "./axios";
export const incidents = (params) => api.get("/incidents", { params });
export const incident = (id) => api.get(`/incidents/${id}`);
export const createIncident = (data) => api.post("/incidents", data);
export const addUpdate = (id, data) =>
  api.post(`/incidents/${id}/updates`, data);
