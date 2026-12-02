from functools import lru_cache
import json
from pathlib import Path
from typing import Union

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_DIR = Path(__file__).resolve().parents[1]


class Settings(BaseSettings):
    app_name: str = "TalentIQ API"
    environment: str = "development"
    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/talentiq"
    frontend_origins: Union[list[str], str] = ["http://localhost:5173", "http://127.0.0.1:5173"]
    session_cookie_name: str = "talentiq_session"
    csrf_cookie_name: str = "talentiq_csrf"
    session_ttl_hours: int = 168
    cookie_secure: bool = False
    upload_dir: Path = BACKEND_DIR / "uploads"
    max_upload_bytes: int = 5 * 1024 * 1024
    screening_provider: str = "local"
    login_rate_limit: int = 10
    login_rate_window_seconds: int = 900

    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @field_validator("frontend_origins", mode="after")
    @classmethod
    def parse_origins(cls, value):
        if isinstance(value, str):
            try:
                parsed = json.loads(value)
                if isinstance(parsed, list):
                    return [f"https://{x}" if not (x.startswith("http://") or x.startswith("https://")) else x for x in parsed]
            except Exception:
                pass
            origins = []
            for item in value.split(","):
                item = item.strip()
                if not item:
                    continue
                if not item.startswith("http://") and not item.startswith("https://"):
                    origins.append(f"https://{item}")
                else:
                    origins.append(item)
            return origins
        elif isinstance(value, list):
            return [f"https://{x}" if not (x.startswith("http://") or x.startswith("https://")) else x for x in value]
        return value


@lru_cache
def get_settings() -> Settings:
    return Settings()
