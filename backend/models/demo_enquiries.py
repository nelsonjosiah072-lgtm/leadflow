from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

DeliveryStatus = Literal["pending", "sending", "accepted", "failed", "unknown"]


class DemoContext(BaseModel):
    authenticated: bool
    email: str | None = None
    email_configured: bool


class DemoEnquiryCreate(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    request_id: str = Field(min_length=16, max_length=64, pattern=r"^[A-Za-z0-9-]+$")
    full_name: str = Field(min_length=2, max_length=120)
    company: str = Field(min_length=2, max_length=160)
    agents: Literal["Just me", "2–5 agents", "6–15 agents", "16–30 agents", "30+ agents"]


class DemoSendRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")


class DemoReceipt(BaseModel):
    id: str
    full_name: str
    email: str
    company: str
    agents: str
    notification_status: DeliveryStatus
    confirmation_status: DeliveryStatus
    can_retry: bool
    message: str