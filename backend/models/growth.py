from datetime import date, datetime, timezone
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from lib.dates import today_iso

MILESTONES = (
    ("offer-submitted", "Offer submitted"),
    ("offer-accepted", "Offer accepted"),
    ("earnest-money", "Earnest money deposited"),
    ("inspection-scheduled", "Inspection scheduled"),
    ("inspection-completed", "Inspection completed"),
    ("financing-approved", "Financing approved"),
    ("appraisal-completed", "Appraisal completed"),
    ("title-completed", "Title work completed"),
    ("walkthrough-completed", "Final walkthrough completed"),
    ("closing-scheduled", "Closing scheduled"),
    ("closing-completed", "Closing completed"),
)
Money = Annotated[int, Field(strict=True, ge=0, le=1_000_000_000_000)]


class SourceCreate(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    name: str = Field(min_length=2, max_length=80)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value):
        return " ".join(value.split())


class SourceUpdate(SourceCreate):
    revision: int = Field(ge=1, strict=True)


class LeadSource(BaseModel):
    id: str
    name: str
    revision: int


class SpendUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    month: str = Field(pattern=r"^\d{4}-(0[1-9]|1[0-2])$")
    amount_cents: Money
    revision: int = Field(ge=0, strict=True)

    @field_validator("month")
    @classmethod
    def valid_month(cls, value):
        parsed = date.fromisoformat(value + "-01")
        if not 1900 <= parsed.year <= 2100:
            raise ValueError("Choose a reporting month between 1900 and 2100.")
        return value


class SourceSpend(BaseModel):
    source_id: str
    month: str
    amount_cents: int
    revision: int
    currency: Literal["USD"] = "USD"


class DealTaskInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    key: str
    completed: bool = False
    due_date: date | None = None


class DealTask(DealTaskInput):
    title: str
    completed_at: datetime | None = None

    @field_validator("completed_at")
    @classmethod
    def utc(cls, value):
        return value.replace(tzinfo=timezone.utc) if value and value.tzinfo is None else value


class DealUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    revision: int = Field(ge=0, strict=True)
    source_id: str | None = Field(default=None, max_length=100)
    tasks: list[DealTaskInput] = Field(min_length=11, max_length=11)
    closing_date: date | None = None
    commission_cents: Money | None = None
    notes: str = Field(default="", max_length=3000)

    @model_validator(mode="after")
    def validate_closing(self):
        if {task.key for task in self.tasks} != {key for key, _ in MILESTONES}:
            raise ValueError("Include each of the eleven checklist milestones exactly once.")
        closed = next(task.completed for task in self.tasks if task.key == "closing-completed")
        if closed and not self.closing_date:
            raise ValueError("Record the actual closing date when Closing completed is checked.")
        if not closed and (self.closing_date is not None or self.commission_cents is not None):
            raise ValueError("Actual closing date and earned commission belong to completed closings only.")
        if self.closing_date and self.closing_date > date.fromisoformat(today_iso()):
            raise ValueError("An actual closing date cannot be in the future.")
        return self


class DealDetail(BaseModel):
    lead_id: str
    revision: int
    source_id: str | None = None
    tasks: list[DealTask]
    closing_date: date | None = None
    commission_cents: int | None = None
    notes: str = ""
    updated_at: datetime | None = None

    @field_validator("updated_at")
    @classmethod
    def utc(cls, value):
        return value.replace(tzinfo=timezone.utc) if value and value.tzinfo is None else value


class DealSummary(BaseModel):
    lead_id: str
    source_id: str | None
    completed_count: int
    closing_completed: bool
    next_due_date: date | None
    overdue_count: int


class DealWorkspace(BaseModel):
    sources: list[LeadSource]
    deals: list[DealSummary]
    server_today: str
    has_company: bool


class RoiRow(BaseModel):
    source_id: str | None
    source_name: str
    source_revision: int
    closed_deals: int
    commission_cents: int
    missing_commission: int
    spend_cents: int | None
    spend_revision: int
    net_cents: int | None
    roi_percent: float | None


class RoiReport(BaseModel):
    month: str
    server_today: str
    currency: Literal["USD"] = "USD"
    rows: list[RoiRow]
    closed_deals: int
    commission_cents: int
    spend_cents: int
    missing_commission: int
    missing_spend: int
    unattributed_closed: int
    net_cents: int | None
    roi_percent: float | None