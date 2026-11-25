import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getNotifications } from "../../services/notificationService";

const ROLE_LABELS = {
  student: "Student",
  admin: "Admin / HOD",
  staff: "Staff",
};

export default function Navbar({ title, onToggleSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user || (user.role !== "student" && user.role !== "staff")) {
      return;
    }

    let cancelled = false;
    async function loadUnread() {
      try {
        const res = await getNotifications(true);
        if (!cancelled) {
          setUnreadCount(res.unread_count || 0);
        }
      } catch {
        // Ignore transient polling failures
      }
    }

    loadUnread();
    const timer = setInterval(loadUnread, 30000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [user, location.pathname]);

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  const notificationsPath =
    user?.role === "staff" ? "/staff/notifications" : "/student/notifications";

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="navbar-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
        >
          &#9776;
        </button>
        <span className="navbar-title">{title}</span>
      </div>

      {user && (
        <div className="navbar-right">
          {(user.role === "student" || user.role === "staff") && (
            <Link to={notificationsPath} className="nav-notif-link">
              <span>Alerts</span>
              {unreadCount > 0 && (
                <span className="nav-notif-count">{unreadCount}</span>
              )}
            </Link>
          )}
          <div className="navbar-user-info">
            <span className="navbar-user-name">{user.full_name}</span>
            <span className="navbar-user-meta">
              {user.roll_number
                ? `${user.roll_number} • ${user.department || ""}`
                : user.department || user.email}
            </span>
          </div>
          <span className={`role-pill role-pill-${user.role}`}>
            {ROLE_LABELS[user.role] || user.role}
          </span>
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      )}
    </header>
  );
}
