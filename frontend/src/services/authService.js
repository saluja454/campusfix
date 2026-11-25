import { apiRequest } from "./api";

export function registerStudent(payload) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: payload,
    skipAuth: true,
  });
}

export function loginUser(payload) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: payload,
    skipAuth: true,
  });
}

export function getCurrentUser() {
  return apiRequest("/api/auth/me");
}
