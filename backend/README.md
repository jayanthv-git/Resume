# TalentIQ backend

FastAPI backend using SQLAlchemy, PostgreSQL, Alembic, bcrypt, private file storage, opaque cookie sessions, and CSRF protection.

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

See the repository root README for database creation, endpoints, authentication, screening integration, production notes, and tests.
