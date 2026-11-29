from fastapi import Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Session as UserSession, User, UserRole
from app.security import resolve_session, validate_csrf


def get_session(request: Request, db: Session = Depends(get_db)) -> UserSession:
    session = resolve_session(db, request)
    if not session:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required.")
    return session


def get_current_user(session: UserSession = Depends(get_session), db: Session = Depends(get_db)) -> User:
    user = db.get(User, session.user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required.")
    return user


def require_role(role: UserRole):
    def dependency(user: User = Depends(get_current_user)) -> User:
        if user.role != role:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not have access to this resource.")
        return user
    return dependency


def require_csrf(request: Request, session: UserSession = Depends(get_session)) -> None:
    validate_csrf(request, session)


current_recruiter = require_role(UserRole.RECRUITER)
current_applicant = require_role(UserRole.APPLICANT)
