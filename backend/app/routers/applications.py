from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.dependencies import current_applicant, current_recruiter, get_current_user, require_csrf
from app.models import Application, Job, JobStatus, Resume, ScreeningResult, ScreeningStatus, User, UserRole
from app.schemas import ApplicationStatusRequest, ApplyRequest
from app.serializers import application_dict, screening_dict
from app.services.screening import get_screening_provider

router = APIRouter(tags=["Applications and screening"])


def application_query():
    return select(Application).options(
        selectinload(Application.job),
        selectinload(Application.resume),
        selectinload(Application.applicant),
        selectinload(Application.screening_result),
    )


def get_application(db: Session, application_id: str) -> Application:
    application = db.scalar(application_query().where(Application.id == application_id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found.")
    return application


def authorize(application: Application, user: User):
    if user.role == UserRole.APPLICANT and application.applicant_id != user.id:
        raise HTTPException(status_code=404, detail="Application not found.")
    if user.role == UserRole.RECRUITER and application.job.recruiter_id != user.id:
        raise HTTPException(status_code=404, detail="Application not found.")


@router.post("/jobs/{job_id}/apply", status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_csrf)])
def apply(job_id: str, payload: ApplyRequest, applicant: User = Depends(current_applicant), db: Session = Depends(get_db)):
    job = db.get(Job, job_id)
    if not job or job.status != JobStatus.OPEN:
        raise HTTPException(status_code=404, detail="Open job not found.")
    resume = db.scalar(select(Resume).where(Resume.id == payload.resume_id, Resume.applicant_id == applicant.id))
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found.")
    application = Application(applicant_id=applicant.id, job_id=job.id, resume_id=resume.id)
    db.add(application)
    try:
        db.flush()
        db.add(ScreeningResult(application_id=application.id, screening_status=ScreeningStatus.PENDING))
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="You have already applied to this job.")
    application = get_application(db, application.id)
    return {"data": {"application": application_dict(application)}}


@router.get("/jobs/{job_id}/applications")
def job_applications(job_id: str, recruiter: User = Depends(current_recruiter), db: Session = Depends(get_db)):
    job = db.scalar(select(Job).where(Job.id == job_id, Job.recruiter_id == recruiter.id))
    if not job:
        raise HTTPException(status_code=404, detail="Job not found.")
    applications = db.scalars(application_query().where(Application.job_id == job_id).order_by(Application.applied_at.desc()))
    return {"data": {"applications": [application_dict(item, include_candidate=True) for item in applications]}}


@router.get("/applications/{application_id}")
def application_details(application_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    application = get_application(db, application_id)
    authorize(application, user)
    return {"data": {"application": application_dict(application, include_candidate=user.role == UserRole.RECRUITER)}}


@router.patch("/applications/{application_id}/status", dependencies=[Depends(require_csrf)])
def update_status(application_id: str, payload: ApplicationStatusRequest, recruiter: User = Depends(current_recruiter), db: Session = Depends(get_db)):
    application = get_application(db, application_id)
    authorize(application, recruiter)
    application.status = payload.status
    db.commit()
    return {"data": {"application": application_dict(application, include_candidate=True)}}


@router.post("/applications/{application_id}/screen", dependencies=[Depends(require_csrf)])
def screen_application(application_id: str, recruiter: User = Depends(current_recruiter), db: Session = Depends(get_db)):
    application = get_application(db, application_id)
    authorize(application, recruiter)
    result = application.screening_result or ScreeningResult(application_id=application.id)
    result.screening_status = ScreeningStatus.PROCESSING
    result.error_message = None
    db.add(result)
    db.commit()
    try:
        output = get_screening_provider().screen(application.job, application.resume.extracted_text)
        result.overall_score = output.overall_score
        result.skills_score = output.skills_score
        result.experience_score = output.experience_score
        result.education_score = output.education_score
        result.matching_skills = output.matching_skills
        result.missing_skills = output.missing_skills
        result.explanation = output.explanation
        result.provider = output.provider
        result.screening_status = ScreeningStatus.COMPLETED
    except Exception as exc:
        result.screening_status = ScreeningStatus.FAILED
        result.error_message = str(exc)[:1000]
        db.commit()
        raise HTTPException(status_code=502, detail="Screening could not be completed.") from exc
    db.commit()
    db.refresh(result)
    return {"data": {"screeningResult": screening_dict(result)}}


@router.get("/applications/{application_id}/screening-result")
def screening_result(application_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    application = get_application(db, application_id)
    authorize(application, user)
    if not application.screening_result:
        raise HTTPException(status_code=404, detail="Screening result not found.")
    return {"data": {"screeningResult": screening_dict(application.screening_result)}}


@router.get("/jobs/{job_id}/results")
def job_results(job_id: str, recruiter: User = Depends(current_recruiter), db: Session = Depends(get_db)):
    job = db.scalar(select(Job).where(Job.id == job_id, Job.recruiter_id == recruiter.id))
    if not job:
        raise HTTPException(status_code=404, detail="Job not found.")
    applications = list(db.scalars(application_query().where(Application.job_id == job_id)))
    applications.sort(key=lambda item: item.screening_result.overall_score if item.screening_result and item.screening_result.overall_score is not None else -1, reverse=True)
    return {"data": {"jobId": job_id, "applications": [application_dict(item, include_candidate=True) for item in applications]}}
