import { formatDateTime, getStatusLabel } from "../../utils/constants";

const ROLE_LABELS = {
  student: "Student",
  admin: "Administrator / HOD",
  staff: "Staff Member",
};

export default function HistoryTimeline({ history = [] }) {
  if (!history || history.length === 0) {
    return <div className="empty-state">No timeline entries recorded yet.</div>;
  }

  return (
    <ul className="timeline">
      {history.map((entry) => {
        const dotClass =
          entry.new_status === "rejected"
            ? "timeline-dot-rejected"
            : entry.new_status === "resolved"
            ? "timeline-dot-resolved"
            : "";

        return (
          <li key={entry.id} className="timeline-item">
            <span className={`timeline-dot ${dotClass}`} />
            <div className="timeline-head">
              <span className="timeline-title">
                {entry.previous_status === entry.new_status
                  ? `${getStatusLabel(entry.new_status)} (Update)`
                  : `${getStatusLabel(entry.previous_status)} → ${getStatusLabel(
                      entry.new_status
                    )}`}
              </span>
              <span className="timeline-time">
                {formatDateTime(entry.changed_at)}
              </span>
            </div>
            <div className="timeline-meta">
              By {entry.actor_name || "User"} (
              {ROLE_LABELS[entry.actor_role] || entry.actor_role})
            </div>
            {entry.remarks && (
              <div className="timeline-remarks">{entry.remarks}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
