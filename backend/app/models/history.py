"""ComplaintHistory ORM model for the audit timeline of every complaint."""

from datetime import datetime, timezone

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class ComplaintHistory(Base):
    """Audit log entry recording every state change on a complaint."""

    __tablename__ = "complaint_history"
    __table_args__ = (
        CheckConstraint(
            "actor_role IN ('student', 'admin', 'staff')",
            name="ck_history_actor_role",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    complaint_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("complaints.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    changed_by: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id"), nullable=False
    )
    previous_status: Mapped[str] = mapped_column(String(30), nullable=False)
    new_status: Mapped[str] = mapped_column(String(30), nullable=False)
    remarks: Mapped[str | None] = mapped_column(Text, nullable=True)
    actor_role: Mapped[str] = mapped_column(String(20), nullable=False)
    changed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    # Relationships
    complaint = relationship("Complaint", back_populates="history")
    actor = relationship("User", back_populates="history_entries")

    def __repr__(self) -> str:
        return (
            f"<ComplaintHistory complaint_id={self.complaint_id} "
            f"{self.previous_status!r}->{self.new_status!r}>"
        )
