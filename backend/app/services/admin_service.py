"""Administrator/HOD service: manual verification, rejection, staff assignment, analytics, and user management."""

from collections import Counter

from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.complaint import Complaint
from app.models.user import User
from app.models.verification import ComplaintVerification
from app.schemas.assignment import AssignRequest, PriorityUpdateRequest
from app.schemas.auth import StaffCreateRequest, StaffUpdateRequest, UserOut
from app.schemas.complaint import (
    AdminDashboardOut,
    CategoryCount,
    ComplaintDetail,
    ComplaintOut,
    StudentWithCountOut,
)
from app.schemas.verification import RejectRequest, VerifyRequest
from app.services.auth_service import hash_password
from app.services.complaint_service import (
    apply_complaint_filters,
    complaint_detail_query,
    complaint_list_query,
    serialize_complaint_detail,
    serialize_complaint_out,
)
from app.services.history_service import record_history
from app.services.notification_service import create_notification


def _to_category_counts(counter: Counter) -> list[CategoryCount]:
    return [
        CategoryCount(label=key, count=value)
        for key, value in counter.most_common()
    ]


def get_admin_dashboard_data(db: Session) -> AdminDashboardOut:
    """Compute counts, breakdowns, pending queue, and recent complaints for Admin dashboard."""
    total_students = db.query(User).filter(User.role == "student").count()
    total_staff = db.query(User).filter(User.role == "staff").count()

    all_complaints = (
        complaint_list_query(db)
        .order_by(Complaint.created_at.desc(), Complaint.id.desc())
        .all()
    )

    status_counts: Counter[str] = Counter()
    category_counts: Counter[str] = Counter()
    priority_counts: Counter[str] = Counter()
    building_counts: Counter[str] = Counter()
    department_counts: Counter[str] = Counter()

    for c in all_complaints:
        status_counts[c.complaint_status] += 1
        category_counts[c.category] += 1
        priority_counts[c.priority] += 1
        building_counts[c.building_name] += 1
        department_counts[c.department] += 1

    pending_items = [
        serialize_complaint_out(c)
        for c in all_complaints
        if c.verification_status == "pending"
    ]

    return AdminDashboardOut(
        total_students=total_students,
        total_staff=total_staff,
        total_complaints=len(all_complaints),
        pending_verification=status_counts["pending_verification"],
        verified=status_counts["verified"],
        rejected=status_counts["rejected"],
        assigned=status_counts["assigned"],
        in_progress=status_counts["in_progress"],
        resolved=status_counts["resolved"],
        by_category=_to_category_counts(category_counts),
        by_priority=_to_category_counts(priority_counts),
        by_building=_to_category_counts(building_counts),
        by_department=_to_category_counts(department_counts),
        pending_complaints=pending_items[:8],
        recent_complaints=[serialize_complaint_out(c) for c in all_complaints[:8]],
    )


def get_admin_analytics_data(db: Session) -> dict:
    """Extended breakdown for the Administrator Analytics page."""
    dashboard = get_admin_dashboard_data(db)
    all_complaints = db.query(Complaint).order_by(Complaint.created_at.asc()).all()

    status_counter: Counter[str] = Counter()
    monthly_counter: Counter[str] = Counter()
    for c in all_complaints:
        status_counter[c.complaint_status] += 1
        month_key = c.created_at.strftime("%Y-%m")
        monthly_counter[month_key] += 1

    monthly_trend = [
        CategoryCount(label=month, count=count)
        for month, count in sorted(monthly_counter.items())
    ]

    return {
        "total_complaints": dashboard.total_complaints,
        "by_status": _to_category_counts(status_counter),
        "by_category": dashboard.by_category,
        "by_priority": dashboard.by_priority,
        "by_building": dashboard.by_building,
        "by_department": dashboard.by_department,
        "monthly_trend": monthly_trend,
    }


def list_admin_complaints(
    db: Session,
    *,
    search: str | None = None,
    building: str | None = None,
    department: str | None = None,
    category: str | None = None,
    priority: str | None = None,
    verification_status: str | None = None,
    complaint_status: str | None = None,
    date_from: str | None = None,
    date_to: str | None = None,
) -> list[ComplaintOut]:
    """List and filter all campus complaints for the Administrator."""
    query = complaint_list_query(db)
    query = apply_complaint_filters(
        query,
        search=search,
        building=building,
        department=department,
        category=category,
        priority=priority,
        verification_status=verification_status,
        complaint_status=complaint_status,
        date_from=date_from,
        date_to=date_to,
        include_student_search=True,
    )
    rows = query.order_by(Complaint.created_at.desc(), Complaint.id.desc()).all()
    return [serialize_complaint_out(row) for row in rows]


