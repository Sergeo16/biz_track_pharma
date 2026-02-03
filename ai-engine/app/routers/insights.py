from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Literal
from app.services.insights_service import InsightsService

router = APIRouter()

class InsightsRequest(BaseModel):
    company_id: str
    period: Literal["week", "month"] = "month"

@router.post("/generate")
async def generate_insights(request: InsightsRequest):
    try:
        service = InsightsService()
        result = await service.generate(request.company_id, request.period)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
