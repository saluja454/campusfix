import { apiRequest } from "./api";

export function getNotifications(unreadOnly = false) {
  const qs = unreadOnly ? "?unread_only=true" : "";
  return apiRequest(`/api/notifications${qs}`);
}

export function markNotificationRead(id) {
  return apiRequest(`/api/notifications/${id}/read`, {
    method: "PATCH",
  });
}

export function markAllNotificationsRead() {
  return apiRequest("/api/notifications/read-all", {
    method: "PATCH",
  });
}
