from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional
from backend.services.preprocessing_service import preprocessing_service

router = APIRouter(prefix="/api", tags=["Data Preprocessing"])

class PreprocessRequest(BaseModel):
    test_size: float = Field(default=0.20, ge=0.05, le=0.5)
    random_state: int = Field(default=42)

@router.post("/preprocess")
def run_preprocessing(req: PreprocessRequest = PreprocessRequest()):
    try:
        result = preprocessing_service.run_pipeline(
            test_size=req.test_size,
            random_state=req.random_state
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/preprocess/status")
def get_preprocessing_status():
    return preprocessing_service.get_pipeline_status()
