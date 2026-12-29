from datetime import datetime, timezone
from typing import Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

Stage = Literal["New", "Contacted", "Qualified", "Appointment", "Converted"]
Likelihood = Literal["Highly likely", "Very likely", "Neutral", "Unlikely", "Highly unlikely"]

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

class LiveLead(LeadFields):
    id: str
    name: str
    email: str
    revision: int
    created_at: datetime
    updated_at: datetime
    priority: Priority
    unsubscribed: bool = False

    @field_validator("created_at", "updated_at")
    @classmethod
    def utc_dates(cls, value):
        return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value

class EmailJob(BaseModel):
    id: str
    lead_id: str
    lead_name: str
    stage: Stage
    status: Literal["queued", "sending", "accepted", "failed", "cancelled", "unknown"]
    created_at: datetime
    detail: str
    provider_id: str | None = None

    @field_validator("created_at")
    @classmethod
    def utc_date(cls, value):
        return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value

class LiveWorkspace(BaseModel):
    leads: list[LiveLead]
    emails: list[EmailJob]
    email_configured: bool
    reply_to: str
    server_time: datetime

class ActionResult(BaseModel):
    message: str

class UnsubscribeInfo(BaseModel):
    unsubscribed: bool