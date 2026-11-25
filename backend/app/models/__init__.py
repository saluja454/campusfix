"""Export all ORM models so SQLAlchemy registers every table on import."""

from app.models.complaint import Complaint
from app.models.history import ComplaintHistory
from app.models.notification import Notification
from app.models.user import User
from app.models.verification import ComplaintVerification

__all__ = [
    "User",
    "Complaint",
    "ComplaintVerification",
    "ComplaintHistory",
    "Notification",
]
