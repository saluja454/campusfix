"""Pydantic schemas for staff assignment and complaint priority updates."""

from typing import Literal

from pydantic import BaseModel, Field, field_validator


class AssignRequest(BaseModel):
    """Payload to assign a verified complaint to a staff member."""

    staff_id: int = Field(..., gt=0)
    remarks: str | None = Field(default=None, max_length=500)

    @field_validator("remarks", mode="before")
    @classmethod
    def clean_remarks(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class PriorityUpdateRequest(BaseModel):
    """Payload to update a complaint's priority level."""

    priority: Literal["low", "medium", "high", "urgent"]
    remarks: str | None = Field(default=None, max_length=500)

    @field_validator("remarks", mode="before")
    @classmethod
    def clean_remarks(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None
