# TalentIQ — AI Resume Screening System

TalentIQ is a full-stack recruiting application with separate recruiter and applicant portals. Recruiters create and manage jobs, applicants upload resumes and apply, and recruiters review explainable screening results before making a human decision.

## Architecture

- `frontend/` — React 19, Vite, React Router, Vitest, Testing Library
- `backend/` — FastAPI, SQLAlchemy 2, PostgreSQL, Alembic, Pydantic
- Authentication — opaque server-side sessions in secure HTTP-only cookies, CSRF double-submit protection, bcrypt password hashing, role and ownership checks
- Files — private PDF/DOCX storage outside the public frontend with server-authorized downloads
- Screening — provider interface with a deterministic local development heuristic; no external AI provider is bundled or claimed

The project keeps the Python/FastAPI architecture already established by the team. It does not introduce a competing Node backend.

## Prerequisites on macOS

- Python 3.11 or newer
- Node.js 20 or newer
- PostgreSQL 15 or newer

Install PostgreSQL with Homebrew if needed:

```bash
brew install postgresql@16
brew services start postgresql@16
createdb talentiq
```

Homebrew commonly permits a local connection without a password. If your PostgreSQL installation requires one, use your own credential only in `backend/.env`; never commit it.

## Configure and run the backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

For a standard Homebrew database, set this value in `backend/.env`:

```dotenv
DATABASE_URL=postgresql+psycopg://localhost/talentiq
```

Then migrate, optionally seed demo accounts, and start the API:

```bash
alembic upgrade head
python -m scripts.seed
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API documentation is available at [http://localhost:8000/docs](http://localhost:8000/docs).

The optional seed creates `recruiter@talentiq.example` and `applicant@talentiq.example` with password `DemoPass123!`. These credentials are local development data only.

## Configure and run the frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Use `localhost` consistently for both apps so cookie and CSRF behavior matches the supplied configuration.

## Database and migrations

The initial migration creates `users`, hashed `sessions`, recruiter-owned `jobs`, applicant-owned `resumes`, unique applicant/job `applications`, and stateful `screening_results`.

```bash
cd backend
source .venv/bin/activate
alembic current
alembic upgrade head
alembic downgrade -1
alembic revision --autogenerate -m "describe schema change"
```

Uploaded files are stored in `backend/uploads/`, which is ignored by Git except for `.gitkeep`.

## Authentication and security flow

1. The frontend requests `/api/auth/csrf` before an unsafe request.
2. Registration or login validates the role-specific endpoint, rate limit, and CSRF token.
3. Passwords are hashed with bcrypt; plaintext passwords are never stored.
4. The API stores a hash of an opaque session token and returns the token only in an HTTP-only `SameSite=Lax` cookie.
5. Authenticated mutations require a matching CSRF cookie/header and the session's stored CSRF hash.
6. `/api/auth/me` restores the user after refresh.
7. Logout revokes the database session and clears both cookies.
8. Every private query applies role and ownership filters on the server. Frontend guards are only a user-experience layer.

Set `COOKIE_SECURE=true` behind HTTPS in production. Restrict `FRONTEND_ORIGINS` to the production frontend origin.

## REST API

All application endpoints use `/api` and return `{ "data": ... }` or `{ "error": { "message": ... } }`.

### Authentication

- `GET /auth/csrf`
- `POST /auth/recruiter/register`
- `POST /auth/recruiter/login`
- `POST /auth/applicant/register`
- `POST /auth/applicant/login`
- `POST /auth/logout`
- `GET /auth/me`

### Jobs and dashboards

- `GET /jobs` — recruiter-owned jobs or open applicant jobs; supports `q`, `status`, `department`, `employmentType`, `page`, and `limit`
- `POST /jobs`
- `GET /jobs/{jobId}`
- `PUT /jobs/{jobId}`
- `PATCH /jobs/{jobId}/status`
- `DELETE /jobs/{jobId}`
- `GET /dashboard/recruiter`
- `GET /dashboard/applicant`

### Applicants, resumes, and applications

- `GET|PUT /applicants/me`
- `GET /applicants/me/applications`
- `GET /applicants/me/resumes`
- `POST /resumes/upload`
- `GET /resumes/{resumeId}` — authorized private download
- `DELETE /resumes/{resumeId}`
- `POST /jobs/{jobId}/apply`
- `GET /jobs/{jobId}/applications`
- `GET /applications/{applicationId}`
- `PATCH /applications/{applicationId}/status`

### Screening

- `POST /applications/{applicationId}/screen`
- `GET /applications/{applicationId}/screening-result`
- `GET /jobs/{jobId}/results`

## Screening provider integration

`backend/app/services/screening.py` defines `ScreeningProvider.screen(job, resume_text)` and returns `overall_score`, `skills_score`, `experience_score`, `education_score`, `matching_skills`, `missing_skills`, `explanation`, and `provider`.

The included `LocalHeuristicProvider` is a deterministic development fallback, not an AI model. It uses job-skill and resume keyword signals, labels every result `local-heuristic`, and explicitly requires human review.

To connect the team's real engine later:

1. Add a provider class in the screening service.
2. Use the engine's real documented request/response contract and credentials from server environment variables.
3. Validate and normalize its response into `ScreeningOutput`.
4. Add timeout, retry, invalid-response, and failure-state tests.
5. Select it in `get_screening_provider`; do not invent an endpoint or model name.

## Tests and production builds

Backend:

```bash
cd backend
source .venv/bin/activate
pytest -q
python -m compileall -q app tests scripts
```

Frontend:

```bash
cd frontend
npm run lint
npm test
npm run build
```

Backend tests cover registration/login, bcrypt hashes, duplicate emails, CSRF, logout/session revocation, protected access, role restrictions, job ownership/listing, upload validation, application creation, duplicate applications, recruiter-only screening, result retrieval, and status updates. Frontend tests cover protected redirects, login, dashboard loading, and applicant upload/application behavior.

## Production notes

- The production frontend is the Vercel project at `https://resume-peach-xi-90.vercel.app`; configure its root directory as `frontend`.
- `render.yaml` provisions only the FastAPI backend and its PostgreSQL database. After the first Render deployment, set Vercel's `VITE_API_URL` to the backend's public `https://...onrender.com` URL and redeploy the frontend.
- The backend CORS allowlist and cross-site cookie settings are already scoped to the production Vercel origin. Keep `COOKIE_SECURE=true` and `COOKIE_SAMESITE=none` while the frontend and API use different sites.
- Run Alembic migrations as a release step before starting the API.
- Serve `frontend/dist/` from a static host and set `VITE_API_URL` at build time.
- Use HTTPS, `COOKIE_SECURE=true`, a fixed production origin, managed PostgreSQL, and durable private object storage.
- Run uploaded files through an antivirus/content-disarm service before production use.
- Move screening to a background queue when the real provider is slow or high-volume.
- Replace the in-memory auth rate limiter with Redis/Valkey for multi-instance deployment.

## Known limitations

- The repository does not yet contain the team's real AI engine or provider contract. Only the labeled local heuristic is available.
- Screening runs synchronously in the current API process.
- Local uploads use the server filesystem and are unsuitable for horizontally scaled production deployments.
- Password reset, email verification, recruiter invitations, and account deletion are not included in the requested route set.
