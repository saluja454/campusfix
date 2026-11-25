import { useCallback, useEffect, useState } from "react";
import ComplaintTable from "../../components/common/ComplaintTable";
import SearchFilter from "../../components/common/SearchFilter";
import { getAssignedComplaints } from "../../services/staffService";

const INITIAL_FILTERS = {
  search: "",
  category: "",
  priority: "",
  complaint_status: "",
};

export default function AssignedComplaints() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAssigned = useCallback(async (activeFilters) => {
    setLoading(true);
    setError("");
    try {
      const res = await getAssignedComplaints(activeFilters);
      setComplaints(res);
    } catch (err) {
      setError(err.message || "Failed to load assigned complaints.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAssigned(filters);
    }, 200);
    return () => clearTimeout(timer);
  }, [filters, loadAssigned]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Assigned Complaints</h1>
          <p>
            Complaints verified by the Administrator and assigned directly to
            you.
          </p>
        </div>
      </div>

      <SearchFilter
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
        showVerificationFilter={false}
      />

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {loading ? (
          <div className="page-loader">
            <div className="spinner" />
            <span>Loading assigned tasks...</span>
          </div>
        ) : (
          <ComplaintTable
            complaints={complaints}
            detailBasePath="/staff/complaints"
            actionLabel="Manage Task"
            showStudent
            showStaff={false}
            emptyMessage="No assigned complaints match your filters."
          />
        )}
      </div>
    </div>
  );
}
