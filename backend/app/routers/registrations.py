import secrets
from datetime import date
from typing import Any, Dict, List

from fastapi import APIRouter, HTTPException, Query, status
from supabase import Client

from app.config import get_settings
from app.database import get_supabase
from app.models import (
    EVENTS_TABLE,
    REGISTRATION_EVENTS_TABLE,
    REGISTRATIONS_TABLE,
    PaymentStatus,
    normalize_text,
)
from app.schemas import QuotaOut, RegistrationCreate, RegistrationOut

router = APIRouter(prefix="/registrations", tags=["Registrations"])


def _fetch_events_lookup(supabase: Client) -> Dict[str, Dict[str, Any]]:
    """Load events and index them by both lowercase id and lowercase title."""
    res = supabase.table(EVENTS_TABLE).select("*").execute()
    rows = res.data or []
    if not rows:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Events catalog is empty. Run `python -m app.seed` in backend/ first.",
        )

    lookup: Dict[str, Dict[str, Any]] = {}
    for row in rows:
        lookup[row["id"].strip().lower()] = row
        lookup[row["title"].strip().lower()] = row
    return lookup


def _resolve_and_validate_events(
    selected: List[str],
    reg_type: str,
    events_lookup: Dict[str, Dict[str, Any]],
) -> List[Dict[str, Any]]:
    """Resolve event IDs/titles and enforce symposium selection rules."""
    resolved: List[Dict[str, Any]] = []
    seen_ids = set()

    for raw in selected:
        key = raw.strip().lower()
        event = events_lookup.get(key)
        if not event:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"SELECTION ERROR: Unknown event '{raw}'.",
            )
        if event["id"] not in seen_ids:
            seen_ids.add(event["id"])
            resolved.append(event)

    if not resolved:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="SELECTION ERROR: Choose at least one valid event dossier.",
        )

    has_flagship = any(ev.get("is_flagship") for ev in resolved)
    if has_flagship and len(resolved) > 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="RESTRICTION: Flagship events disallow simultaneous event entries.",
        )

    if not has_flagship:
        tech_count = sum(1 for ev in resolved if ev.get("category") == "TECHNICAL")
        non_tech_count = sum(1 for ev in resolved if ev.get("category") == "NON-TECHNICAL")
        if tech_count > 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="SELECTION LIMIT: Maximum 1 Technical event permitted.",
            )
        if non_tech_count > 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="SELECTION LIMIT: Maximum 1 Non-Technical event permitted.",
            )

    if reg_type == "individual" and any(ev.get("requires_team") for ev in resolved):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="PROTOCOL ERROR: Selected flagship or squad event requires team registration.",
        )

    return resolved


def _get_dept_count(supabase: Client, college: str, department: str) -> int:
    res = (
        supabase.table(REGISTRATIONS_TABLE)
        .select("id", count="exact")
        .eq("normalized_college", normalize_text(college))
        .eq("normalized_department", normalize_text(department))
        .limit(1)
        .execute()
    )
    return res.count or 0


def _generate_unique_pass_code(supabase: Client, prefix: str) -> str:
    for _ in range(12):
        digits = 1000 + secrets.randbelow(9000)
        candidate = f"{prefix}-{digits}"
        existing = (
            supabase.table(REGISTRATIONS_TABLE)
            .select("id")
            .eq("pass_code", candidate)
            .limit(1)
            .execute()
        )
        if not existing.data:
            return candidate
    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail="Unable to allocate a unique clearance pass code. Please retry.",
    )


def _serialize_registration(
    row: Dict[str, Any],
    event_rows: List[Dict[str, Any]],
) -> RegistrationOut:
    return RegistrationOut(
        pass_code=row["pass_code"],
        name=row["name"],
        college=row["college"],
        department=row["department"],
        year=row["year"],
        email=row["email"],
        reg_type=row["reg_type"],
        payment_mode=row["payment_mode"],
        payment_status=row["payment_status"],
        selected_events=[ev["title"] for ev in event_rows],
        selected_event_ids=[ev["id"] for ev in event_rows],
        registered_at=str(row["registered_at"]),
    )


