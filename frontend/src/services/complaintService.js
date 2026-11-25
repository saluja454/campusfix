import { apiRequest } from "./api";
import { buildQueryString } from "../utils/constants";

export function getStudentDashboard() {
  return apiRequest("/api/complaints/dashboard");
}

export function submitComplaint(formData) {
  return apiRequest("/api/complaints", {
    method: "POST",
    body: formData,
  });
}

export function getMyComplaints(filters = {}) {
  return apiRequest(`/api/complaints${buildQueryString(filters)}`);
}

export function getComplaintById(id) {
  return apiRequest(`/api/complaints/${id}`);
}

export function getComplaintHistory(id) {
  return apiRequest(`/api/complaints/${id}/history`);
}
