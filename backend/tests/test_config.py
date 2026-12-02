from app.config import Settings


def test_render_postgres_url_uses_installed_psycopg_driver():
    settings = Settings(database_url="postgresql://user:password@host/database", _env_file=None)

    assert settings.database_url == "postgresql+psycopg://user:password@host/database"


def test_cross_site_cookie_configuration_is_supported():
    settings = Settings(cookie_secure=True, cookie_samesite="none", _env_file=None)

    assert settings.cookie_secure is True
    assert settings.cookie_samesite == "none"
