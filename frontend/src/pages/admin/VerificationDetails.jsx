import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import HistoryTimeline from "../../components/common/HistoryTimeline";
import PriorityBadge from "../../components/common/PriorityBadge";
import StatusBadge from "../../components/common/StatusBadge";
import {
  assignComplaint,
  getAdminComplaintById,
  getStaffMembers,
  rejectComplaint,
  updatePriority,
  verifyComplaint,
} from "../../services/adminService";
import {
  PRIORITIES,
  formatDateTime,
  getCategoryLabel,
  getImageUrl,
  getLocationTypeLabel,
} from "../../utils/constants";

export default function VerificationDetails() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [busy, setBusy] = useState(false);

  // Action form states
  const [verifyRemarks, setVerifyRemarks] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [rejectRemarks, setRejectRemarks] = useState("");
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [assignRemarks, setAssignRemarks] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("medium");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [detail, staff] = await Promise.all([
        getAdminComplaintById(id),
        getStaffMembers(),
      ]);
      setComplaint(detail);
      setSelectedPriority(detail.priority);
      if (detail.assigned_to) {
        setSelectedStaffId(String(detail.assigned_to));
      }
      setStaffList(staff.filter((s) => s.is_active));
    } catch (err) {
      setError(err.message || "Failed to load complaint details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleVerify(event) {
    event.preventDefault();
    setError("");
    setSuccessMsg("");
    setBusy(true);
    try {
      const updated = await verifyComplaint(id, verifyRemarks);
      setComplaint(updated);
      setSuccessMsg(
        "Complaint verified successfully. You may now assign it to a staff member."
      );
    } catch (err) {
      setError(err.message || "Failed to verify complaint.");
    } finally {
      setBusy(false);
    }
  }

  async function handleReject(event) {
    event.preventDefault();
    setError("");
    setSuccessMsg("");
    if (rejectReason.trim().length < 5) {
      setError("Please provide a clear rejection reason (at least 5 characters).");
      return;
    }
    setBusy(true);
    try {
      const updated = await rejectComplaint(
        id,
        rejectReason.trim(),
        rejectRemarks
      );
      setComplaint(updated);
      setSuccessMsg("Complaint rejected and rejection reason recorded.");
    } catch (err) {
      setError(err.message || "Failed to reject complaint.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAssign(event) {
    event.preventDefault();
    setError("");
    setSuccessMsg("");
    if (!selectedStaffId) {
      setError("Please select a staff member to assign.");
      return;
    }
    setBusy(true);
    try {
      const updated = await assignComplaint(id, selectedStaffId, assignRemarks);
      setComplaint(updated);
      setSuccessMsg("Verified complaint assigned to staff member.");
    } catch (err) {
      setError(err.message || "Failed to assign complaint.");
    } finally {
      setBusy(false);
    }
  }

  async function handlePriorityChange(event) {
    event.preventDefault();
    setError("");
    setSuccessMsg("");
    setBusy(true);
    try {
      const updated = await updatePriority(id, selectedPriority, null);
      setComplaint(updated);
      setSuccessMsg("Complaint priority updated.");
    } catch (err) {
      setError(err.message || "Failed to update priority.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Loading complaint inspection view...</span>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div>
        <div className="alert alert-error">{error || "Complaint not found."}</div>
        <Link to="/admin/complaints" className="btn btn-outline">
          &larr; Back to All Complaints
        </Link>
      </div>
    );
  }

  const imageUrl = getImageUrl(complaint.image_path);
  const canVerifyOrReject =
    complaint.verification_status === "pending" &&
    complaint.complaint_status === "pending_verification";
  const canAssign =
    complaint.verification_status === "verified" &&
    (complaint.complaint_status === "verified" ||
      complaint.complaint_status === "assigned");

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>
            Examine Complaint #{complaint.id}: {complaint.title}
          </h1>
          <p>Submitted on {formatDateTime(complaint.created_at)}</p>
        </div>
        <div className="flex-row">
          <Link to="/admin/pending-verification" className="btn btn-outline">
            Pending Queue
          </Link>
          <Link to="/admin/complaints" className="btn btn-outline">
            All Complaints
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="detail-grid">
        {/* Left Column: Full Inspection Details */}
        <div>
          <div className="card mb-24">
            <div className="card-header">
              <h2 className="card-title">Student Information</h2>
              <div className="flex-row">
                <PriorityBadge priority={complaint.priority} />
                <StatusBadge status={complaint.verification_status} isVerification />
                <StatusBadge status={complaint.complaint_status} />
              </div>
            </div>

            <div className="detail-kv-grid">
              <div>
                <div className="profile-item-label">Student Name</div>
                <div className="profile-item-value">
                  {complaint.student?.full_name || "—"}
                </div>
              </div>
              <div>
                <div className="profile-item-label">Roll Number</div>
                <div className="profile-item-value">
                  {complaint.student?.roll_number || "—"}
                </div>
              </div>
              <div>
                <div className="profile-item-label">Email</div>
                <div className="profile-item-value">
                  {complaint.student?.email || "—"}
                </div>
              </div>
              <div>
                <div className="profile-item-label">Student Department</div>
                <div className="profile-item-value">
                  {complaint.student?.department || "—"}
                </div>
              </div>
            </div>
          </div>

          <div className="card mb-24">
            <h2 className="card-title">Location &amp; Problem Evidence</h2>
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
                  {complaint.room_number || "N/A (Common / Outdoor)"}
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
              <div className="profile-item-label">Complaint Description</div>
              <div className="detail-description">{complaint.description}</div>
            </div>

            <div className="mt-24">
              <div className="profile-item-label">Photographic Evidence</div>
              {imageUrl ? (
                <div className="evidence-image-box">
                  <img
                    src={imageUrl}
                    alt={`Evidence for complaint #${complaint.id}`}
                  />
                </div>
              ) : (
                <div className="detail-description text-muted">
                  No photograph uploaded by student.
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <h2 className="card-title">Complaint History Timeline</h2>
            <HistoryTimeline history={complaint.history} />
          </div>
        </div>

        {/* Right Column: Manual Verification, Rejection, Assignment & Priority */}
        <div>
          {/* Priority Card */}
          <div className="card mb-24">
            <h2 className="card-title mb-16">Priority Level</h2>
            <form onSubmit={handlePriorityChange} className="flex-row">
              <select
                className="form-select"
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                style={{ flex: 1 }}
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="btn btn-outline btn-sm"
                disabled={busy}
              >
                Update
              </button>
            </form>
          </div>

          {/* Step 4: Manual Verification Decision */}
          {canVerifyOrReject ? (
            <div className="card mb-24">
              <h2 className="card-title">Manual Verification Decision</h2>
              <p className="table-sub-text mb-16">
                Inspect all details and photographic evidence before making a
                decision.
              </p>

              <form onSubmit={handleVerify} className="mb-24">
                <div className="form-group">
                  <label className="form-label" htmlFor="verify-remarks">
                    Verification Remarks (Optional)
                  </label>
                  <textarea
                    id="verify-remarks"
                    rows="2"
                    className="form-textarea"
                    placeholder="e.g. Verified with lab supervisor — genuine hardware failure."
                    value={verifyRemarks}
                    onChange={(e) => setVerifyRemarks(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-success btn-full"
                  disabled={busy}
                >
                  VERIFY COMPLAINT
                </button>
              </form>

              <form onSubmit={handleReject} className="action-box">
                <div className="form-group">
                  <label className="form-label" htmlFor="reject-reason">
                    Rejection Reason <span className="required-star">*</span>
                  </label>
                  <input
                    id="reject-reason"
                    type="text"
                    className="form-input"
                    placeholder="e.g. Duplicate complaint or invalid location"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="reject-remarks">
                    Additional Remarks (Optional)
                  </label>
                  <textarea
                    id="reject-remarks"
                    rows="2"
                    className="form-textarea"
                    placeholder="Optional note visible to the student"
                    value={rejectRemarks}
                    onChange={(e) => setRejectRemarks(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-danger btn-full"
                  disabled={busy}
                >
                  REJECT COMPLAINT
                </button>
              </form>
            </div>
          ) : (
            <div className="card mb-24">
              <h2 className="card-title mb-16">Verification Summary</h2>
              <div className="mb-16">
                <StatusBadge status={complaint.verification_status} isVerification />
              </div>
              {complaint.verification && (
                <>
                  <div className="mb-16">
                    <div className="profile-item-label">Reviewed By</div>
                    <div className="profile-item-value">
                      {complaint.verification.verifier_name || "Administrator"}
                    </div>
                  </div>
                  <div className="mb-16">
                    <div className="profile-item-label">Reviewed On</div>
                    <div className="profile-item-value">
                      {formatDateTime(complaint.verification.verified_at)}
                    </div>
                  </div>
                  {complaint.verification.rejection_reason && (
                    <div className="alert alert-error">
                      <strong>Rejection Reason:</strong>{" "}
                      {complaint.verification.rejection_reason}
                    </div>
                  )}
                  {complaint.verification.remarks && (
                    <div>
                      <div className="profile-item-label">Admin Remarks</div>
                      <div className="detail-description">
                        {complaint.verification.remarks}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Staff Assignment Panel */}
          <div className="card">
            <h2 className="card-title mb-16">Staff Assignment</h2>
            {complaint.verification_status === "rejected" ? (
              <div className="alert alert-error">
                Rejected complaints cannot be assigned to staff members.
              </div>
            ) : complaint.verification_status === "pending" ? (
              <div className="alert alert-warning">
                Verify this complaint first before assigning it to a staff
                member.
              </div>
            ) : canAssign ? (
              <form onSubmit={handleAssign}>
                {staffList.length === 0 ? (
                  <div className="alert alert-warning">
                    No active staff members found.{" "}
                    <Link to="/admin/staff">Create a staff account first</Link>.
                  </div>
                ) : (
                  <>
                    <div className="form-group">
                      <label className="form-label" htmlFor="assign-staff">
                        Select Staff Member{" "}
                        <span className="required-star">*</span>
                      </label>
                      <select
                        id="assign-staff"
                        className="form-select"
                        value={selectedStaffId}
                        onChange={(e) => setSelectedStaffId(e.target.value)}
                      >
                        <option value="">-- Choose Staff Member --</option>
                        {staffList.map((staff) => (
                          <option key={staff.id} value={staff.id}>
                            {staff.full_name} ({staff.department || "Staff"})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="assign-remarks">
                        Assignment Instructions (Optional)
                      </label>
                      <textarea
                        id="assign-remarks"
                        rows="2"
                        className="form-textarea"
                        placeholder="e.g. Inspect room 204 before afternoon session"
                        value={assignRemarks}
                        onChange={(e) => setAssignRemarks(e.target.value)}
                      />
                    </div>
                    <button
                      type="submit"
                      className="btn btn-primary btn-full"
                      disabled={busy}
                    >
                      {complaint.assigned_to
                        ? "Reassign Staff Member"
                        : "Assign to Staff"}
                    </button>
                  </>
                )}
              </form>
            ) : (
              <div>
                <div className="profile-item-label">Assigned Staff</div>
                <div className="profile-item-value">
                  {complaint.assigned_staff
                    ? `${complaint.assigned_staff.full_name} (${complaint.assigned_staff.department})`
                    : "—"}
                </div>
                {complaint.resolution_remarks && (
                  <div className="mt-16">
                    <div className="profile-item-label">Resolution Remarks</div>
                    <div className="detail-description">
                      {complaint.resolution_remarks}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
