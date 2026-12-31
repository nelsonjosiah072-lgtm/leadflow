from fastapi import APIRouter, Depends, Query
from clerk_auth import require_user
from lib.company_access import ROLES
from lib.company_repository import CompanyRepository
from models.companies import CompanyCreate, CompanyInviteAccept, CompanyInviteCreate, CompanyInvitation, CompanyInvitations, CompanyMember, CompanyMemberAccessUpdate, CompanyMemberRoleUpdate, CompanyMembers, CompanyState, ManagerLead, ManagerOverview
from models.live_leads import ActionResult

router = APIRouter()


@router.get("/company/state", response_model=CompanyState)
async def company_state(user=Depends(require_user)):
    return await CompanyRepository(user["user_id"]).state()


@router.post("/company", response_model=CompanyState, status_code=201)
async def create_company(body: CompanyCreate, user=Depends(require_user)):
    return await CompanyRepository(user["user_id"]).create(body.name)


@router.get("/company/invitations", response_model=CompanyInvitations)
async def list_invitations(user=Depends(require_user)):
    return CompanyInvitations(invitations=await CompanyRepository(user["user_id"]).invites())


@router.post("/company/invitations", response_model=CompanyInvitation, status_code=201)
async def invite_agent(body: CompanyInviteCreate, user=Depends(require_user)):
    return await CompanyRepository(user["user_id"]).invite(str(body.email))


@router.post("/company/invitations/{invitation_id}/accept", response_model=CompanyState)
async def accept_invitation(invitation_id: str, body: CompanyInviteAccept, user=Depends(require_user)):
    return await CompanyRepository(user["user_id"]).accept(invitation_id)


@router.delete("/company/invitations/{invitation_id}", response_model=ActionResult)
async def revoke_invitation(invitation_id: str, user=Depends(require_user)):
    await CompanyRepository(user["user_id"]).revoke(invitation_id)
    return ActionResult(message="Invitation revoked")


@router.get("/users", response_model=CompanyMembers)
async def list_members(user=Depends(require_user)):
    return CompanyMembers(roles=ROLES, users=await CompanyRepository(user["user_id"]).members())


@router.patch("/users/{user_id}/role", response_model=CompanyMember)
async def update_role(user_id: str, body: CompanyMemberRoleUpdate, user=Depends(require_user)):
    return await CompanyRepository(user["user_id"]).change_member(user_id, body.revision, role=body.role)


@router.patch("/users/{user_id}/access", response_model=CompanyMember)
async def update_access(user_id: str, body: CompanyMemberAccessUpdate, user=Depends(require_user)):
    return await CompanyRepository(user["user_id"]).change_member(user_id, body.revision, active=body.active)


@router.get("/company/overview", response_model=ManagerOverview)
async def manager_overview(attention_only: bool = True, agent_id: str | None = None, search: str = Query(default="", max_length=120), page: int = Query(default=1, ge=1, le=100000), user=Depends(require_user)):
    return await CompanyRepository(user["user_id"]).overview(attention_only, agent_id, search.strip(), page)


@router.get("/company/leads/{lead_id}", response_model=ManagerLead)
async def manager_lead(lead_id: str, user=Depends(require_user)):
    return await CompanyRepository(user["user_id"]).lead(lead_id)