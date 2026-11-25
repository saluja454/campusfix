"""Complaint creation, image validation, filtering, and shared serializers."""

import uuid
from datetime import date, datetime, time, timezone
from pathlib import Path

from fastapi import HTTPException, UploadFile, status
from sqlalchemy import or_
from sqlalchemy.orm import Query, Session, joinedload, selectinload

from app.database import BACKEND_DIR
from app.models.complaint import (
    COMPLAINT_CATEGORIES,
    COMPLAINT_PRIORITIES,
    LOCATION_TYPES,
    Complaint,
)
from app.models.history import ComplaintHistory
from app.models.user import User
from app.models.verification import ComplaintVerification
from app.schemas.complaint import (
    ComplaintDetail,
    ComplaintOut,
    ComplaintUserSummary,
    StudentDashboardOut,
)
from app.schemas.verification import VerificationOut
from app.services.history_service import record_history, serialize_history_entries
from app.services.notification_service import create_notification

MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}
UPLOADS_DIR = BACKEND_DIR / "uploads"


def _is_valid_image_magic(header: bytes, ext: str) -> bool:
    """Verify file magic bytes match JPEG, PNG, or WEBP signatures."""
    if ext in {".jpg", ".jpeg"}:
        return header.startswith(b"\xff\xd8\xff")
    if ext == ".png":
        return header.startswith(b"\x89PNG\r\n\x1a\n")
    if ext == ".webp":
        return len(header) >= 12 and header[:4] == b"RIFF" and header[8:12] == b"WEBP"
    return False


async def save_complaint_image(image: UploadFile | None) -> str | None:
    """Validate and save an uploaded complaint image inside backend/uploads/."""
    if image is None or not image.filename:
        return None

    ext = Path(image.filename).suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported image format. Allowed types: JPG, JPEG, PNG, WEBP.",
        )

    if image.content_type and image.content_type.lower() not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image MIME type. Allowed types: JPG, JPEG, PNG, WEBP.",
        )

    contents = await image.read(MAX_IMAGE_SIZE_BYTES + 1)
    if len(contents) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded image file is empty.",
        )
    if len(contents) > MAX_IMAGE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image size exceeds the 5 MB maximum limit.",
        )

    if not _is_valid_image_magic(contents[:16], ext):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is not a valid JPG, PNG, or WEBP image.",
        )

    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    unique_name = f"{uuid.uuid4().hex}{ext}"
    dest = UPLOADS_DIR / unique_name
    dest.write_bytes(contents)
    return f"uploads/{unique_name}"


def serialize_complaint_out(complaint: Complaint) -> ComplaintOut:
    """Serialize a Complaint ORM object into ComplaintOut."""
    return ComplaintOut(
        id=complaint.id,
        title=complaint.title,
        description=complaint.description,
        category=complaint.category,
        priority=complaint.priority,
        building_name=complaint.building_name,
        department=complaint.department,
        floor_number=complaint.floor_number,
        room_number=complaint.room_number,
        exact_location=complaint.exact_location,
        landmark=complaint.landmark,
        location_type=complaint.location_type,
        image_path=complaint.image_path,
        submitted_by=complaint.submitted_by,
        assigned_to=complaint.assigned_to,
        verification_status=complaint.verification_status,
        complaint_status=complaint.complaint_status,
        rejection_reason=complaint.rejection_reason,
        resolution_remarks=complaint.resolution_remarks,
        created_at=complaint.created_at,
        updated_at=complaint.updated_at,
        student_name=complaint.student.full_name if complaint.student else None,
        student_roll_number=(
            complaint.student.roll_number if complaint.student else None
        ),
        assigned_staff_name=(
            complaint.assigned_staff.full_name if complaint.assigned_staff else None
        ),
    )


