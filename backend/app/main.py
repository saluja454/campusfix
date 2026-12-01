"""FastAPI application entry point for Smart Campus Complaint & Management System."""

from contextlib import asynccontextmanager
import os
from pathlib import Path

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.exc import SQLAlchemyError

from app.database import BACKEND_DIR, init_db
from app.routers import admin, auth, complaints, history, notifications, staff

UPLOADS_DIR: Path = BACKEND_DIR / "uploads"


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize SQLite tables and ensure uploads directory exists at startup."""
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    init_db()
    yield


app = FastAPI(
    title="Smart Campus Complaint & Management System",
    description=(
        "Centralized campus complaint submission, manual admin verification, "
        "staff assignment, and resolution tracking."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

def _get_allowed_origins() -> list[str]:
    """Allow Vite local dev origins plus any comma-separated CORS_ORIGINS env URLs."""
    origins = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://campusfix-delta-five.vercel.app",

    ]
    extra = os.getenv("CORS_ORIGINS", "")
    for item in extra.split(","):
        cleaned = item.strip().rstrip("/")
        if cleaned and cleaned not in origins:
            origins.append(cleaned)
    return origins


# Allow React dev server on Vite's default port and configured production origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# message for the frontend that backend is loading
@app.get("/health")
def health():
    return {"status": "ok"}

# Ensure uploads directory exists before mounting StaticFiles
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")


@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(_request: Request, _exc: SQLAlchemyError):
    """Return a clean 500 JSON response on unexpected database errors."""
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "A database error occurred. Please try again later."},
    )


@app.get("/", tags=["Health"])
def root():
    """Root endpoint guiding users to the React frontend and Swagger docs."""
    return {
        "message": "Smart Campus Complaint & Management System API is running.",
        "frontend_url": "http://localhost:5173",
        "api_docs": "http://127.0.0.1:8000/docs",
        "health_check": "/api/health",
    }


@app.get("/api/health", tags=["Health"])
def health_check():
    """Simple health check endpoint."""
    return {"status": "ok", "service": "smart-campus-api"}


# Register API routers
app.include_router(auth.router)
app.include_router(complaints.router)
app.include_router(admin.router)
app.include_router(staff.router)
app.include_router(history.router)
app.include_router(notifications.router)
