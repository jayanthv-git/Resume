import os
import shutil
from pathlib import Path

os.environ["DATABASE_URL"] = "sqlite:///./test-talentiq.db"
os.environ["ENVIRONMENT"] = "test"
os.environ["UPLOAD_DIR"] = "./test-uploads"
os.environ["COOKIE_SECURE"] = "false"

import pytest
from fastapi.testclient import TestClient

from app.database import Base, engine
from app.main import app


@pytest.fixture(autouse=True)
def clean_database():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    upload_dir = Path("test-uploads")
    shutil.rmtree(upload_dir, ignore_errors=True)
    yield
    shutil.rmtree(upload_dir, ignore_errors=True)


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


def csrf(client):
    response = client.get("/api/auth/csrf")
    assert response.status_code == 200
    return {"X-CSRF-Token": client.cookies.get("talentiq_csrf")}


@pytest.fixture
def csrf_headers(client):
    return csrf(client)
