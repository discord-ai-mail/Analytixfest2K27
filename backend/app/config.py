from functools import lru_cache
from pathlib import Path
from typing import List

from dotenv import load_dotenv
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent
ENV_FILE_PATH = BACKEND_DIR / ".env"

# Load variables from backend/.env into process environment before reading settings
load_dotenv(dotenv_path=ENV_FILE_PATH, override=True)


class Settings(BaseSettings):
    """Application settings loaded from backend/.env via python-dotenv and pydantic-settings."""

    app_name: str = Field(default="AnalytixFest 2K27 API", alias="APP_NAME")
    app_env: str = Field(default="development", alias="APP_ENV")
    api_prefix: str = Field(default="/api", alias="API_PREFIX")
    port: int = Field(default=8000, alias="PORT")

    cors_origins_raw: str = Field(
        default="http://localhost:5173,http://127.0.0.1:5173",
        alias="CORS_ORIGINS",
    )

    supabase_url: str = Field(default="", alias="SUPABASE_URL")
    supabase_service_role_key: str = Field(default="", alias="SUPABASE_SERVICE_ROLE_KEY")

    max_dept_quota: int = Field(default=26, alias="MAX_DEPT_QUOTA")
    pass_code_prefix: str = Field(default="HK-2K27", alias="PASS_CODE_PREFIX")

    model_config = SettingsConfigDict(
        env_file=ENV_FILE_PATH,
        env_file_encoding="utf-8",
        populate_by_name=True,
        extra="ignore",
    )

    @property
    def cors_origins(self) -> List[str]:
        """Parse comma-separated CORS origins into a clean list."""
        return [origin.strip() for origin in self.cors_origins_raw.split(",") if origin.strip()]

    @property
    def is_supabase_configured(self) -> bool:
        """Check whether real Supabase credentials are present in .env."""
        url = self.supabase_url.strip()
        key = self.supabase_service_role_key.strip()
        if not url or not key:
            return False
        if "your-project-ref" in url:
            return False
        if "your-supabase-service-role-key" in key:
            return False
        return True


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()

