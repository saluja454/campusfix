import { apiRequest } from "./api";
import { buildQueryString } from "../utils/constants";

export function getAdminDashboard() {
  return apiRequest("/api/admin/dashboard");
}

export function getAdminAnalytics() {
  return apiRequest("/api/admin/analytics");
}

export function getAllComplaints(filters = {}) {
  return apiRequest(`/api/admin/complaints${buildQueryString(filters)}`);
}

export function getPendingVerification() {
  return apiRequest("/api/admin/pending-verification");
}

export function getAdminComplaintById(id) {
  return apiRequest(`/api/admin/complaints/${id}`);
}

export function verifyComplaint(id, remarks) {
  return apiRequest(`/api/admin/complaints/${id}/verify`, {
    method: "PATCH",
    body: { remarks: remarks || null },
  });
}

export function rejectComplaint(id, rejectionReason, remarks) {
  return apiRequest(`/api/admin/complaints/${id}/reject`, {
    method: "PATCH",
    body: {
      rejection_reason: rejectionReason,
      remarks: remarks || null,
    },
  });
}

export function assignComplaint(id, staffId, remarks) {
  return apiRequest(`/api/admin/complaints/${id}/assign`, {
    method: "PATCH",
    body: {
      staff_id: Number(staffId),
      remarks: remarks || null,
    },
  });
}

export function updatePriority(id, priority, remarks) {
  return apiRequest(`/api/admin/complaints/${id}/priority`, {
    method: "PATCH",
    body: {
      priority,
      remarks: remarks || null,
    },
  });
}

export function getRegisteredStudents(search = "") {
  return apiRequest(`/api/admin/users${buildQueryString({ search })}`);
}

export function getStaffMembers() {
  return apiRequest("/api/admin/staff");
}

export function createStaffMember(payload) {
  return apiRequest("/api/admin/staff", {
    method: "POST",
    body: payload,
  });
}

export function updateStaffMember(id, payload) {
  return apiRequest(`/api/admin/staff/${id}`, {
    method: "PATCH",
    body: payload,
  });
}
