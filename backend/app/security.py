import hashlib
import hmac
import secrets
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone
from threading import Lock

import bcrypt
from fastapi import HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.models import Session as UserSession, User


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt(rounds=12)).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))
    except (ValueError, TypeError):
        return False


def digest(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def create_session(db: Session, user: User, request: Request, response: Response):
    settings = get_settings()
    token = secrets.token_urlsafe(48)
    csrf_token = secrets.token_urlsafe(32)
    record = UserSession(
        user_id=user.id,
        token_hash=digest(token),
        csrf_hash=digest(csrf_token),
        expires_at=datetime.now(timezone.utc) + timedelta(hours=settings.session_ttl_hours),
        user_agent=(request.headers.get("user-agent") or "")[:300],
    )
    db.add(record)
    db.commit()
    cookie_options = {
        "secure": settings.cookie_secure,
        "samesite": settings.cookie_samesite,
        "max_age": settings.session_ttl_hours * 3600,
        "path": "/",
    }
    response.set_cookie(settings.session_cookie_name, token, httponly=True, **cookie_options)
    response.set_cookie(settings.csrf_cookie_name, csrf_token, httponly=False, **cookie_options)
    return csrf_token


def clear_session_cookies(response: Response):
    settings = get_settings()
    cookie_options = {"path": "/", "secure": settings.cookie_secure, "samesite": settings.cookie_samesite}
    response.delete_cookie(settings.session_cookie_name, **cookie_options)
    response.delete_cookie(settings.csrf_cookie_name, **cookie_options)


def resolve_session(db: Session, request: Request) -> UserSession | None:
    settings = get_settings()
    token = request.cookies.get(settings.session_cookie_name)
    if not token:
        return None
    record = db.scalar(select(UserSession).where(UserSession.token_hash == digest(token)))
    if not record or record.revoked_at:
        return None
    expires_at = record.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    return record if expires_at > datetime.now(timezone.utc) else None


def validate_csrf(request: Request, session: UserSession | None = None):
    settings = get_settings()
    cookie_token = request.cookies.get(settings.csrf_cookie_name, "")
    header_token = request.headers.get("x-csrf-token", "")
    if not cookie_token or not header_token or not hmac.compare_digest(cookie_token, header_token):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid CSRF token.")
    if session and not hmac.compare_digest(digest(cookie_token), session.csrf_hash):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid CSRF token.")


class RateLimiter:
    def __init__(self):
        self.events = defaultdict(deque)
        self.lock = Lock()

    def check(self, key: str, limit: int, window_seconds: int):
        now = datetime.now(timezone.utc).timestamp()
        with self.lock:
            queue = self.events[key]
            while queue and queue[0] <= now - window_seconds:
                queue.popleft()
            if len(queue) >= limit:
                raise HTTPException(status_code=429, detail="Too many attempts. Please try again later.")
            queue.append(now)


auth_rate_limiter = RateLimiter()
