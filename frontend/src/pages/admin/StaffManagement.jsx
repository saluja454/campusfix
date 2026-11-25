import { useCallback, useEffect, useState } from "react";
import {
  createStaffMember,
  getStaffMembers,
  updateStaffMember,
} from "../../services/adminService";
import { formatDateTime } from "../../utils/constants";

export default function StaffManagement() {
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    department: "",
    phone: "",
    password: "",
  });

  const loadStaff = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getStaffMembers();
      setStaffList(res);
    } catch (err) {
      setError(err.message || "Failed to load staff members.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  async function handleCreate(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (
      form.full_name.trim().length < 2 ||
      !form.email.trim() ||
      form.department.trim().length < 2 ||
      form.password.length < 6
    ) {
      setError(
        "Please provide name, valid email, trade/department, and a password of at least 6 characters."
      );
      return;
    }

    setSubmitting(true);
    try {
      await createStaffMember({
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        department: form.department.trim(),
        phone: form.phone.trim() || null,
        password: form.password,
      });
      setForm({
        full_name: "",
        email: "",
        department: "",
        phone: "",
        password: "",
      });
      setSuccess("Staff account created successfully.");
      await loadStaff();
    } catch (err) {
      setError(err.message || "Failed to create staff member.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleActive(staff) {
    setError("");
    setSuccess("");
    try {
      await updateStaffMember(staff.id, { is_active: !staff.is_active });
      setSuccess(
        `${staff.full_name} marked as ${
          !staff.is_active ? "Active" : "Inactive"
        }.`
      );
      await loadStaff();
    } catch (err) {
      setError(err.message || "Failed to update staff status.");
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Staff Management</h1>
          <p>
            Create and manage maintenance staff accounts (electricians, lab
            technicians, network engineers, housekeeping).
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="detail-grid">
        <div className="card">
          <h2 className="card-title mb-16">Registered Staff Members</h2>
          {loading ? (
            <div className="empty-state">Loading staff...</div>
          ) : staffList.length === 0 ? (
            <div className="empty-state">
              No staff accounts created yet. Use the form to add your first
              staff member.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name &amp; Email</th>
                    <th>Department / Trade</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {staffList.map((s) => (
                    <tr key={s.id}>
                      <td>#{s.id}</td>
                      <td>
                        <div className="table-title-cell">{s.full_name}</div>
                        <div className="table-sub-text">{s.email}</div>
                      </td>
                      <td>{s.department || "—"}</td>
                      <td>{s.phone || "—"}</td>
                      <td>
                        <span
                          className={`status-badge ${
                            s.is_active ? "status-resolved" : "status-rejected"
                          }`}
                        >
                          {s.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="table-sub-text">
                        {formatDateTime(s.created_at)}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleToggleActive(s)}
                        >
                          {s.is_active ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="card-title mb-16">Create New Staff Account</h2>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label" htmlFor="staff-name">
                Full Name <span className="required-star">*</span>
              </label>
              <input
                id="staff-name"
                type="text"
                className="form-input"
                placeholder="e.g. Rajesh Kumar"
                value={form.full_name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, full_name: e.target.value }))
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="staff-email">
                Email Address <span className="required-star">*</span>
              </label>
              <input
                id="staff-email"
                type="email"
                className="form-input"
                placeholder="staff@campus.edu"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="staff-dept">
                Department / Specialization{" "}
                <span className="required-star">*</span>
              </label>
              <input
                id="staff-dept"
                type="text"
                className="form-input"
                placeholder="e.g. Electrical / Lab Technician"
                value={form.department}
                onChange={(e) =>
                  setForm((p) => ({ ...p, department: e.target.value }))
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="staff-phone">
                Phone (Optional)
              </label>
              <input
                id="staff-phone"
                type="tel"
                className="form-input"
                placeholder="9876543210"
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: e.target.value }))
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="staff-password">
                Initial Password <span className="required-star">*</span>
              </label>
              <input
                id="staff-password"
                type="password"
                className="form-input"
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={(e) =>
                  setForm((p) => ({ ...p, password: e.target.value }))
                }
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting}
            >
              {submitting ? "Creating..." : "Create Staff Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
