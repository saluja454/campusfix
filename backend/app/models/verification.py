"""ComplaintVerification ORM model for admin/HOD verification decisions."""

from datetime import datetime, timezone

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class ComplaintVerification(Base):
    """Stores the Administrator/HOD verification or rejection decision."""

    __tablename__ = "complaint_verification"
    __table_args__ = (
        CheckConstraint(
            "decision IN ('verified', 'rejected')",
            name="ck_verification_decision",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    complaint_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("complaints.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
    )
    verified_by: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id"), nullable=False
    )
    decision: Mapped[str] = mapped_column(String(20), nullable=False)
    remarks: Mapped[str | None] = mapped_column(Text, nullable=True)
    rejection_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    verified_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    # Relationships
    complaint = relationship("Complaint", back_populates="verification")
    verifier = relationship("User", back_populates="verifications")

    def __repr__(self) -> str:
        return (
            f"<ComplaintVerification complaint_id={self.complaint_id} "
            f"decision={self.decision!r}>"
        )
