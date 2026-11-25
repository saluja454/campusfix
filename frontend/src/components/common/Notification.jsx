export default function Notification({ type = "info", message, onClose }) {
  if (!message) return null;

  return (
    <div className={`alert alert-${type} flex-row`} style={{ justifyContent: "space-between" }}>
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Dismiss message"
        >
          &times;
        </button>
      )}
    </div>
  );
}
