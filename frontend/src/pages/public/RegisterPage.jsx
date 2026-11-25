import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    roll_number: "",
    department: "",
    phone: "",
    password: "",
    confirm_password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function validate() {
    const errors = {};
    if (form.full_name.trim().length < 2) {
      errors.full_name = "Full name must be at least 2 characters.";
    }
    if (!form.email.trim()) {
      errors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = "Enter a valid email address.";
    }
    if (form.roll_number.trim().length < 2) {
      errors.roll_number = "Roll number / Student ID is required.";
    }
    if (form.department.trim().length < 2) {
      errors.department = "Department is required.";
    }
    if (form.password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }
    if (form.confirm_password !== form.password) {
      errors.confirm_password = "Passwords do not match.";
    }
    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      await register({
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        roll_number: form.roll_number.trim(),
        department: form.department.trim(),
        phone: form.phone.trim() || null,
        password: form.password,
      });
      navigate("/student/dashboard", { replace: true });
    } catch (err) {
      setServerError(
        err.message || "Registration failed. Please check your details."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <section className="auth-hero">
        <div className="auth-brand">
          <span className="auth-brand-badge">SC</span>
          <span>Smart Campus System</span>
        </div>

        <div className="auth-hero-body">
          <h1>Student Account Registration</h1>
          <p>
            Your name, email, and roll number are locked to your profile so
            every complaint carries verified student identity details.
          </p>

          <ul className="auth-workflow-list">
            <li>
              <span className="auth-step-dot">1</span>
              <span>Submit complaints in under a minute</span>
            </li>
            <li>
              <span className="auth-step-dot">2</span>
              <span>Attach photos up to 5 MB for faster verification</span>
            </li>
            <li>
              <span className="auth-step-dot">3</span>
              <span>Track admin remarks and staff resolution updates</span>
            </li>
          </ul>
        </div>

        <div className="auth-hero-footer">
          Smart Campus Complaint &amp; Management System
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2>Student Registration</h2>
            <p>Create your campus account to report and track issues.</p>
          </div>

          {serverError && <div className="alert alert-error">{serverError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">
                Full Name <span className="required-star">*</span>
              </label>
              <input
                id="reg-name"
                type="text"
                className={`form-input ${
                  fieldErrors.full_name ? "is-invalid" : ""
                }`}
                placeholder="e.g. Aarav Sharma"
                value={form.full_name}
                onChange={(e) => updateField("full_name", e.target.value)}
              />
              {fieldErrors.full_name && (
                <span className="field-error">{fieldErrors.full_name}</span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-roll">
                  Roll Number / ID <span className="required-star">*</span>
                </label>
                <input
                  id="reg-roll"
                  type="text"
                  className={`form-input ${
                    fieldErrors.roll_number ? "is-invalid" : ""
                  }`}
                  placeholder="e.g. CS2026-01"
                  value={form.roll_number}
                  onChange={(e) => updateField("roll_number", e.target.value)}
                />
                {fieldErrors.roll_number && (
                  <span className="field-error">{fieldErrors.roll_number}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-dept">
                  Department <span className="required-star">*</span>
                </label>
                <input
                  id="reg-dept"
                  type="text"
                  className={`form-input ${
                    fieldErrors.department ? "is-invalid" : ""
                  }`}
                  placeholder="e.g. Computer Science"
                  value={form.department}
                  onChange={(e) => updateField("department", e.target.value)}
                />
                {fieldErrors.department && (
                  <span className="field-error">{fieldErrors.department}</span>
                )}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-email">
                  Email Address <span className="required-star">*</span>
                </label>
                <input
                  id="reg-email"
                  type="email"
                  className={`form-input ${
                    fieldErrors.email ? "is-invalid" : ""
                  }`}
                  placeholder="student@campus.edu"
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  autoComplete="email"
                />
                {fieldErrors.email && (
                  <span className="field-error">{fieldErrors.email}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-phone">
                  Phone (Optional)
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  className="form-input"
                  placeholder="9876543210"
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-password">
                  Password <span className="required-star">*</span>
                </label>
                <div className="password-field-wrap">
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    className={`form-input ${
                      fieldErrors.password ? "is-invalid" : ""
                    }`}
                    placeholder="Min. 6 characters"
                    value={form.password}
                    onChange={(e) => updateField("password", e.target.value)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                {fieldErrors.password && (
                  <span className="field-error">{fieldErrors.password}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-confirm">
                  Confirm Password <span className="required-star">*</span>
                </label>
                <input
                  id="reg-confirm"
                  type={showPassword ? "text" : "password"}
                  className={`form-input ${
                    fieldErrors.confirm_password ? "is-invalid" : ""
                  }`}
                  placeholder="Repeat password"
                  value={form.confirm_password}
                  onChange={(e) =>
                    updateField("confirm_password", e.target.value)
                  }
                  autoComplete="new-password"
                />
                {fieldErrors.confirm_password && (
                  <span className="field-error">
                    {fieldErrors.confirm_password}
                  </span>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting}
            >
              {submitting ? "Creating Account..." : "Register Student Account"}
            </button>
          </form>

          <div className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
