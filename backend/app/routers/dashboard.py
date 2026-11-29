from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.dependencies import current_applicant, current_recruiter
from app.models import Application, ApplicationStatus, Job, JobStatus, ScreeningStatus, User
from app.serializers import application_dict, job_dict

router = APIRouter(prefix="/dashboard", tags=["Dashboards"])


@router.get("/recruiter")
def recruiter_dashboard(recruiter: User = Depends(current_recruiter), db: Session = Depends(get_db)):
    jobs = list(db.scalars(
        select(Job).where(Job.recruiter_id == recruiter.id)
        .options(selectinload(Job.applications).selectinload(Application.screening_result))
        .order_by(Job.created_at.desc())
    ))
    applications = list(db.scalars(
        select(Application).join(Application.job).where(Job.recruiter_id == recruiter.id)
        .options(selectinload(Application.job), selectinload(Application.resume), selectinload(Application.applicant), selectinload(Application.screening_result))
        .order_by(Application.applied_at.desc())
    ))
    screened = sum(1 for item in applications if item.screening_result and item.screening_result.screening_status == ScreeningStatus.COMPLETED)
    stats = {
        "activeJobs": sum(1 for job in jobs if job.status == JobStatus.OPEN),
        "resumesScreened": screened,
        "shortlisted": sum(1 for item in applications if item.status == ApplicationStatus.SHORTLISTED),
        "interviews": sum(1 for item in applications if item.status == ApplicationStatus.INTERVIEW),
    }
    recent_jobs = [
        job_dict(
            job,
            len(job.applications),
            sum(1 for item in job.applications if item.screening_result and item.screening_result.screening_status == ScreeningStatus.COMPLETED),
            sum(1 for item in job.applications if item.status == ApplicationStatus.SHORTLISTED),
        )
        for job in jobs[:5]
    ]
    return {"data": {"stats": stats, "recentJobs": recent_jobs, "recentApplications": [application_dict(item, include_candidate=True) for item in applications[:5]]}}


@router.get("/applicant")
def applicant_dashboard(applicant: User = Depends(current_applicant), db: Session = Depends(get_db)):
    applications = list(db.scalars(
        select(Application).where(Application.applicant_id == applicant.id)
        .options(selectinload(Application.job), selectinload(Application.resume), selectinload(Application.screening_result))
        .order_by(Application.applied_at.desc())
    ))
    stats = {
        "applications": len(applications),
        "shortlisted": sum(1 for item in applications if item.status == ApplicationStatus.SHORTLISTED),
        "underReview": sum(1 for item in applications if item.status in (ApplicationStatus.SUBMITTED, ApplicationStatus.UNDER_REVIEW)),
    }
    return {"data": {"stats": stats, "applications": [application_dict(item) for item in applications]}}
