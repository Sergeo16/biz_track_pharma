from fastapi import FastAPI, HTTPException, Header, Depends
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os
from dotenv import load_dotenv

from app.routers import stock_prediction, inventory_optimization, fraud_detection, chat, insights
from app.database import engine, Base

load_dotenv()

API_KEY = os.getenv("AI_ENGINE_API_KEY", "ai-engine-secret-key-change-in-production")

def verify_api_key(x_api_key: str = Header(...)):
    if x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid API key")
    return x_api_key

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    Base.metadata.create_all(bind=engine)
    yield
    # Shutdown

app = FastAPI(
    title="BizTrack AI Engine",
    description="AI microservice for BizTrack platform",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(stock_prediction.router, prefix="/predict", tags=["stock-prediction"], dependencies=[Depends(verify_api_key)])
app.include_router(inventory_optimization.router, prefix="/optimize", tags=["inventory-optimization"], dependencies=[Depends(verify_api_key)])
app.include_router(fraud_detection.router, prefix="/detect", tags=["fraud-detection"], dependencies=[Depends(verify_api_key)])
app.include_router(chat.router, prefix="/chat", tags=["chat"], dependencies=[Depends(verify_api_key)])
app.include_router(insights.router, prefix="/insights", tags=["insights"], dependencies=[Depends(verify_api_key)])

@app.get("/")
async def root():
    return {"message": "BizTrack AI Engine", "status": "running"}

@app.get("/health")
async def health():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