@router.get("/quota", response_model=QuotaOut)
def check_department_quota(
    college: str = Query(..., min_length=2),
    department: str = Query(..., min_length=2),
) -> QuotaOut:
    """Return current registration count and remaining quota for a college department."""
    settings = get_settings()
    supabase = get_supabase()
    count = _get_dept_count(supabase, college, department)
    limit = settings.max_dept_quota
    remaining = max(0, limit - count)
    return QuotaOut(
        college=college.strip(),
        department=department.strip(),
        count=count,
        limit=limit,
        remaining=remaining,
        quota_exceeded=count >= limit,
    )


@router.post("", response_model=RegistrationOut, status_code=status.HTTP_201_CREATED)
def create_registration(payload: RegistrationCreate) -> RegistrationOut:
    """Validate rules and department quota, then issue a persistent clearance pass."""
    settings = get_settings()
    supabase = get_supabase()

    events_lookup = _fetch_events_lookup(supabase)
    resolved_events = _resolve_and_validate_events(
        payload.selected_events, payload.reg_type, events_lookup
    )

    current_dept_count = _get_dept_count(supabase, payload.college, payload.department)
    if current_dept_count >= settings.max_dept_quota:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"QUOTA EXCEEDED: {payload.department} at {payload.college} "
                f"has reached the {settings.max_dept_quota}-operative limit."
            ),
        )

    pass_code = _generate_unique_pass_code(supabase, settings.pass_code_prefix)
    payment_status = (
        PaymentStatus.COMPLETED.value
        if payload.payment_mode == "online"
        else PaymentStatus.PENDING_ONSPOT.value
    )

    insert_res = (
        supabase.table(REGISTRATIONS_TABLE)
        .insert(
            {
                "pass_code": pass_code,
                "name": payload.name,
                "college": payload.college,
                "normalized_college": normalize_text(payload.college),
                "department": payload.department,
                "normalized_department": normalize_text(payload.department),
                "year": payload.year,
                "email": str(payload.email),
                "reg_type": payload.reg_type,
                "payment_mode": payload.payment_mode,
                "payment_status": payment_status,
                "registered_at": date.today().isoformat(),
            }
        )
        .execute()
    )

    if not insert_res.data:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to save registration record.",
        )

    created_row = insert_res.data[0]
    reg_id = created_row["id"]

    try:
        join_rows = [
            {"registration_id": reg_id, "event_id": ev["id"]} for ev in resolved_events
        ]
        supabase.table(REGISTRATION_EVENTS_TABLE).insert(join_rows).execute()
    except Exception as exc:
        supabase.table(REGISTRATIONS_TABLE).delete().eq("id", reg_id).execute()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to link selected events: {type(exc).__name__}",
        ) from exc

    return _serialize_registration(created_row, resolved_events)


@router.get("/{pass_code}", response_model=RegistrationOut)
def get_registration_by_pass_code(pass_code: str) -> RegistrationOut:
    """Look up an existing registration by its pass code (e.g. HK-2K27-101)."""
    supabase = get_supabase()
    clean_code = pass_code.strip().upper()

    reg_res = (
        supabase.table(REGISTRATIONS_TABLE)
        .select("*")
        .eq("pass_code", clean_code)
        .limit(1)
        .execute()
    )
    if not reg_res.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="ID NOT FOUND: Verify clearance serial or submit registration.",
        )

    reg_row = reg_res.data[0]
    links_res = (
        supabase.table(REGISTRATION_EVENTS_TABLE)
        .select("event_id")
        .eq("registration_id", reg_row["id"])
        .execute()
    )
    event_ids = [item["event_id"] for item in (links_res.data or [])]

    event_rows: List[Dict[str, Any]] = []
    if event_ids:
        events_res = (
            supabase.table(EVENTS_TABLE)
            .select("*")
            .in_("id", event_ids)
            .execute()
        )
        event_rows = events_res.data or []

    return _serialize_registration(reg_row, event_rows)

