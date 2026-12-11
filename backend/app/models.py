import re
from enum import Enum

EVENTS_TABLE = "events"
REGISTRATIONS_TABLE = "registrations"
REGISTRATION_EVENTS_TABLE = "registration_events"


class EventCategory(str, Enum):
    TECHNICAL = "TECHNICAL"
    NON_TECHNICAL = "NON-TECHNICAL"


class RegType(str, Enum):
    INDIVIDUAL = "individual"
    TEAM = "team"


class PaymentMode(str, Enum):
    ONLINE = "online"
    ONSPOT = "onspot"


class PaymentStatus(str, Enum):
    COMPLETED = "COMPLETED"
    PENDING_ONSPOT = "PENDING_ONSPOT"


def normalize_text(value: str) -> str:
    """Trim and collapse internal whitespace to lowercase for consistent quota matching."""
    return re.sub(r"\s+", " ", value.strip().lower())