def list_pending_verification(db: Session) -> list[ComplaintOut]:
    """List complaints currently waiting for manual verification."""
    rows = (
        complaint_list_query(db)
        .filter(
            Complaint.verification_status == "pending",
            Complaint.complaint_status == "pending_verification",
        )
        .order_by(Complaint.created_at.asc(), Complaint.id.asc())
        .all()
    )
    return [serialize_complaint_out(row) for row in rows]


def get_admin_complaint_detail(db: Session, complaint_id: int) -> ComplaintDetail:
    """Fetch complete complaint detail for Administrator inspection."""
    complaint = (
        complaint_detail_query(db).filter(Complaint.id == complaint_id).first()
    )
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint #{complaint_id} not found.",
        )
    return serialize_complaint_detail(complaint)


def verify_complaint(
    db: Session, complaint_id: int, admin: User, payload: VerifyRequest
) -> ComplaintDetail:
    """Manually verify a genuine complaint so it becomes eligible for staff assignment."""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint #{complaint_id} not found.",
        )

    if (
        complaint.verification_status != "pending"
        or complaint.complaint_status != "pending_verification"
    ):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"Complaint #{complaint_id} has already been processed "
                f"(status: {complaint.complaint_status})."
            ),
        )

    previous_status = complaint.complaint_status
    complaint.verification_status = "verified"
    complaint.complaint_status = "verified"

    verification = ComplaintVerification(
        complaint_id=complaint.id,
        verified_by=admin.id,
        decision="verified",
        remarks=payload.remarks,
        rejection_reason=None,
    )
    db.add(verification)

    history_remark = payload.remarks or "Complaint verified as genuine by administrator."
    record_history(
        db,
        complaint_id=complaint.id,
        changed_by=admin.id,
        previous_status=previous_status,
        new_status="verified",
        actor_role="admin",
        remarks=history_remark,
    )
    create_notification(
        db,
        user_id=complaint.submitted_by,
        complaint_id=complaint.id,
        message=(
            f"Your complaint #{complaint.id} ('{complaint.title}') has been "
            f"verified by {admin.full_name}."
        ),
    )

    db.commit()
    return get_admin_complaint_detail(db, complaint.id)


def reject_complaint(
    db: Session, complaint_id: int, admin: User, payload: RejectRequest
) -> ComplaintDetail:
    """Reject a false, duplicate, or invalid complaint with a mandatory reason."""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint #{complaint_id} not found.",
        )

    if (
        complaint.verification_status != "pending"
        or complaint.complaint_status != "pending_verification"
    ):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"Complaint #{complaint_id} has already been processed "
                f"(status: {complaint.complaint_status})."
            ),
        )

    previous_status = complaint.complaint_status
    complaint.verification_status = "rejected"
    complaint.complaint_status = "rejected"
    complaint.rejection_reason = payload.rejection_reason

    verification = ComplaintVerification(
        complaint_id=complaint.id,
        verified_by=admin.id,
        decision="rejected",
        remarks=payload.remarks,
        rejection_reason=payload.rejection_reason,
    )
    db.add(verification)

    combined_note = payload.rejection_reason
    if payload.remarks:
        combined_note = f"{payload.rejection_reason} — {payload.remarks}"

    record_history(
        db,
        complaint_id=complaint.id,
        changed_by=admin.id,
        previous_status=previous_status,
        new_status="rejected",
        actor_role="admin",
        remarks=combined_note,
    )
    create_notification(
        db,
        user_id=complaint.submitted_by,
        complaint_id=complaint.id,
        message=(
            f"Your complaint #{complaint.id} ('{complaint.title}') was rejected. "
            f"Reason: {payload.rejection_reason}"
        ),
    )

    db.commit()
    return get_admin_complaint_detail(db, complaint.id)


