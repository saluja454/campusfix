import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ComplaintTable from "../../components/common/ComplaintTable";
import StatCard from "../../components/common/StatCard";
import { useAuth } from "../../context/AuthContext";
import { getStaffDashboard } from "../../services/staffService";

export default function StaffDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await getStaffDashboard();
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err.message || "Failed to load staff dashboard.");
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
        <span>Loading staff dashboard...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Staff Dashboard</h1>
          <p>
            Welcome, {user?.full_name} ({user?.department || "Maintenance Staff"}
            ). Review verified complaints assigned to you.
          </p>
        </div>
        <Link to="/staff/complaints" className="btn btn-primary">
          View Assigned Complaints
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {data && (
        <>
          <div className="stats-grid">
            <StatCard label="Total Assigned" value={data.total_assigned} />
            <StatCard
              label="New Assignments"
              value={data.new_assignments}
              tone="purple"
            />
            <StatCard
              label="In Progress"
              value={data.in_progress}
              tone="info"
            />
            <StatCard label="Resolved" value={data.resolved} tone="success" />
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recently Assigned Complaints</h2>
              <Link to="/staff/complaints" className="btn btn-outline btn-sm">
                View All Assigned
              </Link>
            </div>
            <ComplaintTable
              complaints={data.recent_complaints}
              detailBasePath="/staff/complaints"
              actionLabel="Open Task"
              showStudent
              showStaff={false}
              emptyMessage="No complaints have been assigned to you yet."
            />
          </div>
        </>
      )}
    </div>
  );
}
