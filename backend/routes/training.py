from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional
from backend.services.training_service import training_service

router = APIRouter(prefix="/api", tags=["Model Training"])

class TrainRequest(BaseModel):
    model_ids: List[str] = Field(default=["logistic_regression", "decision_tree", "random_forest", "xgboost", "lightgbm"])
    sample_size: Optional[int] = Field(default=None)
    use_class_weights: bool = Field(default=True)

@router.get("/models")
def get_available_models():
    return {
        "success": True,
        "models": training_service.get_available_models()
    }

@router.post("/train")
def train_selected_models(req: TrainRequest):
    if not req.model_ids:
        raise HTTPException(status_code=400, detail="Please select at least one model to train.")

    try:
        results = training_service.train_models(
            selected_model_ids=req.model_ids,
            sample_size=req.sample_size,
            use_class_weights=req.use_class_weights
        )
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/train/status")
def get_training_status():
    return {
        "is_training": training_service.is_training,
        "progress": training_service.training_progress,
        "current_model": training_service.current_model_training,
        "logs": training_service.training_status_log
    }
