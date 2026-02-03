from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.services.fraud_detection_service import FraudDetectionService

router = APIRouter()

class FraudDetectionRequest(BaseModel):
    company_id: str
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None

@router.post("/fraud")
async def detect_fraud(request: FraudDetectionRequest):
    try:
        service = FraudDetectionService()
        result = await service.detect(request.company_id, request.start_date, request.end_date)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
