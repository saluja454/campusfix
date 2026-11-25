import { useCallback, useEffect, useState } from "react";
import ComplaintTable from "../../components/common/ComplaintTable";
import SearchFilter from "../../components/common/SearchFilter";
import { getAllComplaints } from "../../services/adminService";

const INITIAL_FILTERS = {
  search: "",
  building: "",
  department: "",
  category: "",
  priority: "",
  verification_status: "",
  complaint_status: "",
  date_from: "",
  date_to: "",
};

export default function AllComplaints() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAll = useCallback(async (activeFilters) => {
    setLoading(true);
    setError("");
    try {
      const res = await getAllComplaints(activeFilters);
      setComplaints(res);
    } catch (err) {
      setError(err.message || "Failed to load complaints.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAll(filters);
    }, 200);
    return () => clearTimeout(timer);
  }, [filters, loadAll]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>All Campus Complaints</h1>
          <p>
            Search by ID, student name, room number, or title and filter by
            building, department, category, priority, verification, or date.
          </p>
        </div>
      </div>

      <SearchFilter
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
        showStudentFilters
        showLocationFilters
        showDateFilters
      />

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {loading ? (
          <div className="page-loader">
            <div className="spinner" />
            <span>Loading complaints...</span>
          </div>
        ) : (
          <ComplaintTable
            complaints={complaints}
            detailBasePath="/admin/complaints"
            actionLabel="Manage"
            showStudent
          />
        )}
      </div>
    </div>
  );
}
