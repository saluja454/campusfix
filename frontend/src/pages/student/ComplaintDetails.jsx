import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import HistoryTimeline from "../../components/common/HistoryTimeline";
import PriorityBadge from "../../components/common/PriorityBadge";
import StatusBadge from "../../components/common/StatusBadge";
import { getComplaintById } from "../../services/complaintService";
import {
  formatDateTime,
  getCategoryLabel,
  getImageUrl,
  getLocationTypeLabel,
} from "../../utils/constants";

export default function ComplaintDetails() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await getComplaintById(id);
        if (active) setComplaint(res);
      } catch (err) {
        if (active) setError(err.message || "Unable to load complaint.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Loading complaint details...</span>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div>
        <div className="alert alert-error">{error || "Complaint not found."}</div>
        <Link to="/student/complaints" className="btn btn-outline">
          &larr; Back to My Complaints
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
            Complaint #{complaint.id}: {complaint.title}
          </h1>
          <p>Submitted on {formatDateTime(complaint.created_at)}</p>
        </div>
        <Link to="/student/complaints" className="btn btn-outline">
          &larr; Back to My Complaints
        </Link>
      </div>

      {/* Prominent Verification / Resolution Banners */}
      {complaint.verification_status === "pending" && (
        <div className="alert alert-warning">
          <strong>Pending Verification:</strong> Your complaint is awaiting
          manual review by the Administrator / HOD.
        </div>
      )}

      {complaint.verification_status === "rejected" && (
        <div className="alert alert-error">
          <strong>Complaint Rejected:</strong>{" "}
          {complaint.rejection_reason ||
            complaint.verification?.rejection_reason ||
            "No rejection reason provided."}
          {complaint.verification?.remarks && (
            <div className="mt-16">
              <strong>Admin Remarks:</strong> {complaint.verification.remarks}
            </div>
          )}
        </div>
      )}

      {complaint.verification_status === "verified" && (
        <div
          className={`alert ${
            complaint.complaint_status === "resolved"
              ? "alert-success"
              : "alert-info"
          }`}
        >
          <strong>
            Verified by {complaint.verification?.verifier_name || "Administrator"}
          </strong>{" "}
          on {formatDateTime(complaint.verification?.verified_at)}.
          {complaint.verification?.remarks && (
            <div>Remarks: {complaint.verification.remarks}</div>
          )}
          {complaint.resolution_remarks && (
            <div className="mt-16">
              <strong>Resolution Summary:</strong>{" "}
              {complaint.resolution_remarks}
            </div>
          )}
        </div>
      )}

      <div className="detail-grid">
        <div>
          <div className="card mb-24">
            <div className="card-header">
              <h2 className="card-title">Problem Overview</h2>
              <div className="flex-row">
                <PriorityBadge priority={complaint.priority} />
                <StatusBadge status={complaint.verification_status} isVerification />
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
              <div className="profile-item-label">Problem Description</div>
              <div className="detail-description">{complaint.description}</div>
            </div>

            {imageUrl && (
              <div className="mt-24">
                <div className="profile-item-label">Uploaded Evidence</div>
                <div className="evidence-image-box">
                  <img
                    src={imageUrl}
                    alt={`Complaint #${complaint.id} evidence`}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="card mb-24">
            <h2 className="card-title mb-16">Assignment &amp; Status</h2>
            <div className="mb-16">
              <div className="profile-item-label">Assigned Staff Member</div>
              <div className="profile-item-value">
                {complaint.assigned_staff
                  ? `${complaint.assigned_staff.full_name} (${
                      complaint.assigned_staff.department || "Staff"
                    })`
                  : complaint.verification_status === "rejected"
                  ? "Not eligible (Rejected)"
                  : "Not assigned yet"}
              </div>
            </div>
            <div>
              <div className="profile-item-label">Last Updated</div>
              <div className="profile-item-value">
                {formatDateTime(complaint.updated_at)}
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="card-title">Complaint History Timeline</h2>
            <HistoryTimeline history={complaint.history} />
          </div>
        </div>
      </div>
    </div>
  );
}
