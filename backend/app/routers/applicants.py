from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.dependencies import current_applicant, require_csrf
from app.models import Application, Resume, User
from app.schemas import ApplicantUpdate
from app.serializers import application_dict, resume_dict, user_dict

router = APIRouter(prefix="/applicants/me", tags=["Applicants"])


@router.get("")
def get_profile(applicant: User = Depends(current_applicant)):
    return {"data": {"applicant": user_dict(applicant)}}


@router.put("", dependencies=[Depends(require_csrf)])
def update_profile(payload: ApplicantUpdate, applicant: User = Depends(current_applicant), db: Session = Depends(get_db)):
    for key, value in payload.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(applicant, key, value.strip() if isinstance(value, str) else value)
    db.commit()
    db.refresh(applicant)
    return {"data": {"applicant": user_dict(applicant)}}


@router.get("/applications")
def my_applications(applicant: User = Depends(current_applicant), db: Session = Depends(get_db)):
    query = (
        select(Application)
        .where(Application.applicant_id == applicant.id)
        .options(selectinload(Application.job), selectinload(Application.resume), selectinload(Application.screening_result))
        .order_by(Application.applied_at.desc())
    )
    return {"data": {"applications": [application_dict(item) for item in db.scalars(query)]}}


@router.get("/resumes")
def my_resumes(applicant: User = Depends(current_applicant), db: Session = Depends(get_db)):
    resumes = db.scalars(select(Resume).where(Resume.applicant_id == applicant.id).order_by(Resume.created_at.desc()))
    return {"data": {"resumes": [resume_dict(item) for item in resumes]}}
