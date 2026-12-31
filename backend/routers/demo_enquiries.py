import os
from fastapi import APIRouter, Depends, HTTPException, Request
from clerk_auth import require_user
from lib.company_access import verified_identity
from lib.demo_enquiries import DemoRepository
from models.demo_enquiries import DemoContext, DemoEnquiryCreate, DemoReceipt, DemoSendRequest

router = APIRouter(prefix="/demo")


@router.get("/context", response_model=DemoContext)
async def demo_context(request: Request):
    try:
        user = require_user(request)
    except HTTPException as exc:
        if exc.status_code == 401:
            return DemoContext(authenticated=False, email_configured=bool(os.environ.get("EMERGENT_EMAIL_KEY")))
        raise
    identity = await verified_identity(user["user_id"])
    return DemoContext(authenticated=True, email=identity["email"], email_configured=bool(os.environ.get("EMERGENT_EMAIL_KEY")))


@router.post("/enquiries", response_model=DemoReceipt, status_code=201)
async def create_demo_enquiry(body: DemoEnquiryCreate, user=Depends(require_user)):
    return await DemoRepository(user["user_id"]).create(body)


@router.get("/enquiries/{enquiry_id}", response_model=DemoReceipt)
async def get_demo_enquiry(enquiry_id: str, user=Depends(require_user)):
    repo = DemoRepository(user["user_id"])
    return repo.receipt(await repo.get(enquiry_id))


@router.post("/enquiries/{enquiry_id}/send", response_model=DemoReceipt)
async def send_demo_enquiry(enquiry_id: str, body: DemoSendRequest, user=Depends(require_user)):
    return await DemoRepository(user["user_id"]).send(enquiry_id)