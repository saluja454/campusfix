import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../services/notificationService";
import { formatDateTime } from "../../utils/constants";

export default function Notifications() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getNotifications(unreadOnly);
      setItems(res.items || []);
      setUnreadCount(res.unread_count || 0);
    } catch (err) {
      setError(err.message || "Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  }, [unreadOnly]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  async function handleMarkRead(id) {
    try {
      await markNotificationRead(id);
      await loadNotifications();
    } catch (err) {
      setError(err.message || "Unable to update notification.");
    }
  }

  async function handleMarkAllRead() {
    try {
      await markAllNotificationsRead();
      await loadNotifications();
    } catch (err) {
      setError(err.message || "Unable to mark notifications as read.");
    }
  }

  const detailBase =
    user?.role === "staff"
      ? "/staff/complaints"
      : user?.role === "admin"
      ? "/admin/complaints"
      : "/student/complaints";

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Notifications</h1>
          <p>
            You have <strong>{unreadCount}</strong> unread update
            {unreadCount === 1 ? "" : "s"}.
          </p>
        </div>

        <div className="flex-row">
          <button
            type="button"
            className={`btn btn-sm ${
              !unreadOnly ? "btn-primary" : "btn-outline"
            }`}
            onClick={() => setUnreadOnly(false)}
          >
            All
          </button>
          <button
            type="button"
            className={`btn btn-sm ${
              unreadOnly ? "btn-primary" : "btn-outline"
            }`}
            onClick={() => setUnreadOnly(true)}
          >
            Unread Only
          </button>
          {unreadCount > 0 && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleMarkAllRead}
            >
              Mark All as Read
            </button>
          )}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {loading ? (
          <div className="page-loader">
            <div className="spinner" />
            <span>Loading notifications...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            {unreadOnly
              ? "No unread notifications."
              : "No notifications yet."}
          </div>
        ) : (
          <div className="notif-list">
            {items.map((n) => (
              <div
                key={n.id}
                className={`notif-item ${!n.is_read ? "is-unread" : ""}`}
              >
                <div>
                  <div className="notif-message">{n.message}</div>
                  <div className="notif-time">
                    {formatDateTime(n.created_at)}
                    {!n.is_read ? " • Unread" : " • Read"}
                  </div>
                </div>
                <div className="flex-row">
                  {n.complaint_id && (
                    <Link
                      to={`${detailBase}/${n.complaint_id}`}
                      className="btn btn-outline btn-sm"
                    >
                      View Complaint
                    </Link>
                  )}
                  {!n.is_read && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleMarkRead(n.id)}
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
