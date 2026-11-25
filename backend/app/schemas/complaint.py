"""Pydantic schemas for complaints, dashboards, and analytics."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict

from app.schemas.history import HistoryEntryOut
from app.schemas.verification import VerificationOut


class ComplaintUserSummary(BaseModel):
    """Compact student or staff details embedded in complaint views."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: str
    roll_number: str | None = None
    department: str | None = None
    phone: str | None = None


class ComplaintOut(BaseModel):
    """Summary complaint representation used in lists and tables."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    category: str
    priority: Literal["low", "medium", "high", "urgent"]
    building_name: str
    department: str
    floor_number: str
    room_number: str | None = None
    exact_location: str
    landmark: str | None = None
    location_type: Literal["indoor", "outdoor", "common_area"]
    image_path: str | None = None
    submitted_by: int
    assigned_to: int | None = None
    verification_status: Literal["pending", "verified", "rejected"]
    complaint_status: Literal[
        "pending_verification",
        "verified",
        "assigned",
        "in_progress",
        "resolved",
        "rejected",
    ]
    rejection_reason: str | None = None
    resolution_remarks: str | None = None
    created_at: datetime
    updated_at: datetime
    student_name: str | None = None
    student_roll_number: str | None = None
    assigned_staff_name: str | None = None


class ComplaintDetail(ComplaintOut):
    """Full complaint detail including student profile, staff profile, verification, and timeline."""

    student: ComplaintUserSummary | None = None
    assigned_staff: ComplaintUserSummary | None = None
    verification: VerificationOut | None = None
    history: list[HistoryEntryOut] = []


class CategoryCount(BaseModel):
    """Key/count pair used in dashboard and analytics breakdown charts."""

    label: str
    count: int


class StudentDashboardOut(BaseModel):
    """Dashboard summary for an authenticated student."""

    total_complaints: int
    pending_verification: int
    verified: int
    rejected: int
    assigned: int
    in_progress: int
    resolved: int
    recent_complaints: list[ComplaintOut]


class AdminDashboardOut(BaseModel):
    """Dashboard summary for an administrator / HOD."""

    total_students: int
    total_staff: int
    total_complaints: int
    pending_verification: int
    verified: int
    rejected: int
    assigned: int
    in_progress: int
    resolved: int
    by_category: list[CategoryCount]
    by_priority: list[CategoryCount]
    by_building: list[CategoryCount]
    by_department: list[CategoryCount]
    pending_complaints: list[ComplaintOut]
    recent_complaints: list[ComplaintOut]


class StaffDashboardOut(BaseModel):
    """Dashboard summary for an authenticated staff member."""

    total_assigned: int
    new_assignments: int
    in_progress: int
    resolved: int
    recent_complaints: list[ComplaintOut]


class StudentWithCountOut(BaseModel):
    """Registered student profile alongside total submitted complaint count."""

    id: int
    full_name: str
    email: str
    roll_number: str | None = None
    department: str | None = None
    phone: str | None = None
    is_active: bool
    created_at: datetime
    complaint_count: int
