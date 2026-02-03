from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.chat_service import ChatService

router = APIRouter()

class ChatRequest(BaseModel):
    company_id: str
    query: str

@router.post("")
async def chat(request: ChatRequest):
    try:
        service = ChatService()
        result = await service.process_query(request.company_id, request.query)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
