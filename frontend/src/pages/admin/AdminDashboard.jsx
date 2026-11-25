import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import BarChart from "../../components/charts/BarChart";
import ComplaintTable from "../../components/common/ComplaintTable";
import StatCard from "../../components/common/StatCard";
import { getAdminDashboard } from "../../services/adminService";
import { getCategoryLabel, getPriorityLabel } from "../../utils/constants";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await getAdminDashboard();
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err.message || "Failed to load admin dashboard.");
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
        <span>Loading administrator dashboard...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Administrator / HOD Dashboard</h1>
          <p>
            Examine incoming complaints, verify authenticity, assign staff
            members, and monitor campus resolution progress.
          </p>
        </div>
        <div className="flex-row">
          <Link to="/admin/pending-verification" className="btn btn-primary">
            Review Pending ({data?.pending_verification ?? 0})
          </Link>
          <Link to="/admin/staff" className="btn btn-outline">
            Manage Staff
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {data && (
        <>
          <div className="stats-grid">
            <StatCard label="Registered Students" value={data.total_students} />
            <StatCard label="Staff Members" value={data.total_staff} tone="teal" />
            <StatCard label="Total Complaints" value={data.total_complaints} />
            <StatCard
              label="Pending Verification"
              value={data.pending_verification}
              tone="warning"
            />
            <StatCard label="Verified" value={data.verified} tone="teal" />
            <StatCard label="Assigned" value={data.assigned} tone="purple" />
            <StatCard label="In Progress" value={data.in_progress} tone="info" />
            <StatCard label="Resolved" value={data.resolved} tone="success" />
            <StatCard label="Rejected" value={data.rejected} tone="danger" />
          </div>

          {/* Dedicated Pending Verification Section */}
          <div className="card mb-24">
            <div className="card-header">
              <div>
                <h2 className="card-title">Complaints Awaiting Verification</h2>
                <p className="table-sub-text">
                  Manually inspect evidence before verifying or rejecting.
                </p>
              </div>
              <Link
                to="/admin/pending-verification"
                className="btn btn-outline btn-sm"
              >
                Open Verification Queue
              </Link>
            </div>
            <ComplaintTable
              complaints={data.pending_complaints}
              detailBasePath="/admin/complaints"
              actionLabel="Inspect"
              showStudent
              showStaff={false}
              emptyMessage="All submitted complaints have been reviewed."
            />
          </div>

          {/* CSS Charts */}
          <div className="dashboard-two-col">
            <div className="card">
              <h2 className="card-title mb-16">Complaints by Category</h2>
              <BarChart
                data={data.by_category}
                labelFormatter={getCategoryLabel}
              />
            </div>

            <div className="card">
              <h2 className="card-title mb-16">Complaints by Priority</h2>
              <BarChart
                data={data.by_priority}
                labelFormatter={getPriorityLabel}
              />
            </div>
          </div>

          <div className="dashboard-two-col">
            <div className="card">
              <h2 className="card-title mb-16">Complaints by Building</h2>
              <BarChart data={data.by_building} />
            </div>

            <div className="card">
              <h2 className="card-title mb-16">Complaints by Department</h2>
              <BarChart data={data.by_department} />
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recently Submitted Complaints</h2>
              <Link to="/admin/complaints" className="btn btn-outline btn-sm">
                View All Complaints
              </Link>
            </div>
            <ComplaintTable
              complaints={data.recent_complaints}
              detailBasePath="/admin/complaints"
              showStudent
            />
          </div>
        </>
      )}
    </div>
  );
}
