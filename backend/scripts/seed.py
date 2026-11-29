from sqlalchemy import select

from app.database import SessionLocal
from app.models import Job, JobStatus, User, UserRole
from app.security import hash_password


def main():
    with SessionLocal() as db:
        if db.scalar(select(User).where(User.email == "recruiter@talentiq.example")):
            print("Demo data already exists.")
            return
        recruiter = User(full_name="Demo Recruiter", email="recruiter@talentiq.example", password_hash=hash_password("DemoPass123!"), role=UserRole.RECRUITER, company="TalentIQ Demo")
        applicant = User(full_name="Demo Applicant", email="applicant@talentiq.example", password_hash=hash_password("DemoPass123!"), role=UserRole.APPLICANT, location="Bengaluru, India")
        db.add_all([recruiter, applicant])
        db.flush()
        db.add(Job(
            title="Frontend Developer", company="TalentIQ Demo", department="Engineering", location="Bengaluru, India",
            employment_type="Full-time", experience_level="1–3 years", salary_min=600000, salary_max=1000000,
            description="Build accessible React interfaces and collaborate with product and backend teams on reliable hiring software.",
            required_skills=["React", "JavaScript", "CSS"], status=JobStatus.OPEN, recruiter_id=recruiter.id,
        ))
        db.commit()
        print("Seeded recruiter@talentiq.example and applicant@talentiq.example (password: DemoPass123!).")


if __name__ == "__main__":
    main()
