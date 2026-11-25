"""Student complaint routes: submit with image, list own complaints, dashboard, and detail."""

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.dependencies.auth import require_role
from app.dependencies.db import get_db
from app.models.user import User
from app.schemas.complaint import ComplaintDetail, ComplaintOut, StudentDashboardOut
from app.services.complaint_service import (
    create_complaint,
    get_student_complaint_detail,
    get_student_dashboard_stats,
    list_student_complaints,
)

router = APIRouter(prefix="/api/complaints", tags=["Student Complaints"])

student_only = require_role(["student"])


@router.get(
    "/dashboard",
    response_model=StudentDashboardOut,
    summary="Get student dashboard counts and recent complaints",
)
def student_dashboard(
    current_user: User = Depends(student_only),
    db: Session = Depends(get_db),
):
    return get_student_dashboard_stats(db, current_user.id)


@router.post(
    "",
    response_model=ComplaintDetail,
    status_code=status.HTTP_201_CREATED,
    summary="Submit a new campus complaint with optional photo evidence",
)
async def submit_complaint(
    title: str = Form(...),
    description: str = Form(...),
    category: str = Form(...),
    priority: str = Form("medium"),
    building_name: str = Form(...),
    department: str = Form(...),
    floor_number: str = Form(...),
    room_number: str | None = Form(default=None),
    exact_location: str = Form(...),
    landmark: str | None = Form(default=None),
    location_type: str = Form("indoor"),
    image: UploadFile | None = File(default=None),
    current_user: User = Depends(student_only),
    db: Session = Depends(get_db),
):
    """Create a complaint bound automatically to the authenticated student profile."""
    return await create_complaint(
        db,
        student=current_user,
        title=title,
        description=description,
        category=category,
        priority=priority,
        building_name=building_name,
        department=department,
        floor_number=floor_number,
        room_number=room_number,
        exact_location=exact_location,
        landmark=landmark,
        location_type=location_type,
        image=image,
    )


@router.get(
    "",
    response_model=list[ComplaintOut],
    summary="List authenticated student's own complaints with optional filters",
)
def get_my_complaints(
    search: str | None = Query(default=None),
    category: str | None = Query(default=None),
    priority: str | None = Query(default=None),
    verification_status: str | None = Query(default=None),
    complaint_status: str | None = Query(default=None),
    date_from: str | None = Query(default=None),
    date_to: str | None = Query(default=None),
    current_user: User = Depends(student_only),
    db: Session = Depends(get_db),
):
    return list_student_complaints(
        db,
        current_user.id,
        search=search,
        category=category,
        priority=priority,
        verification_status=verification_status,
        complaint_status=complaint_status,
        date_from=date_from,
        date_to=date_to,
    )


@router.get(
    "/{complaint_id}",
    response_model=ComplaintDetail,
    summary="Get full details of one student-owned complaint",
)
def get_complaint(
    complaint_id: int,
    current_user: User = Depends(student_only),
    db: Session = Depends(get_db),
):
    return get_student_complaint_detail(db, complaint_id, current_user.id)
