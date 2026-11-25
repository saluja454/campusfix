"""Pydantic schema package."""

from app.schemas.assignment import AssignRequest, PriorityUpdateRequest
from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    StaffCreateRequest,
    StaffUpdateRequest,
    TokenResponse,
    UserOut,
)
from app.schemas.complaint import (
    AdminDashboardOut,
    CategoryCount,
    ComplaintDetail,
    ComplaintOut,
    ComplaintUserSummary,
    StaffDashboardOut,
    StudentDashboardOut,
    StudentWithCountOut,
)
from app.schemas.history import HistoryEntryOut
from app.schemas.notification import NotificationOut, NotificationSummaryOut
from app.schemas.resolution import ResolutionRequest, StatusUpdateRequest
from app.schemas.verification import RejectRequest, VerificationOut, VerifyRequest

__all__ = [
    "RegisterRequest",
    "LoginRequest",
    "StaffCreateRequest",
    "StaffUpdateRequest",
    "TokenResponse",
    "UserOut",
    "ComplaintUserSummary",
    "ComplaintOut",
    "ComplaintDetail",
    "CategoryCount",
    "StudentDashboardOut",
    "AdminDashboardOut",
    "StaffDashboardOut",
    "StudentWithCountOut",
    "VerifyRequest",
    "RejectRequest",
    "VerificationOut",
    "AssignRequest",
    "PriorityUpdateRequest",
    "StatusUpdateRequest",
    "ResolutionRequest",
    "HistoryEntryOut",
    "NotificationOut",
    "NotificationSummaryOut",
]
