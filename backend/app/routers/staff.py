"""Staff routes: view assigned complaints, update progress, and submit resolution."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.dependencies.auth import require_role
from app.dependencies.db import get_db
from app.models.user import User
from app.schemas.complaint import ComplaintDetail, ComplaintOut, StaffDashboardOut
from app.schemas.resolution import ResolutionRequest, StatusUpdateRequest
from app.services.staff_service import (
    get_staff_complaint_detail,
    get_staff_dashboard_data,
    list_staff_complaints,
    submit_staff_resolution,
    update_staff_complaint_status,
)

router = APIRouter(prefix="/api/staff", tags=["Staff"])

staff_only = require_role(["staff"])


@router.get(
    "/dashboard",
    response_model=StaffDashboardOut,
    summary="Get staff dashboard counts and recent assignments",
)
def staff_dashboard(
    staff: User = Depends(staff_only),
    db: Session = Depends(get_db),
):
    return get_staff_dashboard_data(db, staff.id)


@router.get(
    "/complaints",
    response_model=list[ComplaintOut],
    summary="List complaints assigned to the authenticated staff member",
)
def get_assigned_complaints(
    search: str | None = Query(default=None),
    category: str | None = Query(default=None),
    priority: str | None = Query(default=None),
    complaint_status: str | None = Query(default=None),
    staff: User = Depends(staff_only),
    db: Session = Depends(get_db),
):
    return list_staff_complaints(
        db,
        staff.id,
        search=search,
        category=category,
        priority=priority,
        complaint_status=complaint_status,
    )


@router.get(
    "/complaints/{complaint_id}",
    response_model=ComplaintDetail,
    summary="Inspect details of one assigned complaint",
)
def get_assigned_complaint_detail(
    complaint_id: int,
    staff: User = Depends(staff_only),
    db: Session = Depends(get_db),
):
    return get_staff_complaint_detail(db, complaint_id, staff.id)


@router.patch(
    "/complaints/{complaint_id}/status",
    response_model=ComplaintDetail,
    summary="Mark assigned complaint as In Progress",
)
def update_status(
    complaint_id: int,
    payload: StatusUpdateRequest,
    staff: User = Depends(staff_only),
    db: Session = Depends(get_db),
):
    return update_staff_complaint_status(db, complaint_id, staff, payload)


@router.post(
    "/complaints/{complaint_id}/resolution",
    response_model=ComplaintDetail,
    summary="Mark in-progress complaint as Resolved with remarks",
)
def resolve_complaint(
    complaint_id: int,
    payload: ResolutionRequest,
    staff: User = Depends(staff_only),
    db: Session = Depends(get_db),
):
    return submit_staff_resolution(db, complaint_id, staff, payload)
