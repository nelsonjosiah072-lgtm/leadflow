from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field
from models.live_leads import Likelihood, Stage


class CompanyCreate(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    name: str = Field(min_length=2, max_length=120)
    share_existing_leads: Literal[True]


class CompanyInfo(BaseModel):
    id: str
    name: str


class CompanyMember(BaseModel):
    user_id: str
    name: str
    email: str
    role: Literal["manager", "agent"]
    status: Literal["active", "suspended"]
    company_id: str | None = None
    revision: int


class CompanyInvitation(BaseModel):
    id: str
    company_name: str
    email: str
    status: Literal["pending", "accepted", "revoked", "expired"]
    expires_at: datetime
    inviter_email: str = ""


class CompanyState(BaseModel):
    member: CompanyMember
    company: CompanyInfo | None = None
    invitations: list[CompanyInvitation]
    server_time: datetime


class CompanyInviteCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    email: EmailStr


class CompanyInviteAccept(BaseModel):
    model_config = ConfigDict(extra="forbid")
    share_existing_leads: Literal[True]


class CompanyMemberRoleUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    role: Literal["manager", "agent"]
    revision: int = Field(ge=1)


class CompanyMemberAccessUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    active: bool
    revision: int = Field(ge=1)


class CompanyMembers(BaseModel):
    roles: list[Literal["manager", "agent"]]
    users: list[CompanyMember]


class CompanyInvitations(BaseModel):
    invitations: list[CompanyInvitation]


class ManagerLead(BaseModel):
    id: str
    name: str
    owner_id: str
    agent_name: str
    stage: Stage
    likelihood: Likelihood
    last_contact_at: datetime | None = None
    accepted_at: datetime | None = None
    next_contact_at: datetime | None = None
    needs_attention: bool


class AgentActivity(BaseModel):
    user_id: str
    name: str
    email: str
    role: Literal["manager", "agent"]
    status: Literal["active", "suspended"]
    lead_count: int
    needs_attention: int
    followed_up: int
    last_contact_at: datetime | None = None


class ManagerActivityEvent(BaseModel):
    id: str
    lead_id: str
    lead_name: str
    agent_name: str
    kind: str
    detail: str
    at: datetime


class ManagerOverview(BaseModel):
    company: CompanyInfo
    agents: list[AgentActivity]
    leads: list[ManagerLead]
    recent_activity: list[ManagerActivityEvent]
    total_leads: int
    attention_count: int
    matching_leads: int
    page: int
    page_size: int
    server_time: datetime