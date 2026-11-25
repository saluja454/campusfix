"""Complaint history audit trail service."""

from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.models.complaint import Complaint
from app.models.history import ComplaintHistory
from app.models.user import User
from app.schemas.history import HistoryEntryOut


def record_history(
    db: Session,
    complaint_id: int,
    changed_by: int,
    previous_status: str,
    new_status: str,
    actor_role: str,
    remarks: str | None = None,
) -> ComplaintHistory:
    """Append an immutable audit log entry to complaint_history."""
    entry = ComplaintHistory(
        complaint_id=complaint_id,
        changed_by=changed_by,
        previous_status=previous_status,
        new_status=new_status,
        actor_role=actor_role,
        remarks=remarks,
    )
    db.add(entry)
    return entry


def serialize_history_entries(entries: list[ComplaintHistory]) -> list[HistoryEntryOut]:
    """Convert ComplaintHistory ORM objects into HistoryEntryOut schemas."""
    return [
        HistoryEntryOut(
            id=entry.id,
            complaint_id=entry.complaint_id,
            changed_by=entry.changed_by,
            actor_name=entry.actor.full_name if entry.actor else None,
            actor_role=entry.actor_role,
            previous_status=entry.previous_status,
            new_status=entry.new_status,
            remarks=entry.remarks,
            changed_at=entry.changed_at,
        )
        for entry in entries
    ]


def get_complaint_history(
    db: Session, complaint_id: int, current_user: User
) -> list[HistoryEntryOut]:
    """Return ordered history timeline after enforcing complaint ownership/access."""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint #{complaint_id} not found.",
        )

    if current_user.role == "student" and complaint.submitted_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view history for your own complaints.",
        )

    if current_user.role == "staff" and complaint.assigned_to != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view history for complaints assigned to you.",
        )

    entries = (
        db.query(ComplaintHistory)
        .options(joinedload(ComplaintHistory.actor))
        .filter(ComplaintHistory.complaint_id == complaint_id)
        .order_by(ComplaintHistory.changed_at.asc(), ComplaintHistory.id.asc())
        .all()
    )
    return serialize_history_entries(entries)
