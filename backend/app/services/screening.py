import re
from abc import ABC, abstractmethod
from dataclasses import dataclass

from app.config import get_settings


@dataclass
class ScreeningOutput:
    overall_score: float
    skills_score: float
    experience_score: float
    education_score: float
    matching_skills: list[str]
    missing_skills: list[str]
    explanation: str
    provider: str


class ScreeningProvider(ABC):
    @abstractmethod
    def screen(self, job, resume_text: str) -> ScreeningOutput:
        raise NotImplementedError


class LocalHeuristicProvider(ScreeningProvider):
    """Deterministic development fallback. This is not an AI model."""

    def screen(self, job, resume_text: str) -> ScreeningOutput:
        lowered = resume_text.lower()
        matching = [skill for skill in job.required_skills if re.search(rf"(?<!\w){re.escape(skill.lower())}(?!\w)", lowered)]
        missing = [skill for skill in job.required_skills if skill not in matching]
        skills_score = round((len(matching) / len(job.required_skills)) * 100, 2) if job.required_skills else 0.0

        years = [int(value) for value in re.findall(r"\b(\d{1,2})\+?\s+years?\b", lowered)]
        experience_score = min(max(years, default=0) * 20, 100)
        education_terms = ("bachelor", "master", "phd", "degree", "university", "college")
        education_score = 100.0 if any(term in lowered for term in education_terms) else 50.0
        overall = round(skills_score * 0.7 + experience_score * 0.2 + education_score * 0.1, 2)
        explanation = (
            f"Local development heuristic: matched {len(matching)} of {len(job.required_skills)} required skills. "
            "Experience and education signals are keyword-based and require human recruiter review."
        )
        return ScreeningOutput(overall, skills_score, float(experience_score), education_score, matching, missing, explanation, "local-heuristic")


def get_screening_provider() -> ScreeningProvider:
    provider = get_settings().screening_provider.lower()
    if provider == "local":
        return LocalHeuristicProvider()
    raise RuntimeError(f"Screening provider '{provider}' is not configured. Add a provider adapter before enabling it.")
