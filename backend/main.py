
from io import BytesIO
from typing import Optional

import fitz
from docx import Document

from fastapi import (
    FastAPI,
    HTTPException,
    UploadFile,
    File,
    Form,
    Depends
)
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session

from database import get_db
from screening import extract_details, calculate_match


app = FastAPI(
    title="TalentIQ API",
    description="AI Resume Screening System",
    version="1.0.0"
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Job creation request format
class JobCreate(BaseModel):
    title: str
    company: str
    department: str
    location: str
    employment_type: str
    experience_level: str
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    description: str
    required_skills: list[str]


# Home endpoint
@app.get("/")
def home():
    return {
        "message": "Welcome to TalentIQ API",
        "status": "Running"
    }


# Database health check
@app.get("/health/db")
def database_health(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))

        return {
            "database": "Connected",
            "status": "Healthy"
        }

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


# Create a new job
@app.post("/jobs")
def create_job(
    job: JobCreate,
    db: Session = Depends(get_db)
):
    try:
        if (
            job.salary_min is not None
            and job.salary_max is not None
            and job.salary_min > job.salary_max
        ):
            raise HTTPException(
                status_code=400,
                detail="Minimum salary cannot exceed maximum salary."
            )

        result = db.execute(
            text("""
                INSERT INTO jobs (
                    title,
                    company,
                    department,
                    location,
                    employment_type,
                    experience_level,
                    salary_min,
                    salary_max,
                    description,
                    required_skills
                )
                VALUES (
                    :title,
                    :company,
                    :department,
                    :location,
                    :employment_type,
                    :experience_level,
                    :salary_min,
                    :salary_max,
                    :description,
                    :required_skills
                )
                RETURNING
                    id,
                    title,
                    company,
                    department,
                    location,
                    employment_type,
                    experience_level,
                    salary_min,
                    salary_max,
                    description,
                    required_skills,
                    created_at
            """),
            {
                "title": job.title,
                "company": job.company,
                "department": job.department,
                "location": job.location,
                "employment_type": job.employment_type,
                "experience_level": job.experience_level,
                "salary_min": job.salary_min,
                "salary_max": job.salary_max,
                "description": job.description,
                "required_skills": job.required_skills
            }
        )

        saved_job = result.mappings().one()
        db.commit()

        return {
            "message": "Job created successfully",
            "job": dict(saved_job)
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception as error:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(error))


# Get all jobs
@app.get("/jobs")
def get_jobs(db: Session = Depends(get_db)):
    try:
        jobs = db.execute(
            text("""
                SELECT
                    id,
                    title,
                    company,
                    department,
                    location,
                    employment_type,
                    experience_level,
                    salary_min,
                    salary_max,
                    description,
                    required_skills,
                    created_at
                FROM jobs
                ORDER BY created_at DESC
            """)
        ).mappings().all()

        return {
            "total_jobs": len(jobs),
            "jobs": [dict(job) for job in jobs]
        }

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


# Get one job by ID
@app.get("/jobs/{job_id}")
def get_job(
    job_id: int,
    db: Session = Depends(get_db)
):
    job = db.execute(
        text("""
            SELECT
                id,
                title,
                company,
                department,
                location,
                employment_type,
                experience_level,
                salary_min,
                salary_max,
                description,
                required_skills,
                created_at
            FROM jobs
            WHERE id = :job_id
        """),
        {"job_id": job_id}
    ).mappings().first()

    if not job:
        raise HTTPException(status_code=404, detail="Job not found.")

    return dict(job)


