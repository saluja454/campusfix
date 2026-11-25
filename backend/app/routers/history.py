"""Complaint history route shared across authorized actors."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.dependencies.auth import get_current_user
from app.dependencies.db import get_db
from app.models.user import User
from app.schemas.history import HistoryEntryOut
from app.services.history_service import get_complaint_history

router = APIRouter(prefix="/api/complaints", tags=["Complaint History"])


@router.get(
    "/{complaint_id}/history",
    response_model=list[HistoryEntryOut],
    summary="Get chronological status history timeline for a complaint",
)
def fetch_history(
    complaint_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_complaint_history(db, complaint_id, current_user)
