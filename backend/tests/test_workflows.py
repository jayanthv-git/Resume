from io import BytesIO

from docx import Document

from tests.conftest import csrf


def auth(client, role, email):
    response = client.post(
        f"/api/auth/{role}/register",
        headers=csrf(client),
        json={"full_name": f"{role.title()} User", "email": email, "password": "StrongPass123!", "confirm_password": "StrongPass123!", "company": "Example Co"},
    )
    assert response.status_code == 201
    return {"X-CSRF-Token": client.cookies.get("talentiq_csrf")}


def create_job(client, headers):
    response = client.post(
        "/api/jobs",
        headers=headers,
        json={
            "title": "Frontend Developer", "company": "Example Co", "department": "Engineering", "location": "Remote",
            "employment_type": "Full-time", "experience_level": "1-3 years", "salary_min": 50000, "salary_max": 90000,
            "description": "Build accessible React applications with a collaborative product and engineering team.",
            "required_skills": ["React", "JavaScript", "CSS"], "status": "OPEN",
        },
    )
    assert response.status_code == 201
    return response.json()["data"]["job"]["id"]


def test_job_creation_listing_ownership_and_role_restrictions(client):
    headers = auth(client, "recruiter", "owner@example.com")
    job_id = create_job(client, headers)
    assert client.get("/api/jobs").json()["data"]["pagination"]["total"] == 1
    client.post("/api/auth/logout", headers=headers)
    other_headers = auth(client, "recruiter", "other@example.com")
    assert client.get(f"/api/jobs/{job_id}").status_code == 404
    assert client.patch(f"/api/jobs/{job_id}/status", headers=other_headers, json={"status": "CLOSED"}).status_code == 404
    client.post("/api/auth/logout", headers=other_headers)
    applicant_headers = auth(client, "applicant", "viewer@example.com")
    assert client.get("/api/jobs").json()["data"]["pagination"]["total"] == 1
    assert client.post("/api/jobs", headers=applicant_headers, json={}).status_code == 403


def make_docx():
    document = Document()
    document.add_paragraph("Applicant Name")
    document.add_paragraph("React JavaScript CSS developer with 3 years experience. Bachelor degree.")
    output = BytesIO()
    document.save(output)
    return output.getvalue()


def test_resume_application_duplicate_and_screening_authorization(client):
    recruiter_headers = auth(client, "recruiter", "recruiter@example.com")
    job_id = create_job(client, recruiter_headers)
    client.post("/api/auth/logout", headers=recruiter_headers)
    applicant_headers = auth(client, "applicant", "candidate@example.com")
    invalid = client.post("/api/resumes/upload", headers=applicant_headers, files={"file": ("resume.txt", b"hello", "text/plain")})
    assert invalid.status_code == 400
    upload = client.post(
        "/api/resumes/upload", headers=applicant_headers,
        files={"file": ("resume.docx", make_docx(), "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    )
    assert upload.status_code == 201
    resume_id = upload.json()["data"]["resume"]["id"]
    application = client.post(f"/api/jobs/{job_id}/apply", headers=applicant_headers, json={"resume_id": resume_id})
    assert application.status_code == 201
    application_id = application.json()["data"]["application"]["id"]
    assert client.post(f"/api/jobs/{job_id}/apply", headers=applicant_headers, json={"resume_id": resume_id}).status_code == 409
    assert client.post(f"/api/applications/{application_id}/screen", headers=applicant_headers).status_code == 403
    client.post("/api/auth/logout", headers=applicant_headers)
    login = client.post("/api/auth/recruiter/login", headers=csrf(client), json={"email": "recruiter@example.com", "password": "StrongPass123!"})
    assert login.status_code == 200
    recruiter_headers = {"X-CSRF-Token": client.cookies.get("talentiq_csrf")}
    screened = client.post(f"/api/applications/{application_id}/screen", headers=recruiter_headers)
    assert screened.status_code == 200
    result = client.get(f"/api/applications/{application_id}/screening-result").json()["data"]["screeningResult"]
    assert result["screeningStatus"] == "COMPLETED"
    assert result["provider"] == "local-heuristic"
    assert result["overallScore"] > 0
    assert client.patch(f"/api/applications/{application_id}/status", headers=recruiter_headers, json={"status": "SHORTLISTED"}).status_code == 200
