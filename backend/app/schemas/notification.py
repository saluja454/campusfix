"""Pydantic schemas for in-app notifications."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class NotificationOut(BaseModel):
    """Serialized notification item."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    complaint_id: int | None = None
    message: str
    is_read: bool
    created_at: datetime


class NotificationSummaryOut(BaseModel):
    """Notifications payload including total unread count."""

    unread_count: int
    items: list[NotificationOut]
