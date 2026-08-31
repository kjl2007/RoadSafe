from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict, Any, Optional
from backend.services.prediction_service import prediction_service

router = APIRouter(prefix="/api", tags=["Severity Prediction"])

class PredictRequest(BaseModel):
    model_id: Optional[str] = None
    features: Dict[str, Any]

@router.post("/predict")
def predict_severity(req: PredictRequest):
    try:
        result = prediction_service.predict(
            input_data=req.features,
            model_id=req.model_id
        )
        return {
            "success": True,
            **result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