def serialize_complaint_detail(complaint: Complaint) -> ComplaintDetail:
    """Serialize a Complaint ORM object into full ComplaintDetail with timeline."""
    base = serialize_complaint_out(complaint).model_dump()

    verification_out = None
    if complaint.verification:
        v = complaint.verification
        verification_out = VerificationOut(
            id=v.id,
            complaint_id=v.complaint_id,
            verified_by=v.verified_by,
            verifier_name=v.verifier.full_name if v.verifier else None,
            decision=v.decision,
            remarks=v.remarks,
            rejection_reason=v.rejection_reason,
            verified_at=v.verified_at,
        )

    sorted_history = sorted(
        complaint.history or [],
        key=lambda item: (item.changed_at, item.id),
    )

    return ComplaintDetail(
        **base,
        student=(
            ComplaintUserSummary.model_validate(complaint.student)
            if complaint.student
            else None
        ),
        assigned_staff=(
            ComplaintUserSummary.model_validate(complaint.assigned_staff)
            if complaint.assigned_staff
            else None
        ),
        verification=verification_out,
        history=serialize_history_entries(sorted_history),
    )


def complaint_detail_query(db: Session) -> Query:
    """Base query eager-loading relationships needed for detail serialization."""
    return db.query(Complaint).options(
        joinedload(Complaint.student),
        joinedload(Complaint.assigned_staff),
        joinedload(Complaint.verification).joinedload(ComplaintVerification.verifier),
        selectinload(Complaint.history).joinedload(ComplaintHistory.actor),
    )


def complaint_list_query(db: Session) -> Query:
    """Base query eager-loading student and assigned staff for table lists."""
    return db.query(Complaint).options(
        joinedload(Complaint.student),
        joinedload(Complaint.assigned_staff),
    )


def apply_complaint_filters(
    query: Query,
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
    include_student_search: bool = False,
) -> Query:
    """Apply shared search and attribute filters across student, admin, and staff queries."""
    if category:
        query = query.filter(Complaint.category == category)
    if priority:
        query = query.filter(Complaint.priority == priority)
    if verification_status:
        query = query.filter(Complaint.verification_status == verification_status)
    if complaint_status:
        query = query.filter(Complaint.complaint_status == complaint_status)
    if building and building.strip():
        query = query.filter(Complaint.building_name.ilike(f"%{building.strip()}%"))
    if department and department.strip():
        query = query.filter(Complaint.department.ilike(f"%{department.strip()}%"))

    if date_from:
        try:
            start_dt = datetime.combine(
                date.fromisoformat(date_from), time.min, tzinfo=timezone.utc
            )
            query = query.filter(Complaint.created_at >= start_dt)
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid date_from format. Use YYYY-MM-DD.",
            ) from exc

    if date_to:
        try:
            end_dt = datetime.combine(
                date.fromisoformat(date_to), time.max, tzinfo=timezone.utc
            )
            query = query.filter(Complaint.created_at <= end_dt)
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid date_to format. Use YYYY-MM-DD.",
            ) from exc

    if search and search.strip():
        term = search.strip()
        like_term = f"%{term}%"
        conditions = [
            Complaint.title.ilike(like_term),
            Complaint.room_number.ilike(like_term),
            Complaint.building_name.ilike(like_term),
            Complaint.exact_location.ilike(like_term),
        ]
        if term.isdigit():
            conditions.append(Complaint.id == int(term))
        if include_student_search:
            query = query.outerjoin(User, Complaint.submitted_by == User.id)
            conditions.extend(
                [
                    User.full_name.ilike(like_term),
                    User.roll_number.ilike(like_term),
                ]
            )
        query = query.filter(or_(*conditions))

    return query


def _require_non_blank(value: str | None, field_label: str, min_len: int = 1) -> str:
    cleaned = (value or "").strip()
    if len(cleaned) < min_len:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"{field_label} must be at least {min_len} character(s).",
        )
    return cleaned


