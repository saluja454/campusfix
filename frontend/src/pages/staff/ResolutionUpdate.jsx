import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import StatusBadge from "../../components/common/StatusBadge";
import {
  getAssignedComplaints,
  submitResolution,
  updateStaffComplaintStatus,
} from "../../services/staffService";

export default function ResolutionUpdate() {
  const { id } = useParams();
  const [tasks, setTasks] = useState([]);
  const [selectedId, setSelectedId] = useState(id || "");
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAssignedComplaints();
      const active = res.filter(
        (c) =>
          c.complaint_status === "assigned" ||
          c.complaint_status === "in_progress"
      );
      setTasks(active);
      if (!selectedId && active.length > 0) {
        setSelectedId(String(active[0].id));
      }
    } catch (err) {
      setError(err.message || "Failed to load active tasks.");
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const currentTask = tasks.find((t) => String(t.id) === String(selectedId));

  async function handleMarkInProgress() {
    if (!currentTask) return;
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      await updateStaffComplaintStatus(
        currentTask.id,
        "in_progress",
        remarks.trim() || null
      );
      setSuccess(`Task #${currentTask.id} moved to In Progress.`);
      setRemarks("");
      await loadTasks();
    } catch (err) {
      setError(err.message || "Failed to update status.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmitResolution(event) {
    event.preventDefault();
    if (!currentTask) return;
    setError("");
    setSuccess("");
    if (remarks.trim().length < 5) {
      setError("Resolution remarks (at least 5 characters) are required.");
      return;
    }
    setBusy(true);
    try {
      await submitResolution(currentTask.id, remarks.trim());
      setSuccess(`Task #${currentTask.id} marked as Resolved.`);
      setRemarks("");
      setSelectedId("");
      await loadTasks();
    } catch (err) {
      setError(err.message || "Failed to submit resolution.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Resolution Update</h1>
          <p>
            Start work on newly assigned complaints or submit resolution remarks
            for in-progress tasks.
          </p>
        </div>
        <Link to="/staff/complaints" className="btn btn-outline">
          All Assigned Complaints
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card" style={{ maxWidth: "680px" }}>
        {loading ? (
          <div className="page-loader">
            <div className="spinner" />
            <span>Loading active assignments...</span>
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            All of your assigned complaints are already resolved!
          </div>
        ) : (
          <form onSubmit={handleSubmitResolution}>
            <div className="form-group">
              <label className="form-label" htmlFor="res-task">
                Select Assigned Task
              </label>
              <select
                id="res-task"
                className="form-select"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
              >
                {tasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    #{t.id} — {t.title} ({t.building_name}) [{t.complaint_status}]
                  </option>
                ))}
              </select>
            </div>

            {currentTask && (
              <div className="readonly-identity-box">
                <div className="flex-row" style={{ justifyContent: "space-between" }}>
                  <strong>
                    #{currentTask.id}: {currentTask.title}
                  </strong>
                  <StatusBadge status={currentTask.complaint_status} />
                </div>
                <p className="table-sub-text mt-16">
                  Location: {currentTask.building_name} •{" "}
                  {currentTask.room_number
                    ? `Room ${currentTask.room_number}`
                    : currentTask.exact_location}
                </p>
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="res-remarks">
                {currentTask?.complaint_status === "assigned"
                  ? "Progress Note (Optional for starting work)"
                  : "Resolution Remarks (Required to resolve)"}
              </label>
              <textarea
                id="res-remarks"
                rows="4"
                className="form-textarea"
                placeholder="Enter progress update or complete resolution details..."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
              />
            </div>

            <div className="flex-row">
              {currentTask?.complaint_status === "assigned" && (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={busy}
                  onClick={handleMarkInProgress}
                >
                  {busy ? "Updating..." : "Mark In Progress"}
                </button>
              )}

              {currentTask?.complaint_status === "in_progress" && (
                <button
                  type="submit"
                  className="btn btn-success"
                  disabled={busy}
                >
                  {busy ? "Submitting..." : "Submit Resolution & Close"}
                </button>
              )}

              {currentTask && (
                <Link
                  to={`/staff/complaints/${currentTask.id}`}
                  className="btn btn-outline"
                >
                  Inspect Full Complaint
                </Link>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
