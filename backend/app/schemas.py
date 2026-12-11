from typing import List, Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class CamelModel(BaseModel):
    """Base schema supporting both camelCase and snake_case input/output."""

    model_config = ConfigDict(populate_by_name=True)


class EventOut(CamelModel):
    id: str
    case_code: str = Field(alias="caseCode")
    title: str
    codename: str
    category: Literal["TECHNICAL", "NON-TECHNICAL"]
    timing: str
    venue: str
    team_size: str = Field(alias="teamSize")
    prize_pool: str = Field(alias="prizePool")
    short_desc: str = Field(alias="shortDesc")
    is_flagship: bool = Field(alias="isFlagship")
    requires_team: bool = Field(alias="requiresTeam")


class RegistrationCreate(CamelModel):
    name: str = Field(min_length=2, max_length=120)
    college: str = Field(min_length=2, max_length=180)
    department: str = Field(min_length=2, max_length=120)
    year: Literal["UG I", "UG II", "UG III", "UG IV", "PG I", "PG II"]
    email: EmailStr
    reg_type: Literal["individual", "team"] = Field(alias="regType")
    payment_mode: Literal["online", "onspot"] = Field(alias="paymentMode")
    selected_events: List[str] = Field(alias="selectedEvents", min_length=1, max_length=2)

    @field_validator("name", "college", "department", mode="before")
    @classmethod
    def strip_text(cls, value: str) -> str:
        if isinstance(value, str):
            return value.strip()
        return value


class RegistrationOut(CamelModel):
    pass_code: str = Field(alias="passCode")
    name: str
    college: str
    department: str
    year: str
    email: EmailStr
    reg_type: Literal["individual", "team"] = Field(alias="regType")
    payment_mode: Literal["online", "onspot"] = Field(alias="paymentMode")
    payment_status: Literal["COMPLETED", "PENDING_ONSPOT"] = Field(alias="paymentStatus")
    selected_events: List[str] = Field(alias="selectedEvents")
    selected_event_ids: List[str] = Field(alias="selectedEventIds")
    registered_at: str = Field(alias="registeredAt")


class QuotaOut(CamelModel):
    college: str
    department: str
    count: int
    limit: int
    remaining: int
    quota_exceeded: bool = Field(alias="quotaExceeded")


class HealthOut(CamelModel):
    status: str
    app_name: str = Field(alias="appName")
    env: str
    supabase_configured: bool = Field(alias="supabaseConfigured")
    database_connected: bool = Field(alias="databaseConnected")
    detail: Optional[str] = None

