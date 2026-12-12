from fastapi import APIRouter

from app.config import get_settings
from app.database import get_supabase
from app.models import EVENTS_TABLE
from app.schemas import HealthOut

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthOut)
def health_check() -> HealthOut:
    """Report API status and Supabase connectivity without exposing secrets."""
    settings = get_settings()

    if not settings.is_supabase_configured:
        return HealthOut(
            status="degraded",
            app_name=settings.app_name,
            env=settings.app_env,
            supabase_configured=False,
            database_connected=False,
            detail="Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env",
        )

    try:
        supabase = get_supabase()
        supabase.table(EVENTS_TABLE).select("id").limit(1).execute()
        return HealthOut(
            status="ok",
            app_name=settings.app_name,
            env=settings.app_env,
            supabase_configured=True,
            database_connected=True,
        )
    except Exception as exc:
        return HealthOut(
            status="degraded",
            app_name=settings.app_name,
            env=settings.app_env,
            supabase_configured=True,
            database_connected=False,
            detail=f"Supabase connection error: {type(exc).__name__}",
        )

