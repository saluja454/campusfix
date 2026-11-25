import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getDashboardPathForRole, useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const errors = {};
    if (!email.trim()) {
      errors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Enter a valid email address.";
    }
    if (!password) {
      errors.password = "Password is required.";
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
      const user = await login({
        email: email.trim().toLowerCase(),
        password,
      });
      navigate(getDashboardPathForRole(user.role), { replace: true });
    } catch (err) {
      setServerError(err.message || "Unable to log in. Please try again.");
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
          <h1>Centralized Campus Complaint &amp; Verification Portal</h1>
          <p>
            Report campus infrastructure issues with exact location details and
            photo evidence. Every submission is manually reviewed by an
            Administrator or HOD before staff assignment.
          </p>

          <ul className="auth-workflow-list">
            <li>
              <span className="auth-step-dot">1</span>
              <span>Students submit complaints with location &amp; photo</span>
            </li>
            <li>
              <span className="auth-step-dot">2</span>
              <span>Admin / HOD verifies authenticity &amp; assigns staff</span>
            </li>
            <li>
              <span className="auth-step-dot">3</span>
              <span>Staff resolves issues with live timeline tracking</span>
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
            <h2>Sign In</h2>
            <p>Log in with your student, administrator, or staff account.</p>
          </div>

          {serverError && <div className="alert alert-error">{serverError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Email Address <span className="required-star">*</span>
              </label>
              <input
                id="login-email"
                type="email"
                className={`form-input ${fieldErrors.email ? "is-invalid" : ""}`}
                placeholder="you@campus.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
              {fieldErrors.email && (
                <span className="field-error">{fieldErrors.email}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Password <span className="required-star">*</span>
              </label>
              <div className="password-field-wrap">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  className={`form-input ${
                    fieldErrors.password ? "is-invalid" : ""
                  }`}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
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

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting}
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="auth-switch">
            New student? <Link to="/register">Create a student account</Link>
          </div>

          <div className="auth-role-note">
            Staff accounts are created by the Campus Administrator.
          </div>
        </div>
      </section>
    </div>
  );
}
