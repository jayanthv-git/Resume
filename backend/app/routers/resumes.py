import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.dependencies import current_applicant, get_current_user, require_csrf
from app.models import Application, Resume, User, UserRole
from app.serializers import resume_dict
from app.services.resumes import extract_text, validate_file

router = APIRouter(prefix="/resumes", tags=["Resumes"])


def can_access_resume(db: Session, user: User, resume: Resume) -> bool:
    if user.role == UserRole.APPLICANT:
        return resume.applicant_id == user.id
    return db.scalar(
        select(Application.id)
        .join(Application.job)
        .where(Application.resume_id == resume.id, Application.job.has(recruiter_id=user.id))
    ) is not None


@router.post("/upload", status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_csrf)])
async def upload_resume(
    file: UploadFile = File(...),
    applicant: User = Depends(current_applicant),
    db: Session = Depends(get_db),
):
    settings = get_settings()
    original_name = Path(file.filename or "resume").name[:255]
    content = await file.read(settings.max_upload_bytes + 1)
    suffix = validate_file(original_name, file.content_type or "", content, settings.max_upload_bytes)
    text = extract_text(content, suffix)
    settings.upload_dir.mkdir(parents=True, exist_ok=True)
    stored_name = f"{uuid.uuid4().hex}{suffix}"
    destination = settings.upload_dir / stored_name
    destination.write_bytes(content)
    resume = Resume(
        applicant_id=applicant.id,
        original_filename=original_name,
        stored_filename=stored_name,
        mime_type=file.content_type or "application/octet-stream",
        file_size=len(content),
        extracted_text=text,
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return {"data": {"resume": resume_dict(resume)}}


@router.get("/{resume_id}")
def download_resume(resume_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    resume = db.get(Resume, resume_id)
    if not resume or not can_access_resume(db, user, resume):
        raise HTTPException(status_code=404, detail="Resume not found.")
    path = get_settings().upload_dir / resume.stored_filename
    if not path.is_file():
        raise HTTPException(status_code=404, detail="Resume file is unavailable.")
    return FileResponse(path, media_type=resume.mime_type, filename=resume.original_filename)


@router.delete("/{resume_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_csrf)])
def delete_resume(resume_id: str, applicant: User = Depends(current_applicant), db: Session = Depends(get_db)):
    resume = db.scalar(select(Resume).where(Resume.id == resume_id, Resume.applicant_id == applicant.id))
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found.")
    if resume.applications:
        raise HTTPException(status_code=409, detail="A resume used by an application cannot be deleted.")
    path = get_settings().upload_dir / resume.stored_filename
    db.delete(resume)
    db.commit()
    path.unlink(missing_ok=True)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
