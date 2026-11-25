"""Administrator / HOD routes for verification, staff assignment, analytics, and user management."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.dependencies.auth import require_role
from app.dependencies.db import get_db
from app.models.user import User
from app.schemas.assignment import AssignRequest, PriorityUpdateRequest
from app.schemas.auth import StaffCreateRequest, StaffUpdateRequest, UserOut
from app.schemas.complaint import (
    AdminDashboardOut,
    ComplaintDetail,
    ComplaintOut,
    StudentWithCountOut,
)
from app.schemas.verification import RejectRequest, VerifyRequest
from app.services.admin_service import (
    assign_complaint_to_staff,
    create_staff_account,
    get_admin_analytics_data,
    get_admin_complaint_detail,
    get_admin_dashboard_data,
    list_admin_complaints,
    list_pending_verification,
    list_registered_students,
    list_staff_members,
    reject_complaint,
    update_complaint_priority,
    update_staff_account,
    verify_complaint,
)

router = APIRouter(prefix="/api/admin", tags=["Administrator / HOD"])

admin_only = require_role(["admin"])


@router.get(
    "/dashboard",
    response_model=AdminDashboardOut,
    summary="Get administrator dashboard statistics and queues",
)
def admin_dashboard(
    _admin: User = Depends(admin_only),
    db: Session = Depends(get_db),
):
    return get_admin_dashboard_data(db)


@router.get(
    "/analytics",
    summary="Get extended campus complaint analytics",
)
def admin_analytics(
    _admin: User = Depends(admin_only),
    db: Session = Depends(get_db),
):
    return get_admin_analytics_data(db)


@router.get(
    "/complaints",
    response_model=list[ComplaintOut],
    summary="Search and filter all campus complaints",
)
def get_all_complaints(
    search: str | None = Query(default=None),
    building: str | None = Query(default=None),
    department: str | None = Query(default=None),
    category: str | None = Query(default=None),
    priority: str | None = Query(default=None),
    verification_status: str | None = Query(default=None),
    complaint_status: str | None = Query(default=None),
    date_from: str | None = Query(default=None),
    date_to: str | None = Query(default=None),
    _admin: User = Depends(admin_only),
    db: Session = Depends(get_db),
):
    return list_admin_complaints(
        db,
        search=search,
        building=building,
        department=department,
        category=category,
        priority=priority,
        verification_status=verification_status,
        complaint_status=complaint_status,
        date_from=date_from,
        date_to=date_to,
    )


@router.get(
    "/pending-verification",
    response_model=list[ComplaintOut],
    summary="List complaints awaiting manual verification",
)
def get_pending_complaints(
    _admin: User = Depends(admin_only),
    db: Session = Depends(get_db),
):
    return list_pending_verification(db)


@router.get(
    "/complaints/{complaint_id}",
    response_model=ComplaintDetail,
    summary="Inspect complete details of any complaint",
)
def get_complaint_detail(
    complaint_id: int,
    _admin: User = Depends(admin_only),
    db: Session = Depends(get_db),
):
    return get_admin_complaint_detail(db, complaint_id)


@router.patch(
    "/complaints/{complaint_id}/verify",
    response_model=ComplaintDetail,
    summary="Verify a genuine complaint",
)
def verify(
    complaint_id: int,
    payload: VerifyRequest,
    admin: User = Depends(admin_only),
    db: Session = Depends(get_db),
):
    return verify_complaint(db, complaint_id, admin, payload)


@router.patch(
    "/complaints/{complaint_id}/reject",
    response_model=ComplaintDetail,
    summary="Reject an invalid, false, or duplicate complaint",
)
def reject(
    complaint_id: int,
    payload: RejectRequest,
    admin: User = Depends(admin_only),
    db: Session = Depends(get_db),
):
    return reject_complaint(db, complaint_id, admin, payload)


@router.patch(
    "/complaints/{complaint_id}/assign",
    response_model=ComplaintDetail,
    summary="Assign a verified complaint to a staff member",
)
def assign(
    complaint_id: int,
    payload: AssignRequest,
    admin: User = Depends(admin_only),
    db: Session = Depends(get_db),
):
    return assign_complaint_to_staff(db, complaint_id, admin, payload)


@router.patch(
    "/complaints/{complaint_id}/priority",
    response_model=ComplaintDetail,
    summary="Change a complaint's priority",
)
def change_priority(
    complaint_id: int,
    payload: PriorityUpdateRequest,
    admin: User = Depends(admin_only),
    db: Session = Depends(get_db),
):
    return update_complaint_priority(db, complaint_id, admin, payload)


@router.get(
    "/users",
    response_model=list[StudentWithCountOut],
    summary="View all registered students",
)
def get_students(
    search: str | None = Query(default=None),
    _admin: User = Depends(admin_only),
    db: Session = Depends(get_db),
):
    return list_registered_students(db, search=search)


@router.get(
    "/staff",
    response_model=list[UserOut],
    summary="View all staff members",
)
def get_staff(
    _admin: User = Depends(admin_only),
    db: Session = Depends(get_db),
):
    return list_staff_members(db)


@router.post(
    "/staff",
    response_model=UserOut,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new staff member account",
)
def create_staff(
    payload: StaffCreateRequest,
    _admin: User = Depends(admin_only),
    db: Session = Depends(get_db),
):
    return create_staff_account(db, payload)


@router.patch(
    "/staff/{staff_id}",
    response_model=UserOut,
    summary="Update a staff member's profile or active status",
)
def update_staff(
    staff_id: int,
    payload: StaffUpdateRequest,
    _admin: User = Depends(admin_only),
    db: Session = Depends(get_db),
):
    return update_staff_account(db, staff_id, payload)