async def create_complaint(
    db: Session,
    *,
    student: User,
    title: str,
    description: str,
    category: str,
    priority: str,
    building_name: str,
    department: str,
    floor_number: str,
    room_number: str | None,
    exact_location: str,
    landmark: str | None,
    location_type: str,
    image: UploadFile | None,
) -> ComplaintDetail:
    """Validate inputs, save optional image, and create a Pending Verification complaint."""
    clean_title = _require_non_blank(title, "Complaint title", min_len=3)
    clean_desc = _require_non_blank(description, "Problem description", min_len=10)
    clean_building = _require_non_blank(building_name, "Building name", min_len=2)
    clean_dept = _require_non_blank(department, "Department", min_len=2)
    clean_floor = _require_non_blank(floor_number, "Floor number", min_len=1)
    clean_exact_loc = _require_non_blank(exact_location, "Exact location", min_len=3)

    if category not in COMPLAINT_CATEGORIES:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Invalid complaint category.",
        )
    if priority not in COMPLAINT_PRIORITIES:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Invalid complaint priority.",
        )
    if location_type not in LOCATION_TYPES:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Invalid location type. Use indoor, outdoor, or common_area.",
        )

    clean_room = (room_number or "").strip() or None
    if location_type == "indoor" and not clean_room:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Room number is required for indoor complaints.",
        )

    clean_landmark = (landmark or "").strip() or None
    image_path = await save_complaint_image(image)

    complaint = Complaint(
        title=clean_title[:200],
        description=clean_desc,
        category=category,
        priority=priority,
        building_name=clean_building[:100],
        department=clean_dept[:100],
        floor_number=clean_floor[:20],
        room_number=clean_room[:50] if clean_room else None,
        exact_location=clean_exact_loc[:255],
        landmark=clean_landmark[:255] if clean_landmark else None,
        location_type=location_type,
        image_path=image_path,
        submitted_by=student.id,
        verification_status="pending",
        complaint_status="pending_verification",
    )

    try:
        db.add(complaint)
        db.flush()

        record_history(
            db,
            complaint_id=complaint.id,
            changed_by=student.id,
            previous_status="submitted",
            new_status="pending_verification",
            actor_role="student",
            remarks="Complaint submitted and awaiting administrator verification.",
        )
        create_notification(
            db,
            user_id=student.id,
            complaint_id=complaint.id,
            message=(
                f"Your complaint #{complaint.id} ('{complaint.title}') has been "
                "submitted and is pending verification."
            ),
        )
        db.commit()
    except Exception:
        db.rollback()
        if image_path:
            saved_file = BACKEND_DIR / image_path
            if saved_file.exists():
                saved_file.unlink()
        raise

    loaded = (
        complaint_detail_query(db)
        .filter(Complaint.id == complaint.id)
        .first()
    )
    return serialize_complaint_detail(loaded)


def list_student_complaints(
    db: Session,
    student_id: int,
    *,
    search: str | None = None,
    category: str | None = None,
    priority: str | None = None,
    verification_status: str | None = None,
    complaint_status: str | None = None,
    date_from: str | None = None,
    date_to: str | None = None,
) -> list[ComplaintOut]:
    """List complaints belonging exclusively to the authenticated student."""
    query = complaint_list_query(db).filter(Complaint.submitted_by == student_id)
    query = apply_complaint_filters(
        query,
        search=search,
        category=category,
        priority=priority,
        verification_status=verification_status,
        complaint_status=complaint_status,
        date_from=date_from,
        date_to=date_to,
        include_student_search=False,
    )
    rows = query.order_by(Complaint.created_at.desc(), Complaint.id.desc()).all()
    return [serialize_complaint_out(row) for row in rows]


def get_student_complaint_detail(
    db: Session, complaint_id: int, student_id: int
) -> ComplaintDetail:
    """Fetch a single complaint detail, blocking access to other students' complaints."""
    complaint = (
        complaint_detail_query(db).filter(Complaint.id == complaint_id).first()
    )
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint #{complaint_id} not found.",
        )

    if complaint.submitted_by != student_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to access another student's complaint.",
        )

    return serialize_complaint_detail(complaint)


def get_student_dashboard_stats(db: Session, student_id: int) -> StudentDashboardOut:
    """Aggregate status counts and recent complaints for a student dashboard."""
    complaints = (
        complaint_list_query(db)
        .filter(Complaint.submitted_by == student_id)
        .order_by(Complaint.created_at.desc(), Complaint.id.desc())
        .all()
    )

    counts = {
        "pending_verification": 0,
        "verified": 0,
        "rejected": 0,
        "assigned": 0,
        "in_progress": 0,
        "resolved": 0,
    }
    for item in complaints:
        if item.complaint_status in counts:
            counts[item.complaint_status] += 1

    return StudentDashboardOut(
        total_complaints=len(complaints),
        pending_verification=counts["pending_verification"],
        verified=counts["verified"],
        rejected=counts["rejected"],
        assigned=counts["assigned"],
        in_progress=counts["in_progress"],
        resolved=counts["resolved"],
        recent_complaints=[serialize_complaint_out(c) for c in complaints[:5]],
    )
