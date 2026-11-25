import { Link } from "react-router-dom";
import { formatDateTime, getCategoryLabel } from "../../utils/constants";
import PriorityBadge from "./PriorityBadge";
import StatusBadge from "./StatusBadge";

export default function ComplaintTable({
  complaints = [],
  detailBasePath,
  actionLabel = "View",
  showStudent = false,
  showStaff = true,
  emptyMessage = "No complaints found.",
}) {
  if (!complaints || complaints.length === 0) {
    return <div className="empty-state">{emptyMessage}</div>;
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Title &amp; Category</th>
            {showStudent && <th>Student</th>}
            <th>Location</th>
            <th>Priority</th>
            <th>Verification</th>
            <th>Status</th>
            {showStaff && <th>Assigned Staff</th>}
            <th>Submitted</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {complaints.map((c) => (
            <tr key={c.id}>
              <td>#{c.id}</td>
              <td className="table-title-cell">
                <div>{c.title}</div>
                <div className="table-sub-text">
                  {getCategoryLabel(c.category)}
                </div>
              </td>
              {showStudent && (
                <td>
                  <div>{c.student_name || "—"}</div>
                  {c.student_roll_number && (
                    <div className="table-sub-text">{c.student_roll_number}</div>
                  )}
                </td>
              )}
              <td>
                <div>{c.building_name}</div>
                <div className="table-sub-text">
                  {c.room_number ? `Room ${c.room_number}` : c.exact_location}
                </div>
              </td>
              <td>
                <PriorityBadge priority={c.priority} />
              </td>
              <td>
                <StatusBadge status={c.verification_status} isVerification />
              </td>
              <td>
                <StatusBadge status={c.complaint_status} />
              </td>
              {showStaff && (
                <td>{c.assigned_staff_name || "Unassigned"}</td>
              )}
              <td className="table-sub-text">{formatDateTime(c.created_at)}</td>
              <td>
                <Link
                  to={`${detailBasePath}/${c.id}`}
                  className="btn btn-outline btn-sm"
                >
                  {actionLabel}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
