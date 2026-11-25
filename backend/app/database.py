"""SQLite database engine, session factory, and declarative base."""

import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

# Resolve project directories so .env and campus.db load reliably from any CWD
BACKEND_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BACKEND_DIR.parent

load_dotenv(PROJECT_ROOT / ".env")


def _resolve_database_url(raw_url: str) -> str:
    """Resolve relative SQLite URLs (sqlite:///./...) against backend/."""
    prefix = "sqlite:///./"
    if raw_url.startswith(prefix):
        rel_path = raw_url[len(prefix) :]
        db_file = (BACKEND_DIR / rel_path).resolve()
        return f"sqlite:///{db_file.as_posix()}"
    return raw_url


DATABASE_URL = _resolve_database_url(
    os.getenv("DATABASE_URL", "sqlite:///./campus.db")
)

# check_same_thread=False is required for SQLite when used across FastAPI threads
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    echo=False,
    future=True,
)


@event.listens_for(Engine, "connect")
def _enable_sqlite_foreign_keys(dbapi_connection, _connection_record):
    """Enforce foreign key constraints on every SQLite connection."""
    if DATABASE_URL.startswith("sqlite"):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON;")
        cursor.close()


SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy ORM models."""


def init_db() -> None:
    """Import all models and create missing database tables."""
    from app import models  # noqa: F401

    Base.metadata.create_all(bind=engine)
