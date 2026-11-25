import { apiRequest } from "./api";
import { buildQueryString } from "../utils/constants";

export function getStaffDashboard() {
  return apiRequest("/api/staff/dashboard");
}

export function getAssignedComplaints(filters = {}) {
  return apiRequest(`/api/staff/complaints${buildQueryString(filters)}`);
}

export function getStaffComplaintById(id) {
  return apiRequest(`/api/staff/complaints/${id}`);
}

export function updateStaffComplaintStatus(id, status, remarks) {
  return apiRequest(`/api/staff/complaints/${id}/status`, {
    method: "PATCH",
    body: {
      status,
      remarks: remarks || null,
    },
  });
}

export function submitResolution(id, resolutionRemarks) {
  return apiRequest(`/api/staff/complaints/${id}/resolution`, {
    method: "POST",
    body: {
      resolution_remarks: resolutionRemarks,
    },
  });
}