def assign_complaint_to_staff(
    db: Session, complaint_id: int, admin: User, payload: AssignRequest
) -> ComplaintDetail:
    """Assign a verified complaint to an active staff member."""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint #{complaint_id} not found.",
        )

    if complaint.verification_status != "verified":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "Only verified complaints can be assigned to staff. "
                f"Current verification status: {complaint.verification_status}."
            ),
        )

    if complaint.complaint_status not in {"verified", "assigned"}:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"Cannot assign complaint while status is '{complaint.complaint_status}'."
            ),
        )

    staff = db.query(User).filter(User.id == payload.staff_id).first()
    if not staff or staff.role != "staff":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Selected staff member was not found.",
        )
    if not staff.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot assign complaint to a deactivated staff account.",
        )

    previous_status = complaint.complaint_status
    complaint.assigned_to = staff.id
    complaint.complaint_status = "assigned"

    assign_note = f"Assigned to {staff.full_name}"
    if staff.department:
        assign_note += f" ({staff.department})"
    if payload.remarks:
        assign_note += f": {payload.remarks}"

    record_history(
        db,
        complaint_id=complaint.id,
        changed_by=admin.id,
        previous_status=previous_status,
        new_status="assigned",
        actor_role="admin",
        remarks=assign_note,
    )
    create_notification(
        db,
        user_id=complaint.submitted_by,
        complaint_id=complaint.id,
        message=(
            f"Your complaint #{complaint.id} ('{complaint.title}') has been "
            f"assigned to {staff.full_name}."
        ),
    )
    create_notification(
        db,
        user_id=staff.id,
        complaint_id=complaint.id,
        message=(
            f"New complaint #{complaint.id} ('{complaint.title}') at "
            f"{complaint.building_name} has been assigned to you."
        ),
    )

    db.commit()
    return get_admin_complaint_detail(db, complaint.id)


def update_complaint_priority(
    db: Session, complaint_id: int, admin: User, payload: PriorityUpdateRequest
) -> ComplaintDetail:
    """Change complaint priority level and log the change in complaint history."""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint #{complaint_id} not found.",
        )

    old_priority = complaint.priority
    if old_priority != payload.priority:
        complaint.priority = payload.priority
        note = f"Priority changed from '{old_priority}' to '{payload.priority}'."
        if payload.remarks:
            note += f" Note: {payload.remarks}"
        record_history(
            db,
            complaint_id=complaint.id,
            changed_by=admin.id,
            previous_status=complaint.complaint_status,
            new_status=complaint.complaint_status,
            actor_role="admin",
            remarks=note,
        )
        db.commit()

    return get_admin_complaint_detail(db, complaint.id)


def list_registered_students(
    db: Session, search: str | None = None
) -> list[StudentWithCountOut]:
    """List all registered students along with their complaint submission counts."""
    counts_subq = (
        db.query(
            Complaint.submitted_by.label("student_id"),
            func.count(Complaint.id).label("complaint_count"),
        )
        .group_by(Complaint.submitted_by)
        .subquery()
    )

    query = (
        db.query(User, func.coalesce(counts_subq.c.complaint_count, 0))
        .outerjoin(counts_subq, User.id == counts_subq.c.student_id)
        .filter(User.role == "student")
    )

    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            (User.full_name.ilike(term))
            | (User.email.ilike(term))
            | (User.roll_number.ilike(term))
            | (User.department.ilike(term))
        )

    rows = query.order_by(User.created_at.desc()).all()
    return [
        StudentWithCountOut(
            id=user.id,
            full_name=user.full_name,
            email=user.email,
            roll_number=user.roll_number,
            department=user.department,
            phone=user.phone,
            is_active=user.is_active,
            created_at=user.created_at,
            complaint_count=count,
        )
        for user, count in rows
    ]


def list_staff_members(db: Session) -> list[UserOut]:
    """List all staff accounts."""
    staff_list = (
        db.query(User)
        .filter(User.role == "staff")
        .order_by(User.created_at.desc(), User.id.desc())
        .all()
    )
    return [UserOut.model_validate(member) for member in staff_list]


def create_staff_account(db: Session, payload: StaffCreateRequest) -> UserOut:
    """Create a new staff member account (Administrator only)."""
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    staff = User(
        full_name=payload.full_name,
        email=payload.email,
        roll_number=None,
        password_hash=hash_password(payload.password),
        role="staff",
        department=payload.department,
        phone=payload.phone,
        is_active=True,
    )
    db.add(staff)
    db.commit()
    db.refresh(staff)
    return UserOut.model_validate(staff)


def update_staff_account(
    db: Session, staff_id: int, payload: StaffUpdateRequest
) -> UserOut:
    """Update a staff member's profile details or active status."""
    staff = (
        db.query(User).filter(User.id == staff_id, User.role == "staff").first()
    )
    if not staff:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Staff member not found.",
        )

    if payload.full_name is not None:
        staff.full_name = payload.full_name
    if payload.department is not None:
        staff.department = payload.department
    if payload.phone is not None or payload.phone == "":
        staff.phone = payload.phone or None
    if payload.is_active is not None:
        staff.is_active = payload.is_active

    db.commit()
    db.refresh(staff)
    return UserOut.model_validate(staff)
