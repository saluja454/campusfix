import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ComplaintTable from "../../components/common/ComplaintTable";
import StatCard from "../../components/common/StatCard";
import { useAuth } from "../../context/AuthContext";
import { getStudentDashboard } from "../../services/complaintService";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await getStudentDashboard();
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err.message || "Failed to load dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome, {user?.full_name}</h1>
          <p>
            Track verification status, staff assignments, and resolution updates
            for your submitted complaints.
          </p>
        </div>
        <Link to="/student/submit-complaint" className="btn btn-primary">
          + Submit New Complaint
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {data && (
        <>
          <div className="stats-grid">
            <StatCard label="Total Submitted" value={data.total_complaints} />
            <StatCard
              label="Pending Verification"
              value={data.pending_verification}
              tone="warning"
            />
            <StatCard label="Verified" value={data.verified} tone="teal" />
            <StatCard label="Assigned" value={data.assigned} tone="purple" />
            <StatCard
              label="In Progress"
              value={data.in_progress}
              tone="info"
            />
            <StatCard label="Resolved" value={data.resolved} tone="success" />
            <StatCard label="Rejected" value={data.rejected} tone="danger" />
          </div>

          <div className="card mb-24">
            <div className="card-header">
              <h2 className="card-title">Recent Complaints</h2>
              <Link to="/student/complaints" className="btn btn-outline btn-sm">
                View All My Complaints
              </Link>
            </div>
            <ComplaintTable
              complaints={data.recent_complaints}
              detailBasePath="/student/complaints"
              emptyMessage="You have not submitted any complaints yet. Click '+ Submit New Complaint' to report an issue."
            />
          </div>
        </>
      )}

      <div className="card">
        <h2 className="card-title">Student Identity Profile</h2>
        <div className="profile-summary-grid">
          <div>
            <div className="profile-item-label">Full Name</div>
            <div className="profile-item-value">{user?.full_name}</div>
          </div>
          <div>
            <div className="profile-item-label">Roll Number</div>
            <div className="profile-item-value">{user?.roll_number || "—"}</div>
          </div>
          <div>
            <div className="profile-item-label">Email</div>
            <div className="profile-item-value">{user?.email}</div>
          </div>
          <div>
            <div className="profile-item-label">Department</div>
            <div className="profile-item-value">{user?.department || "—"}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