# Upload and process resume
@app.post("/resumes/upload")
async def upload_resume(
    job_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    filename = file.filename or ""

    if not filename.lower().endswith((".pdf", ".docx")):
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are supported."
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="File size must be below 5 MB."
        )

    try:
        if filename.lower().endswith(".pdf"):
            pdf = fitz.open(
                stream=content,
                filetype="pdf"
            )

            resume_text = "\n".join(
                page.get_text() for page in pdf
            )

            pdf.close()

        else:
            document = Document(BytesIO(content))

            resume_text = "\n".join(
                paragraph.text
                for paragraph in document.paragraphs
            )

        if not resume_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text found in resume."
            )

        details = extract_details(resume_text)

        job = db.execute(
            text("""
                SELECT id
                FROM jobs
                WHERE id = :job_id
            """),
            {"job_id": job_id}
        ).first()

        if not job:
            raise HTTPException(
                status_code=404,
                detail="Job not found."
            )

        candidate_result = db.execute(
            text("""
                INSERT INTO candidates
                (name, email, phone, skills)
                VALUES (:name, :email, :phone, :skills)
                RETURNING id
            """),
            {
                "name": details["name"],
                "email": details["email"],
                "phone": details["phone"],
                "skills": details["skills"]
            }
        )

        candidate_id = candidate_result.scalar_one()

        application_result = db.execute(
            text("""
                INSERT INTO applications (
                    job_id,
                    candidate_id,
                    resume_filename,
                    resume_text
                )
                VALUES (
                    :job_id,
                    :candidate_id,
                    :filename,
                    :resume_text
                )
                RETURNING id
            """),
            {
                "job_id": job_id,
                "candidate_id": candidate_id,
                "filename": filename,
                "resume_text": resume_text
            }
        )

        application_id = application_result.scalar_one()

        db.commit()

        return {
            "message": "Resume uploaded successfully",
            "application_id": application_id,
            "candidate": details
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception as error:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Resume processing failed: {str(error)}"
        )


# Run resume screening for a job
@app.post("/screening/{job_id}")
def run_screening(
    job_id: int,
    db: Session = Depends(get_db)
):
    try:
        job = db.execute(
            text("""
                SELECT id, required_skills
                FROM jobs
                WHERE id = :job_id
            """),
            {"job_id": job_id}
        ).mappings().first()

        if not job:
            raise HTTPException(
                status_code=404,
                detail="Job not found."
            )

        required_skills = job["required_skills"] or []

        applications = db.execute(
            text("""
                SELECT
                    applications.id AS application_id,
                    candidates.skills AS candidate_skills
                FROM applications
                JOIN candidates
                    ON candidates.id = applications.candidate_id
                WHERE applications.job_id = :job_id
            """),
            {"job_id": job_id}
        ).mappings().all()

        results = []

        for application in applications:
            candidate_skills = application["candidate_skills"] or []

            match = calculate_match(
                required_skills,
                candidate_skills
            )

            db.execute(
                text("""
                    INSERT INTO screening_results (
                        application_id,
                        match_score,
                        matched_skills,
                        missing_skills,
                        explanation
                    )
                    VALUES (
                        :application_id,
                        :score,
                        :matched,
                        :missing,
                        :explanation
                    )
                    ON CONFLICT (application_id)
                    DO UPDATE SET
                        match_score = EXCLUDED.match_score,
                        matched_skills = EXCLUDED.matched_skills,
                        missing_skills = EXCLUDED.missing_skills,
                        explanation = EXCLUDED.explanation,
                        created_at = NOW()
                """),
                {
                    "application_id": application["application_id"],
                    "score": match["score"],
                    "matched": match["matched"],
                    "missing": match["missing"],
                    "explanation": match["explanation"]
                }
            )

            results.append({
                "application_id": application["application_id"],
                **match
            })

        db.commit()

        return {
            "message": "Screening completed successfully",
            "job_id": job_id,
            "total_candidates": len(results),
            "results": results
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception as error:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# Get ranked candidates for a job
@app.get("/screening/{job_id}/results")
def get_screening_results(
    job_id: int,
    db: Session = Depends(get_db)
):
    try:
        results = db.execute(
            text("""
                SELECT
                    candidates.id AS candidate_id,
                    candidates.name,
                    candidates.email,
                    candidates.skills,
                    applications.id AS application_id,
                    screening_results.match_score,
                    screening_results.matched_skills,
                    screening_results.missing_skills,
                    screening_results.explanation
                FROM applications
                JOIN candidates
                    ON candidates.id = applications.candidate_id
                JOIN screening_results
                    ON screening_results.application_id = applications.id
                WHERE applications.job_id = :job_id
                ORDER BY screening_results.match_score DESC
            """),
            {"job_id": job_id}
        ).mappings().all()

        return {
            "job_id": job_id,
            "total_candidates": len(results),
            "ranked_candidates": [
                dict(row) for row in results
            ]
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
