from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.dependencies import current_recruiter, get_current_user, require_csrf
from app.models import Application, ApplicationStatus, Job, JobStatus, ScreeningStatus, User, UserRole
from app.schemas import JobInput, JobStatusRequest
from app.serializers import job_dict

router = APIRouter(prefix="/jobs", tags=["Jobs"])


def with_relations():
    return select(Job).options(selectinload(Job.applications).selectinload(Application.screening_result))


def serialize(job):
    screened = sum(1 for item in job.applications if item.screening_result and item.screening_result.screening_status == ScreeningStatus.COMPLETED)
    shortlisted = sum(1 for item in job.applications if item.status == ApplicationStatus.SHORTLISTED)
    return job_dict(job, len(job.applications), screened, shortlisted)


def owned_job(db: Session, job_id: str, recruiter: User) -> Job:
    job = db.scalar(with_relations().where(Job.id == job_id, Job.recruiter_id == recruiter.id))
    if not job:
        raise HTTPException(status_code=404, detail="Job not found.")
    return job


@router.post("", status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_csrf)])
def create_job(payload: JobInput, recruiter: User = Depends(current_recruiter), db: Session = Depends(get_db)):
    values = payload.model_dump()
    values["company"] = values["company"] or recruiter.company or "Company"
    job = Job(**values, recruiter_id=recruiter.id)
    db.add(job)
    db.commit()
    db.refresh(job)
    job.applications = []
    return {"data": {"job": serialize(job)}}


@router.get("")
def list_jobs(
    q: str = "",
    status_filter: JobStatus | None = Query(default=None, alias="status"),
    department: str | None = None,
    employment_type: str | None = Query(default=None, alias="employmentType"),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = with_relations()
    if user.role == UserRole.RECRUITER:
        query = query.where(Job.recruiter_id == user.id)
    else:
        query = query.where(Job.status == JobStatus.OPEN)
    if q.strip():
        term = f"%{q.strip()}%"
        query = query.where(or_(Job.title.ilike(term), Job.department.ilike(term), Job.location.ilike(term), Job.company.ilike(term)))
    if status_filter and user.role == UserRole.RECRUITER:
        query = query.where(Job.status == status_filter)
    if department:
        query = query.where(Job.department == department)
    if employment_type:
        query = query.where(Job.employment_type == employment_type)
    jobs = list(db.scalars(query.order_by(Job.created_at.desc())).unique())
    total = len(jobs)
    start = (page - 1) * limit
    return {"data": {"jobs": [serialize(job) for job in jobs[start:start + limit]], "pagination": {"page": page, "limit": limit, "total": total}}}


@router.get("/{job_id}")
def get_job(job_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    job = db.scalar(with_relations().where(Job.id == job_id))
    if not job:
        raise HTTPException(status_code=404, detail="Job not found.")
    if user.role == UserRole.RECRUITER and job.recruiter_id != user.id:
        raise HTTPException(status_code=404, detail="Job not found.")
    if user.role == UserRole.APPLICANT and job.status != JobStatus.OPEN and not any(a.applicant_id == user.id for a in job.applications):
        raise HTTPException(status_code=404, detail="Job not found.")
    return {"data": {"job": serialize(job)}}


@router.put("/{job_id}", dependencies=[Depends(require_csrf)])
def update_job(job_id: str, payload: JobInput, recruiter: User = Depends(current_recruiter), db: Session = Depends(get_db)):
    job = owned_job(db, job_id, recruiter)
    values = payload.model_dump()
    values["company"] = values["company"] or recruiter.company or job.company
    for key, value in values.items():
        setattr(job, key, value)
    db.commit()
    db.refresh(job)
    return {"data": {"job": serialize(job)}}


@router.patch("/{job_id}/status", dependencies=[Depends(require_csrf)])
def update_job_status(job_id: str, payload: JobStatusRequest, recruiter: User = Depends(current_recruiter), db: Session = Depends(get_db)):
    job = owned_job(db, job_id, recruiter)
    job.status = payload.status
    db.commit()
    return {"data": {"job": serialize(job)}}


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_csrf)])
def delete_job(job_id: str, recruiter: User = Depends(current_recruiter), db: Session = Depends(get_db)):
    job = owned_job(db, job_id, recruiter)
    db.delete(job)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
