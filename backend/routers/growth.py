from fastapi import APIRouter, Depends, Query

from clerk_auth import require_user
from lib.growth_repository import GrowthRepository
from models.growth import (DealDetail, DealUpdate, DealWorkspace, LeadSource, RoiReport,
                           SourceCreate, SourceSpend, SourceUpdate, SpendUpdate)

router = APIRouter()


@router.get("/live/deals", response_model=DealWorkspace)
async def deal_workspace(user=Depends(require_user)):
    return await GrowthRepository(user["user_id"]).workspace()


@router.get("/live/deals/{lead_id}", response_model=DealDetail)
async def deal_detail(lead_id: str, user=Depends(require_user)):
    return await GrowthRepository(user["user_id"]).get_deal(lead_id)


@router.put("/live/deals/{lead_id}", response_model=DealDetail)
async def save_deal(lead_id: str, body: DealUpdate, user=Depends(require_user)):
    return await GrowthRepository(user["user_id"]).save_deal(lead_id, body)


@router.get("/company/source-roi", response_model=RoiReport)
async def source_roi(month: str | None = Query(default=None, max_length=7), user=Depends(require_user)):
    return await GrowthRepository(user["user_id"]).roi(month)


@router.post("/company/lead-sources", response_model=LeadSource, status_code=201)
async def add_source(body: SourceCreate, user=Depends(require_user)):
    return await GrowthRepository(user["user_id"]).save_source(body.name)


@router.put("/company/lead-sources/{source_id}", response_model=LeadSource)
async def rename_source(source_id: str, body: SourceUpdate, user=Depends(require_user)):
    return await GrowthRepository(user["user_id"]).save_source(body.name, source_id, body.revision)


@router.put("/company/lead-sources/{source_id}/spend", response_model=SourceSpend)
async def save_spend(source_id: str, body: SpendUpdate, user=Depends(require_user)):
    return await GrowthRepository(user["user_id"]).save_spend(source_id, body)