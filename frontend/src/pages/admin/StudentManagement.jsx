import { useEffect, useState } from "react";
import { getRegisteredStudents } from "../../services/adminService";
import { formatDateTime } from "../../utils/constants";

export default function StudentManagement() {
  const [search, setSearch] = useState("");
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const res = await getRegisteredStudents(search);
        if (active) setStudents(res);
      } catch (err) {
        if (active) setError(err.message || "Failed to load students.");
      } finally {
        if (active) setLoading(false);
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Registered Students</h1>
          <p>View all registered student accounts and complaint counts.</p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="form-group" style={{ marginBottom: 0, maxWidth: "420px" }}>
          <label className="form-label" htmlFor="student-search">
            Search Students
          </label>
          <input
            id="student-search"
            type="text"
            className="form-input"
            placeholder="Search by name, roll number, email, or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {loading ? (
          <div className="page-loader">
            <div className="spinner" />
            <span>Loading students...</span>
          </div>
        ) : students.length === 0 ? (
          <div className="empty-state">No registered students found.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Roll Number</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Phone</th>
                  <th>Complaints Submitted</th>
                  <th>Registered</th>
                </tr>
              </thead>
              <tbody>
                {students.map((st) => (
                  <tr key={st.id}>
                    <td>#{st.id}</td>
                    <td className="table-title-cell">{st.full_name}</td>
                    <td>{st.roll_number || "—"}</td>
                    <td>{st.email}</td>
                    <td>{st.department || "—"}</td>
                    <td>{st.phone || "—"}</td>
                    <td>
                      <strong>{st.complaint_count}</strong>
                    </td>
                    <td className="table-sub-text">
                      {formatDateTime(st.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
