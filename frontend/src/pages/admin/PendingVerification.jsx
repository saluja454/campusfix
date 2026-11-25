import { useEffect, useState } from "react";
import ComplaintTable from "../../components/common/ComplaintTable";
import { getPendingVerification } from "../../services/adminService";

export default function PendingVerification() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await getPendingVerification();
        if (active) setComplaints(res);
      } catch (err) {
        if (active)
          setError(err.message || "Failed to load pending complaints.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Pending Verification Queue</h1>
          <p>
            Examine student details, location, description, and uploaded photos
            to verify or reject each complaint manually.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {loading ? (
          <div className="page-loader">
            <div className="spinner" />
            <span>Loading pending complaints...</span>
          </div>
        ) : (
          <ComplaintTable
            complaints={complaints}
            detailBasePath="/admin/complaints"
            actionLabel="Examine & Verify"
            showStudent
            showStaff={false}
            emptyMessage="No complaints are currently awaiting verification."
          />
        )}
      </div>
    </div>
  );
}
