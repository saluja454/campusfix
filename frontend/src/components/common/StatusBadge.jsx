import { getStatusLabel, getVerificationLabel } from "../../utils/constants";

export default function StatusBadge({ status, isVerification = false }) {
  const label = isVerification
    ? getVerificationLabel(status)
    : getStatusLabel(status);
  return <span className={`status-badge status-${status}`}>{label}</span>;
}
