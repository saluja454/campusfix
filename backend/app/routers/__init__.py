"""FastAPI router package."""

from app.routers import admin, auth, complaints, history, notifications, staff

__all__ = [
    "auth",
    "complaints",
    "admin",
    "staff",
    "history",
    "notifications",
]
