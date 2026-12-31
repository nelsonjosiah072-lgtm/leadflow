from datetime import datetime, timezone
from typing import Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

Stage = Literal["New", "Contacted", "Qualified", "Appointment", "Converted"]
Likelihood = Literal["Hot", "Warm", "Cold"]

class PropertyRequirements(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    currency: Literal["USD"] = "USD"
    budget_min: float | None = Field(default=None, ge=0, le=1_000_000_000_000, multiple_of=0.01, allow_inf_nan=False)
    budget_max: float | None = Field(default=None, ge=0, le=1_000_000_000_000, multiple_of=0.01, allow_inf_nan=False)
    preferred_areas: str = Field(default="", max_length=1500)
    property_type: Literal["not-recorded", "any", "house", "condo", "townhouse", "apartment", "multi-family", "land", "commercial", "other"] = "not-recorded"
    bedrooms_min: int | None = Field(default=None, ge=0, le=100)
    bathrooms_min: float | None = Field(default=None, ge=0, le=100, multiple_of=0.5, allow_inf_nan=False)
    must_haves: str = Field(default="", max_length=2000)
    deal_breakers: str = Field(default="", max_length=2000)

    @model_validator(mode="after")
    def validate_budget_range(self):
        if self.budget_min is not None and self.budget_max is not None and self.budget_min > self.budget_max:
            raise ValueError("Maximum budget must be greater than or equal to minimum budget.")
        return self

class LeadFields(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    stage: Stage = "New"
    notes: str = Field(default="", max_length=5000)
    intent: Literal["unknown", "exploring", "ready", "not-interested"] = "unknown"
    timeframe: Literal["unknown", "soon", "months", "later"] = "unknown"
    financing: Literal["unknown", "ready", "not-ready"] = "unknown"
    engagement: Literal["unknown", "responsive", "no-response"] = "unknown"
    consent: bool = False
    consent_note: str = Field(default="", max_length=1000)
    email_enabled: bool = False
    property_requirements: PropertyRequirements = Field(default_factory=PropertyRequirements)

    @model_validator(mode="after")
    def validate_permission(self):
        if self.consent and len(self.consent_note) < 10:
            raise ValueError("Record when and how this prospect requested contact (at least 10 characters).")
        if self.email_enabled and not self.consent:
            raise ValueError("Email follow-ups need recorded permission for an existing enquiry.")
        return self

class LeadCreate(LeadFields):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr

    @field_validator("email")
    @classmethod
    def reject_fictional(cls, value):
        address = str(value).lower()
        host = address.split("@")[-1]
        if host in {"example.com", "example.org", "example.net"} or host.endswith((".example", ".test", ".invalid")):
            raise ValueError("Fictional demo addresses cannot be added to the live workspace.")
        return address

class LeadUpdate(LeadFields):
    revision: int = Field(ge=1)

class Priority(BaseModel):
    level: Likelihood
    rank: int
    reasons: list[str]

class ContactPriority(BaseModel):
    score: int
    urgency: Literal["overdue", "due-today", "upcoming", "unscheduled", "excluded"]
    reasons: list[str]

class ContactRecord(BaseModel):
    id: str
    kind: Literal["call", "meeting", "email"]
    notes: str
    logged_at: datetime
    scheduled_for: datetime | None = None

    @field_validator("logged_at", "scheduled_for")
    @classmethod
    def utc_dates(cls, value):
        return value.replace(tzinfo=timezone.utc) if value and value.tzinfo is None else value

class ContactLogCreate(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    revision: int = Field(ge=1)
    request_id: str = Field(min_length=16, max_length=64, pattern=r"^[a-zA-Z0-9-]+$")
    kind: Literal["call", "meeting", "email"] = "call"
    notes: str = Field(default="", max_length=2000)
    schedule_next: bool = True
    delay_days: Literal[1, 2, 3, 7] = 2

class NextContactUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    revision: int = Field(ge=1)
    due_at: datetime | None

class SchedulerStatus(BaseModel):
    configured: bool
    last_run_at: datetime | None = None
    last_run_status: str = "Not checked yet"

class CronEnvelope(BaseModel):
    event: Literal["schedule.triggered"]
    schedule_id: str
    run_id: str = Field(min_length=1, max_length=200)
    dispatch_time: datetime
    job_id: str | None = None
    data: None = None

class CronAck(BaseModel):
    accepted: bool = True
    duplicate: bool = False

class LiveLead(LeadFields):
    id: str
    name: str
    email: str
    revision: int
    created_at: datetime
    updated_at: datetime
    priority: Priority
    unsubscribed: bool = False
    last_contact_at: datetime | None = None
    next_contact_at: datetime | None = None
    contact_history: list[ContactRecord] = Field(default_factory=list)
    contact_priority: ContactPriority

    @field_validator("created_at", "updated_at", "last_contact_at", "next_contact_at")
    @classmethod
    def utc_dates(cls, value):
        return value.replace(tzinfo=timezone.utc) if value and value.tzinfo is None else value

class EmailJob(BaseModel):
    id: str
    lead_id: str
    lead_name: str
    stage: Stage
    status: Literal["scheduled", "queued", "sending", "accepted", "failed", "cancelled", "unknown"]
    created_at: datetime
    detail: str
    provider_id: str | None = None
    kind: Literal["stage-change", "scheduled-followup"] = "stage-change"
    due_at: datetime | None = None
    accepted_at: datetime | None = None

    @field_validator("created_at", "due_at", "accepted_at")
    @classmethod
    def utc_date(cls, value):
        return value.replace(tzinfo=timezone.utc) if value and value.tzinfo is None else value

class LiveWorkspace(BaseModel):
    leads: list[LiveLead]
    emails: list[EmailJob]
    email_configured: bool
    reply_to: str
    server_time: datetime
    scheduler: SchedulerStatus

class ActionResult(BaseModel):
    message: str

class UnsubscribeInfo(BaseModel):
    unsubscribed: bool