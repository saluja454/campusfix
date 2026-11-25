"""Pydantic schemas for staff status progression and complaint resolution."""

from typing import Literal

from pydantic import BaseModel, Field, field_validator


class StatusUpdateRequest(BaseModel):
    """Payload for staff to accept/start work on an assigned complaint."""

    status: Literal["in_progress"]
    remarks: str | None = Field(default=None, max_length=1000)

    @field_validator("remarks", mode="before")
    @classmethod
    def clean_remarks(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class ResolutionRequest(BaseModel):
    """Payload for staff to mark an in-progress complaint as resolved."""

    resolution_remarks: str = Field(..., min_length=5, max_length=2000)

    @field_validator("resolution_remarks", mode="before")
    @classmethod
    def validate_remarks(cls, value: str) -> str:
        if isinstance(value, str):
            value = value.strip()
        if not value or len(value) < 5:
            raise ValueError(
                "Resolution remarks (at least 5 characters) are required."
            )
        return value
