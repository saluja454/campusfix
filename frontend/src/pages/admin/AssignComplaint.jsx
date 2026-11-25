import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PriorityBadge from "../../components/common/PriorityBadge";
import StatusBadge from "../../components/common/StatusBadge";
import {
  assignComplaint,
  getAllComplaints,
  getStaffMembers,
} from "../../services/adminService";
import { formatDateTime, getCategoryLabel } from "../../utils/constants";

export default function AssignComplaint() {
  const [complaints, setComplaints] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [verified, assigned, staff] = await Promise.all([
        getAllComplaints({ complaint_status: "verified" }),
        getAllComplaints({ complaint_status: "assigned" }),
        getStaffMembers(),
      ]);
      const combined = [...verified, ...assigned];
      setComplaints(combined);
      setStaffList(staff.filter((s) => s.is_active));

      const defaults = {};
      combined.forEach((c) => {
        if (c.assigned_to) defaults[c.id] = String(c.assigned_to);
      });
      setSelectedStaff(defaults);
    } catch (err) {
      setError(err.message || "Failed to load assignable complaints.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleAssign(complaintId) {
    const staffId = selectedStaff[complaintId];
    if (!staffId) {
      setError(`Please select a staff member for Complaint #${complaintId}.`);
      return;
    }
    setError("");
    setSuccess("");
    setBusyId(complaintId);
    try {
      await assignComplaint(complaintId, staffId, null);
      setSuccess(`Complaint #${complaintId} assigned successfully.`);
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to assign complaint.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Complaint Assignment</h1>
          <p>
            Only <strong>Verified</strong> complaints appear here and are
            eligible for staff assignment.
          </p>
        </div>
        <Link to="/admin/staff" className="btn btn-outline">
          Manage Staff Members
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card">
        {loading ? (
          <div className="page-loader">
            <div className="spinner" />
            <span>Loading verified complaints...</span>
          </div>
        ) : complaints.length === 0 ? (
          <div className="empty-state">
            No verified complaints are currently waiting for staff assignment.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title &amp; Category</th>
                  <th>Location</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Verified / Submitted</th>
                  <th>Assign Staff</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <Link to={`/admin/complaints/${c.id}`}>#{c.id}</Link>
                    </td>
                    <td className="table-title-cell">
                      <div>{c.title}</div>
                      <div className="table-sub-text">
                        {getCategoryLabel(c.category)}
                      </div>
                    </td>
                    <td>
                      <div>{c.building_name}</div>
                      <div className="table-sub-text">
                        {c.room_number
                          ? `Room ${c.room_number}`
                          : c.exact_location}
                      </div>
                    </td>
                    <td>
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td>
                      <StatusBadge status={c.complaint_status} />
                    </td>
                    <td className="table-sub-text">
                      {formatDateTime(c.updated_at)}
                    </td>
                    <td>
                      <select
                        className="form-select"
                        value={selectedStaff[c.id] || ""}
                        onChange={(e) =>
                          setSelectedStaff((prev) => ({
                            ...prev,
                            [c.id]: e.target.value,
                          }))
                        }
                      >
                        <option value="">Select staff...</option>
                        {staffList.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.full_name} ({s.department})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={busyId === c.id || staffList.length === 0}
                        onClick={() => handleAssign(c.id)}
                      >
                        {busyId === c.id
                          ? "Assigning..."
                          : c.assigned_to
                          ? "Reassign"
                          : "Assign"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
