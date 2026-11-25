import { NavLink } from "react-router-dom";

export default function Sidebar({ roleLabel, links, isOpen, onClose }) {
  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? "is-open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? "is-open" : ""}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <span className="sidebar-logo-icon">SC</span>
            <span>Smart Campus</span>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            &times;
          </button>
        </div>

        <div className="sidebar-role-tag">{roleLabel}</div>

        <nav className="sidebar-nav">
          {links.map((item) =>
            item.disabled ? (
              <span
                key={item.label}
                className="sidebar-link sidebar-link-disabled"
                title="Available in upcoming phase"
              >
                <span>{item.label}</span>
                <span className="sidebar-soon-tag">Next</span>
              </span>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <span>{item.label}</span>
              </NavLink>
            )
          )}
        </nav>
      </aside>
    </>
  );
}
