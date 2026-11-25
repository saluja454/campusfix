"""Pydantic schemas for authentication, registration, and staff user management."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class RegisterRequest(BaseModel):
    """Payload for student self-registration."""

    full_name: str = Field(..., min_length=2, max_length=150)
    email: EmailStr
    roll_number: str = Field(..., min_length=2, max_length=50)
    password: str = Field(..., min_length=6, max_length=128)
    department: str = Field(..., min_length=2, max_length=100)
    phone: str | None = Field(default=None, max_length=20)

    @field_validator("full_name", "roll_number", "department", mode="before")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        if isinstance(value, str):
            value = value.strip()
        if not value:
            raise ValueError("Field cannot be blank or whitespace only.")
        return value

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        if isinstance(value, str):
            return value.strip().lower()
        return value

    @field_validator("phone", mode="before")
    @classmethod
    def clean_optional_phone(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class LoginRequest(BaseModel):
    """Payload for user login across all roles."""

    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        if isinstance(value, str):
            return value.strip().lower()
        return value


class StaffCreateRequest(BaseModel):
    """Payload used by an Administrator to create a staff member account."""

    full_name: str = Field(..., min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    department: str = Field(..., min_length=2, max_length=100)
    phone: str | None = Field(default=None, max_length=20)

    @field_validator("full_name", "department", mode="before")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        if isinstance(value, str):
            value = value.strip()
        if not value:
            raise ValueError("Field cannot be blank or whitespace only.")
        return value

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        if isinstance(value, str):
            return value.strip().lower()
        return value

    @field_validator("phone", mode="before")
    @classmethod
    def clean_optional_phone(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class StaffUpdateRequest(BaseModel):
    """Payload used by an Administrator to update staff details or status."""

    full_name: str | None = Field(default=None, min_length=2, max_length=150)
    department: str | None = Field(default=None, min_length=2, max_length=100)
    phone: str | None = Field(default=None, max_length=20)
    is_active: bool | None = None

    @field_validator("full_name", "department", mode="before")
    @classmethod
    def strip_optional_text(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank or whitespace only.")
        return cleaned

    @field_validator("phone", mode="before")
    @classmethod
    def clean_optional_phone(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class UserOut(BaseModel):
    """Public representation of a user (never exposes password_hash)."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    roll_number: str | None = None
    role: Literal["student", "admin", "staff"]
    department: str | None = None
    phone: str | None = None
    is_active: bool
    created_at: datetime


class TokenResponse(BaseModel):
    """JWT access token response returned after login or registration."""

    access_token: str
    token_type: str = "bearer"
    user: UserOut
