import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import HistoryTimeline from "../../components/common/HistoryTimeline";
import StatusBadge from "../../components/common/StatusBadge";
import {
  getComplaintHistory,
  getMyComplaints,
} from "../../services/complaintService";
import { formatDateTime } from "../../utils/constants";

export default function ComplaintHistory() {
  const [complaints, setComplaints] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadList() {
      try {
        const res = await getMyComplaints();
        if (active) {
          setComplaints(res);
          if (res.length > 0) {
            setSelectedId(res[0].id);
          }
        }
      } catch (err) {
        if (active) setError(err.message || "Failed to load complaints.");
      } finally {
        if (active) setLoadingList(false);
      }
    }
    loadList();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    async function loadHistory() {
      setLoadingHistory(true);
      try {
        const res = await getComplaintHistory(selectedId);
        if (active) setHistory(res);
      } catch (err) {
        if (active) setError(err.message || "Failed to load history.");
      } finally {
        if (active) setLoadingHistory(false);
      }
    }
    loadHistory();
    return () => {
      active = false;
    };
  }, [selectedId]);

  const selectedComplaint = complaints.find((c) => c.id === selectedId);

  if (loadingList) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Loading complaint history...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Complaint History &amp; Tracking</h1>
          <p>
            Select any submitted complaint to inspect its complete chronological
            audit trail.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {complaints.length === 0 ? (
        <div className="card empty-state">
          You have not submitted any complaints yet.
        </div>
      ) : (
        <div className="detail-grid">
          <div className="card">
            <h2 className="card-title mb-16">Your Complaints</h2>
            <div className="notif-list">
              {complaints.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`notif-item ${
                    c.id === selectedId ? "is-unread" : ""
                  }`}
                  style={{ textAlign: "left", width: "100%" }}
                >
                  <div>
                    <div className="notif-message">
                      #{c.id} — {c.title}
                    </div>
                    <div className="notif-time">
                      {c.building_name} • {formatDateTime(c.created_at)}
                    </div>
                  </div>
                  <StatusBadge status={c.complaint_status} />
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            {selectedComplaint && (
              <div className="card-header">
                <div>
                  <h2 className="card-title">
                    Timeline for #{selectedComplaint.id}
                  </h2>
                  <div className="table-sub-text">{selectedComplaint.title}</div>
                </div>
                <Link
                  to={`/student/complaints/${selectedComplaint.id}`}
                  className="btn btn-outline btn-sm"
                >
                  Full Details
                </Link>
              </div>
            )}
            {loadingHistory ? (
              <div className="empty-state">Loading timeline...</div>
            ) : (
              <HistoryTimeline history={history} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
