import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ComplaintTable from "../../components/common/ComplaintTable";
import SearchFilter from "../../components/common/SearchFilter";
import { getMyComplaints } from "../../services/complaintService";

const INITIAL_FILTERS = {
  search: "",
  category: "",
  priority: "",
  verification_status: "",
  complaint_status: "",
};

export default function MyComplaints() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadComplaints = useCallback(async (activeFilters) => {
    setLoading(true);
    setError("");
    try {
      const res = await getMyComplaints(activeFilters);
      setComplaints(res);
    } catch (err) {
      setError(err.message || "Unable to fetch complaints.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadComplaints(filters);
    }, 200);
    return () => clearTimeout(timer);
  }, [filters, loadComplaints]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Complaints</h1>
          <p>Filter and inspect all complaints you have submitted.</p>
        </div>
        <Link to="/student/submit-complaint" className="btn btn-primary">
          + Submit Complaint
        </Link>
      </div>

      <SearchFilter
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {loading ? (
          <div className="page-loader">
            <div className="spinner" />
            <span>Loading your complaints...</span>
          </div>
        ) : (
          <ComplaintTable
            complaints={complaints}
            detailBasePath="/student/complaints"
            emptyMessage="No complaints match your current filter criteria."
          />
        )}
      </div>
    </div>
  );
}
