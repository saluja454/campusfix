"""Authentication API routes: register, login, and current user profile."""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.dependencies.auth import get_current_user
from app.dependencies.db import get_db
from app.models.user import User
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse, UserOut
from app.services.auth_service import (
    authenticate_user,
    create_access_token,
    register_student,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new student account",
)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    """Create a new student user and return an access token."""
    student = register_student(db, payload)
    token = create_access_token(student)
    return TokenResponse(access_token=token, user=UserOut.model_validate(student))


@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
    summary="Authenticate user and return JWT access token",
)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    """Authenticate student, admin, or staff credentials and return a JWT."""
    user = authenticate_user(db, payload)
    token = create_access_token(user)
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))


@router.get(
    "/me",
    response_model=UserOut,
    status_code=status.HTTP_200_OK,
    summary="Get current authenticated user profile",
)
def get_me(current_user: User = Depends(get_current_user)):
    """Return profile information for the currently authenticated user."""
    return current_user
