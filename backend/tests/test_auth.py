from sqlalchemy import select

from app.database import SessionLocal
from app.models import Session, User
from app.security import verify_password
from tests.conftest import csrf


def register(client, role="recruiter", email="person@example.com"):
    return client.post(
        f"/api/auth/{role}/register",
        headers=csrf(client),
        json={"full_name": "Test Person", "email": email, "password": "StrongPass123!", "confirm_password": "StrongPass123!", "company": "Example Co"},
    )


def test_registration_hashes_password_restores_session_and_prevents_duplicates(client):
    response = register(client)
    assert response.status_code == 201
    assert response.json()["data"]["user"]["role"] == "RECRUITER"
    assert response.json()["data"]["csrfToken"] == client.cookies.get("talentiq_csrf")
    assert client.get("/api/auth/me").status_code == 200
    with SessionLocal() as db:
        user = db.scalar(select(User).where(User.email == "person@example.com"))
        assert user.password_hash != "StrongPass123!"
        assert verify_password("StrongPass123!", user.password_hash)
    duplicate_client_headers = csrf(client)
    duplicate = client.post(
        "/api/auth/applicant/register",
        headers=duplicate_client_headers,
        json={"full_name": "Other", "email": "person@example.com", "password": "StrongPass123!", "confirm_password": "StrongPass123!"},
    )
    assert duplicate.status_code == 409


def test_login_errors_are_generic_and_logout_revokes_session(client):
    assert register(client, role="applicant", email="applicant@example.com").status_code == 201
    logout = client.post("/api/auth/logout", headers={"X-CSRF-Token": client.cookies.get("talentiq_csrf")})
    assert logout.status_code == 200
    assert client.get("/api/auth/me").status_code == 401
    bad = client.post("/api/auth/applicant/login", headers=csrf(client), json={"email": "missing@example.com", "password": "wrong"})
    assert bad.status_code == 401
    assert bad.json()["error"]["message"] == "Invalid email or password."
    good = client.post("/api/auth/applicant/login", headers=csrf(client), json={"email": "applicant@example.com", "password": "StrongPass123!"})
    assert good.status_code == 200
    session_cookie = client.cookies.get("talentiq_session")
    client.post("/api/auth/logout", headers={"X-CSRF-Token": client.cookies.get("talentiq_csrf")})
    with SessionLocal() as db:
        assert db.scalar(select(Session).where(Session.token_hash.is_not(None))).revoked_at is not None
    assert session_cookie


def test_csrf_is_required_for_state_changes(client):
    response = client.post(
        "/api/auth/recruiter/register",
        json={"full_name": "Test Person", "email": "csrf@example.com", "password": "StrongPass123!", "confirm_password": "StrongPass123!"},
    )
    assert response.status_code == 403
