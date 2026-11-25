import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  PRIORITIES,
  VERIFICATION_STATUSES,
} from "../../utils/constants";

export default function SearchFilter({
  filters,
  onChange,
  onReset,
  showStudentFilters = false,
  showLocationFilters = false,
  showVerificationFilter = true,
  showDateFilters = false,
  searchPlaceholder = "Search by ID, title, room...",
}) {
  function handleField(key, value) {
    onChange({ ...filters, [key]: value });
  }

  return (
    <div className="filter-bar">
      <div className="filter-grid">
        <div className="form-group">
          <label className="form-label">Search</label>
          <input
            type="text"
            className="form-input"
            placeholder={
              showStudentFilters
                ? "ID, title, room, student name/roll..."
                : searchPlaceholder
            }
            value={filters.search || ""}
            onChange={(e) => handleField("search", e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Category</label>
          <select
            className="form-select"
            value={filters.category || ""}
            onChange={(e) => handleField("category", e.target.value)}
          >
            <option value="">All Categories</option>
            {COMPLAINT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Priority</label>
          <select
            className="form-select"
            value={filters.priority || ""}
            onChange={(e) => handleField("priority", e.target.value)}
          >
            <option value="">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {showVerificationFilter && (
          <div className="form-group">
            <label className="form-label">Verification</label>
            <select
              className="form-select"
              value={filters.verification_status || ""}
              onChange={(e) =>
                handleField("verification_status", e.target.value)
              }
            >
              <option value="">All Decisions</option>
              {VERIFICATION_STATUSES.map((v) => (
                <option key={v.value} value={v.value}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Status</label>
          <select
            className="form-select"
            value={filters.complaint_status || ""}
            onChange={(e) => handleField("complaint_status", e.target.value)}
          >
            <option value="">All Statuses</option>
            {COMPLAINT_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {showLocationFilters && (
          <>
            <div className="form-group">
              <label className="form-label">Building</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Block A"
                value={filters.building || ""}
                onChange={(e) => handleField("building", e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Department</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Computer Science"
                value={filters.department || ""}
                onChange={(e) => handleField("department", e.target.value)}
              />
            </div>
          </>
        )}

        {showDateFilters && (
          <>
            <div className="form-group">
              <label className="form-label">From Date</label>
              <input
                type="date"
                className="form-input"
                value={filters.date_from || ""}
                onChange={(e) => handleField("date_from", e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">To Date</label>
              <input
                type="date"
                className="form-input"
                value={filters.date_to || ""}
                onChange={(e) => handleField("date_to", e.target.value)}
              />
            </div>
          </>
        )}

        <div className="form-group">
          <button
            type="button"
            className="btn btn-outline btn-full"
            onClick={onReset}
          >
            Reset Filters
          </button>
        </div>
      </div>
    </div>
  );
}
