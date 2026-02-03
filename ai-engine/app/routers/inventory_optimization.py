from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.inventory_optimization_service import InventoryOptimizationService

router = APIRouter()

class InventoryOptimizationRequest(BaseModel):
    company_id: str

@router.post("/inventory")
async def optimize_inventory(request: InventoryOptimizationRequest):
    try:
        service = InventoryOptimizationService()
        result = await service.optimize(request.company_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
