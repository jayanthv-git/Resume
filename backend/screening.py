
import re

SKILLS_LIST = [
    "Python", "Java", "C++", "C", "JavaScript",
    "React", "HTML", "CSS", "SQL", "PostgreSQL",
    "FastAPI", "Flask", "Django", "Machine Learning",
    "Deep Learning", "Artificial Intelligence",
    "NLP", "Data Analysis", "Pandas", "NumPy",
    "TensorFlow", "PyTorch", "Git", "GitHub",
    "AWS", "Docker", "MongoDB", "Excel"
]


def extract_details(resume_text):
    email_match = re.search(
        r'[\w.+-]+@[\w-]+\.[\w.-]+',
        resume_text
    )

    phone_match = re.search(
        r'(?<!\d)(?:\+?\d[\d\s()-]{8,15}\d)(?!\d)',
        resume_text
    )

    email = email_match.group(0) if email_match else None
    phone = phone_match.group(0) if phone_match else None

    skills = []

    for skill in SKILLS_LIST:
        pattern = r'(?<!\w)' + re.escape(skill) + r'(?!\w)'

        if re.search(pattern, resume_text, re.IGNORECASE):
            skills.append(skill)

    lines = [
        line.strip()
        for line in resume_text.splitlines()
        if line.strip()
    ]

    name = lines[0][:150] if lines else "Unknown"

    return {
        "name": name,
        "email": email,
        "phone": phone,
        "skills": skills
    }


def calculate_match(required_skills, candidate_skills):
    required = {skill.lower() for skill in required_skills}
    candidate = {skill.lower() for skill in candidate_skills}

    if not required:
        return {
            "score": 0,
            "matched": [],
            "missing": [],
            "explanation": "No required skills were provided."
        }

    matched = sorted(required & candidate)
    missing = sorted(required - candidate)

    score = round(len(matched) / len(required) * 100, 2)

    return {
        "score": score,
        "matched": matched,
        "missing": missing,
        "explanation": (
            f"Matched {len(matched)} out of "
            f"{len(required)} required skills."
        )
    }
