from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text

from app.config import get_settings
from app.database import engine
from app.routers import applicants, applications, auth, dashboard, jobs, resumes


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title=settings.app_name, description="Secure backend for the TalentIQ AI Resume Screening System", version="1.0.0")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.frontend_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "X-CSRF-Token"],
    )

    @app.exception_handler(RequestValidationError)
    async def validation_error(_: Request, exc: RequestValidationError):
        errors = [{"field": ".".join(str(part) for part in item["loc"][1:]), "message": item["msg"]} for item in exc.errors()]
        return JSONResponse(status_code=422, content={"error": {"message": "Validation failed.", "details": errors}})

    @app.exception_handler(HTTPException)
    async def http_error(_: Request, exc: HTTPException):
        return JSONResponse(status_code=exc.status_code, content={"error": {"message": str(exc.detail)}})

    @app.exception_handler(Exception)
    async def unexpected_error(_: Request, exc: Exception):
        if settings.environment == "test":
            raise exc
        return JSONResponse(status_code=500, content={"error": {"message": "An unexpected server error occurred."}})

    @app.get("/")
    def root():
        return {"data": {"message": "TalentIQ API is running."}}

    @app.get("/api/health")
    def health():
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return {"data": {"status": "healthy"}}

    for router in (auth.router, dashboard.router, applicants.router, resumes.router, jobs.router, applications.router):
        app.include_router(router, prefix="/api")
    return app


app = create_app()
