"""Pydantic schemas for complaint audit history entries."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict


class HistoryEntryOut(BaseModel):
    """Represents one chronological step in a complaint's lifecycle timeline."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    complaint_id: int
    changed_by: int
    actor_name: str | None = None
    actor_role: Literal["student", "admin", "staff"]
    previous_status: str
    new_status: str
    remarks: str | None = None
    changed_at: datetime
