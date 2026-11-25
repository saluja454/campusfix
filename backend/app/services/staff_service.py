"""Staff service: view assigned complaints, start work, and submit resolution."""

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.complaint import Complaint
from app.models.user import User
from app.schemas.complaint import ComplaintDetail, ComplaintOut, StaffDashboardOut
from app.schemas.resolution import ResolutionRequest, StatusUpdateRequest
from app.services.complaint_service import (
    apply_complaint_filters,
    complaint_detail_query,
    complaint_list_query,
    serialize_complaint_detail,
    serialize_complaint_out,
)
from app.services.history_service import record_history
from app.services.notification_service import create_notification


def get_staff_dashboard_data(db: Session, staff_id: int) -> StaffDashboardOut:
    """Compute assigned complaint metrics for the Staff Dashboard."""
    assigned = (
        complaint_list_query(db)
        .filter(Complaint.assigned_to == staff_id)
        .order_by(Complaint.updated_at.desc(), Complaint.id.desc())
        .all()
    )

    new_assignments = sum(1 for c in assigned if c.complaint_status == "assigned")
    in_progress = sum(1 for c in assigned if c.complaint_status == "in_progress")
    resolved = sum(1 for c in assigned if c.complaint_status == "resolved")

    return StaffDashboardOut(
        total_assigned=len(assigned),
        new_assignments=new_assignments,
        in_progress=in_progress,
        resolved=resolved,
        recent_complaints=[serialize_complaint_out(c) for c in assigned[:6]],
    )


def list_staff_complaints(
    db: Session,
    staff_id: int,
    *,
    search: str | None = None,
    category: str | None = None,
    priority: str | None = None,
    complaint_status: str | None = None,
) -> list[ComplaintOut]:
    """List complaints assigned exclusively to the authenticated staff member."""
    query = complaint_list_query(db).filter(Complaint.assigned_to == staff_id)
    query = apply_complaint_filters(
        query,
        search=search,
        category=category,
        priority=priority,
        complaint_status=complaint_status,
        include_student_search=False,
    )
    rows = query.order_by(Complaint.updated_at.desc(), Complaint.id.desc()).all()
    return [serialize_complaint_out(row) for row in rows]


def _get_owned_staff_complaint(
    db: Session, complaint_id: int, staff_id: int
) -> Complaint:
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint #{complaint_id} not found.",
        )
    if complaint.assigned_to != staff_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only access or modify complaints assigned to you.",
        )
    return complaint


def get_staff_complaint_detail(
    db: Session, complaint_id: int, staff_id: int
) -> ComplaintDetail:
    """Return full details for one complaint assigned to this staff member."""
    complaint = (
        complaint_detail_query(db).filter(Complaint.id == complaint_id).first()
    )
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint #{complaint_id} not found.",
        )
    if complaint.assigned_to != staff_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only access complaints assigned to you.",
        )
    return serialize_complaint_detail(complaint)


def update_staff_complaint_status(
    db: Session, complaint_id: int, staff: User, payload: StatusUpdateRequest
) -> ComplaintDetail:
    """Transition an assigned complaint from 'assigned' to 'in_progress'."""
    complaint = _get_owned_staff_complaint(db, complaint_id, staff.id)

    if complaint.verification_status != "verified":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Unverified complaints cannot be worked on.",
        )

    if complaint.complaint_status != "assigned":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"Cannot move complaint to In Progress from '{complaint.complaint_status}'."
            ),
        )

    previous_status = complaint.complaint_status
    complaint.complaint_status = payload.status

    remark = payload.remarks or f"Work started by {staff.full_name}."
    record_history(
        db,
        complaint_id=complaint.id,
        changed_by=staff.id,
        previous_status=previous_status,
        new_status="in_progress",
        actor_role="staff",
        remarks=remark,
    )
    create_notification(
        db,
        user_id=complaint.submitted_by,
        complaint_id=complaint.id,
        message=(
            f"Work is now In Progress on your complaint #{complaint.id} "
            f"('{complaint.title}') by {staff.full_name}."
        ),
    )

    db.commit()
    return get_staff_complaint_detail(db, complaint.id, staff.id)


def submit_staff_resolution(
    db: Session, complaint_id: int, staff: User, payload: ResolutionRequest
) -> ComplaintDetail:
    """Mark an 'in_progress' complaint as 'resolved' with mandatory remarks."""
    complaint = _get_owned_staff_complaint(db, complaint_id, staff.id)

    if complaint.complaint_status != "in_progress":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "Complaint must be In Progress before marking as Resolved "
                f"(current status: {complaint.complaint_status})."
            ),
        )

    previous_status = complaint.complaint_status
    complaint.complaint_status = "resolved"
    complaint.resolution_remarks = payload.resolution_remarks

    record_history(
        db,
        complaint_id=complaint.id,
        changed_by=staff.id,
        previous_status=previous_status,
        new_status="resolved",
        actor_role="staff",
        remarks=payload.resolution_remarks,
    )
    create_notification(
        db,
        user_id=complaint.submitted_by,
        complaint_id=complaint.id,
        message=(
            f"Your complaint #{complaint.id} ('{complaint.title}') has been "
            f"marked as Resolved by {staff.full_name}."
        ),
    )

    db.commit()
    return get_staff_complaint_detail(db, complaint.id, staff.id)
