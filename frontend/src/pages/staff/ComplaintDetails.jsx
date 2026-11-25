import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import HistoryTimeline from "../../components/common/HistoryTimeline";
import PriorityBadge from "../../components/common/PriorityBadge";
import StatusBadge from "../../components/common/StatusBadge";
import {
  getStaffComplaintById,
  submitResolution,
  updateStaffComplaintStatus,
} from "../../services/staffService";
import {
  formatDateTime,
  getCategoryLabel,
  getImageUrl,
  getLocationTypeLabel,
} from "../../utils/constants";

export default function StaffComplaintDetails() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [progressRemarks, setProgressRemarks] = useState("");
  const [resolutionRemarks, setResolutionRemarks] = useState("");

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getStaffComplaintById(id);
      setComplaint(res);
    } catch (err) {
      setError(err.message || "Failed to load assigned complaint.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  async function handleStartWork(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      const updated = await updateStaffComplaintStatus(
        id,
        "in_progress",
        progressRemarks
      );
      setComplaint(updated);
      setProgressRemarks("");
      setSuccess("Complaint marked as In Progress.");
    } catch (err) {
      setError(err.message || "Failed to update status.");
    } finally {
      setBusy(false);
    }
  }

  async function handleResolve(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (resolutionRemarks.trim().length < 5) {
      setError(
        "Please enter detailed resolution remarks (at least 5 characters)."
      );
      return;
    }
    setBusy(true);
    try {
      const updated = await submitResolution(id, resolutionRemarks.trim());
      setComplaint(updated);
      setResolutionRemarks("");
      setSuccess("Complaint marked as Resolved and student notified.");
    } catch (err) {
      setError(err.message || "Failed to submit resolution.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Loading task details...</span>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div>
        <div className="alert alert-error">{error || "Complaint not found."}</div>
        <Link to="/staff/complaints" className="btn btn-outline">
          &larr; Back to Assigned Complaints
        </Link>
      </div>
    );
  }

  const imageUrl = getImageUrl(complaint.image_path);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>
            Task #{complaint.id}: {complaint.title}
          </h1>
          <p>Submitted on {formatDateTime(complaint.created_at)}</p>
        </div>
        <Link to="/staff/complaints" className="btn btn-outline">
          &larr; Back to Assigned Complaints
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="detail-grid">
        <div>
          <div className="card mb-24">
            <div className="card-header">
              <h2 className="card-title">Problem &amp; Location Details</h2>
              <div className="flex-row">
                <PriorityBadge priority={complaint.priority} />
                <StatusBadge status={complaint.complaint_status} />
              </div>
            </div>

            <div className="detail-kv-grid">
              <div>
                <div className="profile-item-label">Category</div>
                <div className="profile-item-value">
                  {getCategoryLabel(complaint.category)}
                </div>
              </div>
              <div>
                <div className="profile-item-label">Location Type</div>
                <div className="profile-item-value">
                  {getLocationTypeLabel(complaint.location_type)}
                </div>
              </div>
              <div>
                <div className="profile-item-label">Building</div>
                <div className="profile-item-value">
                  {complaint.building_name}
                </div>
              </div>
              <div>
                <div className="profile-item-label">Department / Block</div>
                <div className="profile-item-value">{complaint.department}</div>
              </div>
              <div>
                <div className="profile-item-label">Floor</div>
                <div className="profile-item-value">
                  {complaint.floor_number}
                </div>
              </div>
              <div>
                <div className="profile-item-label">Room Number</div>
                <div className="profile-item-value">
                  {complaint.room_number || "N/A"}
                </div>
              </div>
              <div>
                <div className="profile-item-label">Exact Location</div>
                <div className="profile-item-value">
                  {complaint.exact_location}
                </div>
              </div>
              {complaint.landmark && (
                <div>
                  <div className="profile-item-label">Landmark</div>
                  <div className="profile-item-value">{complaint.landmark}</div>
                </div>
              )}
            </div>

            <div className="mt-24">
              <div className="profile-item-label">Problem Description</div>
              <div className="detail-description">{complaint.description}</div>
            </div>

            {imageUrl && (
              <div className="mt-24">
                <div className="profile-item-label">Photographic Evidence</div>
                <div className="evidence-image-box">
                  <img
                    src={imageUrl}
                    alt={`Evidence for complaint #${complaint.id}`}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="card-title">History Timeline</h2>
            <HistoryTimeline history={complaint.history} />
          </div>
        </div>

        <div>
          <div className="card mb-24">
            <h2 className="card-title mb-16">Reported By</h2>
            <div className="mb-16">
              <div className="profile-item-label">Student</div>
              <div className="profile-item-value">
                {complaint.student?.full_name || "—"} (
                {complaint.student?.roll_number || "—"})
              </div>
            </div>
            <div>
              <div className="profile-item-label">Contact Email</div>
              <div className="profile-item-value">
                {complaint.student?.email || "—"}
              </div>
            </div>
          </div>

          {/* Workflow Action Box */}
          <div className="card">
            <h2 className="card-title mb-16">Work &amp; Resolution Update</h2>

            {complaint.complaint_status === "assigned" && (
              <form onSubmit={handleStartWork}>
                <p className="table-sub-text mb-16">
                  Accept this verified assignment and mark it as{" "}
                  <strong>In Progress</strong> before resolving.
                </p>
                <div className="form-group">
                  <label className="form-label" htmlFor="progress-note">
                    Work Started Note (Optional)
                  </label>
                  <textarea
                    id="progress-note"
                    rows="2"
                    className="form-textarea"
                    placeholder="e.g. Inspecting faulty wiring / ordering spare bulb"
                    value={progressRemarks}
                    onChange={(e) => setProgressRemarks(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary btn-full"
                  disabled={busy}
                >
                  {busy ? "Updating..." : "Accept & Mark In Progress"}
                </button>
              </form>
            )}

            {complaint.complaint_status === "in_progress" && (
              <form onSubmit={handleResolve}>
                <p className="table-sub-text mb-16">
                  Once work is completed, provide resolution remarks to close
                  this complaint.
                </p>
                <div className="form-group">
                  <label className="form-label" htmlFor="resolve-remarks">
                    Resolution Remarks <span className="required-star">*</span>
                  </label>
                  <textarea
                    id="resolve-remarks"
                    rows="4"
                    className="form-textarea"
                    placeholder="Describe the repair/resolution performed..."
                    value={resolutionRemarks}
                    onChange={(e) => setResolutionRemarks(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-success btn-full"
                  disabled={busy}
                >
                  {busy ? "Submitting..." : "Mark as Resolved"}
                </button>
              </form>
            )}

            {complaint.complaint_status === "resolved" && (
              <div>
                <div className="alert alert-success">
                  This complaint has been resolved.
                </div>
                <div className="profile-item-label">Resolution Remarks</div>
                <div className="detail-description">
                  {complaint.resolution_remarks}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
