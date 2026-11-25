"""One-time script to seed the default Administrator / HOD account from .env."""

import os
import sys

from app.database import SessionLocal, init_db
from app.models.user import User
from app.services.auth_service import hash_password


def seed_admin() -> None:
    """Create the default admin account if an account with ADMIN_EMAIL does not exist."""
    init_db()

    admin_email = os.getenv("ADMIN_EMAIL", "admin@campus.edu").strip().lower()
    admin_password = os.getenv("ADMIN_PASSWORD", "Admin@12345")
    admin_name = os.getenv("ADMIN_NAME", "Campus Administrator").strip()

    if len(admin_password) < 6:
        print("Error: ADMIN_PASSWORD must be at least 6 characters.", file=sys.stderr)
        sys.exit(1)

    db = SessionLocal()
    try:
        existing = db.query(User).filter(User.email == admin_email).first()
        if existing:
            print(f"Admin account already exists: {existing.email} (role={existing.role})")
            return

        admin_user = User(
            full_name=admin_name,
            email=admin_email,
            roll_number=None,
            password_hash=hash_password(admin_password),
            role="admin",
            department="Administration",
            is_active=True,
        )
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)
        print(f"Seeded default admin account: {admin_user.email} (id={admin_user.id})")
    finally:
        db.close()


if __name__ == "__main__":
    seed_admin()
