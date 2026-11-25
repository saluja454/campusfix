"""Pydantic schemas for complaint verification decisions."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class VerifyRequest(BaseModel):
    """Payload to manually verify a genuine complaint."""

    remarks: str | None = Field(default=None, max_length=1000)

    @field_validator("remarks", mode="before")
    @classmethod
    def clean_remarks(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class RejectRequest(BaseModel):
    """Payload to reject a false, invalid, or duplicate complaint."""

    rejection_reason: str = Field(..., min_length=5, max_length=1000)
    remarks: str | None = Field(default=None, max_length=1000)

    @field_validator("rejection_reason", mode="before")
    @classmethod
    def validate_reason(cls, value: str) -> str:
        if isinstance(value, str):
            value = value.strip()
        if not value or len(value) < 5:
            raise ValueError(
                "A clear rejection reason (at least 5 characters) is required."
            )
        return value

    @field_validator("remarks", mode="before")
    @classmethod
    def clean_remarks(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class VerificationOut(BaseModel):
    """Serialized verification record including verifier details."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    complaint_id: int
    verified_by: int
    verifier_name: str | None = None
    decision: Literal["verified", "rejected"]
    remarks: str | None = None
    rejection_reason: str | None = None
    verified_at: datetime
