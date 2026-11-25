export const COMPLAINT_CATEGORIES = [
  { value: "electrical", label: "Electrical Problems" },
  { value: "internet_wifi", label: "Internet and Wi-Fi" },
  { value: "lab_equipment", label: "Laboratory Equipment" },
  { value: "classroom", label: "Classroom Problems" },
  { value: "water_supply", label: "Water Supply" },
  { value: "furniture", label: "Furniture" },
  { value: "cleanliness", label: "Cleanliness" },
  { value: "washroom", label: "Washroom Maintenance" },
  { value: "projector_display", label: "Projector and Display Equipment" },
  { value: "other", label: "Other" },
];

export const PRIORITIES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

export const LOCATION_TYPES = [
  { value: "indoor", label: "Indoor (Classroom / Lab / Room)" },
  { value: "common_area", label: "Common Area (Corridor / Hall / Library)" },
  { value: "outdoor", label: "Outdoor (Grounds / Parking / Garden)" },
];

export const COMPLAINT_STATUSES = [
  { value: "pending_verification", label: "Pending Verification" },
  { value: "verified", label: "Verified" },
  { value: "assigned", label: "Assigned" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "rejected", label: "Rejected" },
];

export const VERIFICATION_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "verified", label: "Verified" },
  { value: "rejected", label: "Rejected" },
];

const CATEGORY_MAP = Object.fromEntries(
  COMPLAINT_CATEGORIES.map((c) => [c.value, c.label])
);
const PRIORITY_MAP = Object.fromEntries(
  PRIORITIES.map((p) => [p.value, p.label])
);
const STATUS_MAP = {
  submitted: "Submitted",
  ...Object.fromEntries(COMPLAINT_STATUSES.map((s) => [s.value, s.label])),
};
const VERIFICATION_MAP = Object.fromEntries(
  VERIFICATION_STATUSES.map((v) => [v.value, v.label])
);
const LOCATION_TYPE_MAP = Object.fromEntries(
  LOCATION_TYPES.map((l) => [l.value, l.label])
);

export function getCategoryLabel(value) {
  return CATEGORY_MAP[value] || value;
}

export function getPriorityLabel(value) {
  return PRIORITY_MAP[value] || value;
}

export function getStatusLabel(value) {
  return STATUS_MAP[value] || value;
}

export function getVerificationLabel(value) {
  return VERIFICATION_MAP[value] || value;
}

export function getLocationTypeLabel(value) {
  return LOCATION_TYPE_MAP[value] || value;
}

export function formatDateTime(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getImageUrl(imagePath) {
  if (!imagePath) return null;
  const base = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");
  const normalized = imagePath.startsWith("/") ? imagePath : `/${imagePath}`;
  return `${base}${normalized}`;
}

export function buildQueryString(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      qs.set(key, String(val).trim());
    }
  });
  const encoded = qs.toString();
  return encoded ? `?${encoded}` : "";
}
