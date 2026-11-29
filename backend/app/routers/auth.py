import secrets
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.dependencies import get_current_user, get_session
from app.models import Session as UserSession, User, UserRole
from app.schemas import LoginRequest, RegisterRequest
from app.security import auth_rate_limiter, clear_session_cookies, create_session, hash_password, validate_csrf, verify_password
from app.serializers import user_dict

router = APIRouter(prefix="/auth", tags=["Authentication"])


def client_key(request: Request, action: str):
    host = request.client.host if request.client else "unknown"
    return f"{action}:{host}"


def set_csrf_cookie(response: Response):
    settings = get_settings()
    token = secrets.token_urlsafe(32)
    response.set_cookie(
        settings.csrf_cookie_name,
        token,
        httponly=False,
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
        max_age=3600,
        path="/",
    )
    return token


@router.get("/csrf")
def csrf(response: Response):
    return {"data": {"csrfToken": set_csrf_cookie(response)}}


def register(role: UserRole, payload: RegisterRequest, request: Request, response: Response, db: Session):
    settings = get_settings()
    validate_csrf(request)
    auth_rate_limiter.check(client_key(request, f"register-{role.value}"), settings.login_rate_limit, settings.login_rate_window_seconds)
    email = str(payload.email).strip().lower()
    user = User(
        full_name=payload.full_name.strip(),
        email=email,
        password_hash=hash_password(payload.password),
        role=role,
        company=payload.company.strip() if payload.company else None,
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="An account with this email already exists.")
    db.refresh(user)
    csrf_token = create_session(db, user, request, response)
    return {"data": {"user": user_dict(user), "csrfToken": csrf_token}}


def login(role: UserRole, payload: LoginRequest, request: Request, response: Response, db: Session):
    settings = get_settings()
    validate_csrf(request)
    auth_rate_limiter.check(client_key(request, f"login-{role.value}"), settings.login_rate_limit, settings.login_rate_window_seconds)
    user = db.scalar(select(User).where(User.email == str(payload.email).strip().lower(), User.role == role))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    csrf_token = create_session(db, user, request, response)
    return {"data": {"user": user_dict(user), "csrfToken": csrf_token}}


@router.post("/recruiter/register", status_code=status.HTTP_201_CREATED)
def recruiter_register(payload: RegisterRequest, request: Request, response: Response, db: Session = Depends(get_db)):
    return register(UserRole.RECRUITER, payload, request, response, db)


@router.post("/applicant/register", status_code=status.HTTP_201_CREATED)
def applicant_register(payload: RegisterRequest, request: Request, response: Response, db: Session = Depends(get_db)):
    return register(UserRole.APPLICANT, payload, request, response, db)


@router.post("/recruiter/login")
def recruiter_login(payload: LoginRequest, request: Request, response: Response, db: Session = Depends(get_db)):
    return login(UserRole.RECRUITER, payload, request, response, db)


@router.post("/applicant/login")
def applicant_login(payload: LoginRequest, request: Request, response: Response, db: Session = Depends(get_db)):
    return login(UserRole.APPLICANT, payload, request, response, db)


@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    session: UserSession = Depends(get_session),
    db: Session = Depends(get_db),
):
    validate_csrf(request, session)
    session.revoked_at = datetime.now(timezone.utc)
    db.commit()
    clear_session_cookies(response)
    return {"data": {"message": "Logged out successfully."}}


@router.get("/me")
def me(user: User = Depends(get_current_user)):
    return {"data": {"user": user_dict(user)}}
