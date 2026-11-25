"""Database-backed in-app notification service."""

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.notification import Notification
from app.schemas.notification import NotificationOut, NotificationSummaryOut


def create_notification(
    db: Session,
    user_id: int,
    message: str,
    complaint_id: int | None = None,
) -> Notification:
    """Create a new unread notification for the target user."""
    item = Notification(
        user_id=user_id,
        complaint_id=complaint_id,
        message=message,
        is_read=False,
    )
    db.add(item)
    return item


def list_user_notifications(
    db: Session, user_id: int, unread_only: bool = False
) -> NotificationSummaryOut:
    """Fetch notifications and unread count for a user."""
    base_query = db.query(Notification).filter(Notification.user_id == user_id)
    unread_count = base_query.filter(Notification.is_read.is_(False)).count()

    query = base_query
    if unread_only:
        query = query.filter(Notification.is_read.is_(False))

    items = query.order_by(Notification.created_at.desc(), Notification.id.desc()).all()
    return NotificationSummaryOut(
        unread_count=unread_count,
        items=[NotificationOut.model_validate(item) for item in items],
    )


def mark_notification_read(
    db: Session, notification_id: int, user_id: int
) -> NotificationOut:
    """Mark one notification as read if owned by the current user."""
    item = db.query(Notification).filter(Notification.id == notification_id).first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found.",
        )
    if item.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot modify another user's notification.",
        )

    if not item.is_read:
        item.is_read = True
        db.commit()
        db.refresh(item)

    return NotificationOut.model_validate(item)


def mark_all_notifications_read(db: Session, user_id: int) -> dict[str, int]:
    """Mark all unread notifications for the current user as read."""
    updated = (
        db.query(Notification)
        .filter(Notification.user_id == user_id, Notification.is_read.is_(False))
        .update({"is_read": True}, synchronize_session=False)
    )
    db.commit()
    return {"marked_read": updated}
