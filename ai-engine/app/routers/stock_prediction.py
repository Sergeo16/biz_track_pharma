from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from app.services.stock_prediction_service import StockPredictionService

router = APIRouter()

class StockPredictionRequest(BaseModel):
    company_id: str
    product_id: Optional[str] = None

class StockPredictionResponse(BaseModel):
    predictions: list
    recommendations: dict

@router.post("/stock-rupture", response_model=StockPredictionResponse)
async def predict_stock_rupture(request: StockPredictionRequest):
    try:
        service = StockPredictionService()
        result = await service.predict_rupture(request.company_id, request.product_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
