"""Complaint ORM model storing campus issues, location, and workflow state."""

from datetime import datetime, timezone

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

COMPLAINT_CATEGORIES = (
    "electrical",
    "internet_wifi",
    "lab_equipment",
    "classroom",
    "water_supply",
    "furniture",
    "cleanliness",
    "washroom",
    "projector_display",
    "other",
)

COMPLAINT_PRIORITIES = ("low", "medium", "high", "urgent")
LOCATION_TYPES = ("indoor", "outdoor", "common_area")
VERIFICATION_STATUSES = ("pending", "verified", "rejected")
COMPLAINT_STATUSES = (
    "pending_verification",
    "verified",
    "assigned",
    "in_progress",
    "resolved",
    "rejected",
)


class Complaint(Base):
    """Represents a campus complaint submitted by a student."""

    __tablename__ = "complaints"
    __table_args__ = (
        CheckConstraint(
            f"category IN {COMPLAINT_CATEGORIES}",
            name="ck_complaints_category",
        ),
        CheckConstraint(
            f"priority IN {COMPLAINT_PRIORITIES}",
            name="ck_complaints_priority",
        ),
        CheckConstraint(
            f"location_type IN {LOCATION_TYPES}",
            name="ck_complaints_location_type",
        ),
        CheckConstraint(
            f"verification_status IN {VERIFICATION_STATUSES}",
            name="ck_complaints_verification_status",
        ),
        CheckConstraint(
            f"complaint_status IN {COMPLAINT_STATUSES}",
            name="ck_complaints_status",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    priority: Mapped[str] = mapped_column(
        String(20), nullable=False, default="medium"
    )

    # Problem location details
    building_name: Mapped[str] = mapped_column(String(100), nullable=False)
    department: Mapped[str] = mapped_column(String(100), nullable=False)
    floor_number: Mapped[str] = mapped_column(String(20), nullable=False)
    room_number: Mapped[str | None] = mapped_column(String(50), nullable=True)
    exact_location: Mapped[str] = mapped_column(String(255), nullable=False)
    landmark: Mapped[str | None] = mapped_column(String(255), nullable=True)
    location_type: Mapped[str] = mapped_column(
        String(30), nullable=False, default="indoor"
    )

    # Photographic evidence (relative path under backend/)
    image_path: Mapped[str | None] = mapped_column(String(500), nullable=True)

    # Ownership and staff assignment
    submitted_by: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id"), nullable=False, index=True
    )
    assigned_to: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("users.id"), nullable=True, index=True
    )

    # Verification & workflow state
    verification_status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="pending", index=True
    )
    complaint_status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="pending_verification", index=True
    )
    rejection_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    resolution_remarks: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        index=True,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    # Relationships
    student = relationship(
        "User",
        foreign_keys=[submitted_by],
        back_populates="submitted_complaints",
    )
    assigned_staff = relationship(
        "User",
        foreign_keys=[assigned_to],
        back_populates="assigned_complaints",
    )
    verification = relationship(
        "ComplaintVerification",
        back_populates="complaint",
        uselist=False,
        cascade="all, delete-orphan",
    )
    history = relationship(
        "ComplaintHistory",
        back_populates="complaint",
        order_by="ComplaintHistory.changed_at",
        cascade="all, delete-orphan",
    )
    notifications = relationship(
        "Notification",
        back_populates="complaint",
        cascade="all, delete-orphan",
    )

    def __repr__(self) -> str:
        return (
            f"<Complaint id={self.id} title={self.title!r} "
            f"status={self.complaint_status!r}>"
        )
