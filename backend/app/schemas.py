from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

from app.models import ApplicationStatus, JobStatus, UserRole


class UserPublic(BaseModel):
    id: str
    full_name: str
    email: EmailStr
    role: UserRole
    company: str | None = None
    phone: str | None = None
    location: str | None = None
    headline: str | None = None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    confirm_password: str = Field(min_length=8, max_length=128)
    company: str | None = Field(default=None, max_length=160)

    @model_validator(mode="after")
    def passwords_match(self):
        if self.password != self.confirm_password:
            raise ValueError("Passwords do not match.")
        return self


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class JobInput(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    company: str | None = Field(default=None, max_length=160)
    department: str = Field(min_length=2, max_length=120)
    location: str = Field(min_length=2, max_length=160)
    employment_type: str = Field(min_length=2, max_length=80)
    experience_level: str = Field(min_length=2, max_length=80)
    salary_min: float | None = Field(default=None, ge=0)
    salary_max: float | None = Field(default=None, ge=0)
    description: str = Field(min_length=20, max_length=20000)
    required_skills: list[str] = Field(min_length=1, max_length=50)
    status: JobStatus = JobStatus.OPEN

    @field_validator("required_skills")
    @classmethod
    def clean_skills(cls, value):
        cleaned = list(dict.fromkeys(skill.strip() for skill in value if skill.strip()))
        if not cleaned:
            raise ValueError("At least one required skill is needed.")
        return cleaned

    @model_validator(mode="after")
    def salaries_are_ordered(self):
        if self.salary_min is not None and self.salary_max is not None and self.salary_min > self.salary_max:
            raise ValueError("Minimum salary cannot exceed maximum salary.")
        return self


class JobStatusRequest(BaseModel):
    status: JobStatus


class ApplyRequest(BaseModel):
    resume_id: str


class ApplicationStatusRequest(BaseModel):
    status: ApplicationStatus


class ApplicantUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=120)
    phone: str | None = Field(default=None, max_length=40)
    location: str | None = Field(default=None, max_length=160)
    headline: str | None = Field(default=None, max_length=200)
