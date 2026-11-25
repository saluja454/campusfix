"""In-app notifications API routes."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.dependencies.auth import get_current_user
from app.dependencies.db import get_db
from app.models.user import User
from app.schemas.notification import NotificationOut, NotificationSummaryOut
from app.services.notification_service import (
    list_user_notifications,
    mark_all_notifications_read,
    mark_notification_read,
)

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])


@router.get(
    "",
    response_model=NotificationSummaryOut,
    summary="List notifications and unread count for the current user",
)
def get_notifications(
    unread_only: bool = Query(default=False),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_user_notifications(db, current_user.id, unread_only=unread_only)


@router.patch(
    "/read-all",
    summary="Mark all unread notifications for the current user as read",
)
def read_all(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return mark_all_notifications_read(db, current_user.id)


@router.patch(
    "/{notification_id}/read",
    response_model=NotificationOut,
    summary="Mark one notification as read",
)
def read_one(
    notification_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return mark_notification_read(db, notification_id, current_user.id)
