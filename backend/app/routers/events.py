from typing import List, Optional

from fastapi import APIRouter, HTTPException, Query, status

from app.database import get_supabase
from app.models import EVENTS_TABLE
from app.schemas import EventOut

router = APIRouter(prefix="/events", tags=["Events"])


@router.get("", response_model=List[EventOut])
def list_events(
    category: Optional[str] = Query(default=None, pattern="^(TECHNICAL|NON-TECHNICAL)$"),
) -> List[EventOut]:
    """Return symposium events from Supabase, optionally filtered by category."""
    supabase = get_supabase()
    query = supabase.table(EVENTS_TABLE).select("*").order("is_flagship", desc=True).order("title")
    if category:
        query = query.eq("category", category)

    result = query.execute()
    rows = result.data or []
    return [EventOut.model_validate(row) for row in rows]


@router.get("/{event_id}", response_model=EventOut)
def get_event(event_id: str) -> EventOut:
    """Return a single event by its slug ID."""
    supabase = get_supabase()
    result = supabase.table(EVENTS_TABLE).select("*").eq("id", event_id).limit(1).execute()
    if not result.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Event '{event_id}' not found.",
        )
    return EventOut.model_validate(result.data[0])

