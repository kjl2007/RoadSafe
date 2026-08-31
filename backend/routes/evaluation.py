from fastapi import APIRouter, HTTPException
from backend.services.evaluation_service import evaluation_service

router = APIRouter(prefix="/api", tags=["Model Evaluation"])

@router.get("/evaluation")
def get_evaluation_leaderboard():
    leaderboard_data = evaluation_service.get_leaderboard()
    return {
        "success": True,
        **leaderboard_data
    }

@router.get("/evaluation/{model_id}")
def get_model_evaluation_details(model_id: str):
    details = evaluation_service.get_model_details(model_id)
    if "error" in details:
        raise HTTPException(status_code=404, detail=details["error"])
    return {
        "success": True,
        "model_details": details
    }
