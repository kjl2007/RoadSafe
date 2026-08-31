from fastapi import APIRouter, HTTPException
from backend.services.data_service import data_service

router = APIRouter(prefix="/api", tags=["Analysis & EDA"])

@router.get("/analysis")
def get_accident_analysis():
    if data_service.raw_df is None:
        raise HTTPException(status_code=400, detail="No dataset loaded. Please upload a dataset first.")
    
    return {
        "success": True,
        "metadata": data_service.metadata
    }

@router.get("/statistics")
def get_descriptive_statistics():
    if data_service.raw_df is None:
        raise HTTPException(status_code=400, detail="No dataset loaded. Please upload a dataset first.")

    stats = data_service.get_descriptive_stats()
    return {
        "success": True,
        **stats
    }

@router.get("/missing-values")
def get_missing_values_analysis():
    if data_service.raw_df is None:
        raise HTTPException(status_code=400, detail="No dataset loaded. Please upload a dataset first.")

    mv = data_service.get_missing_values()
    return {
        "success": True,
        **mv
    }

@router.get("/eda")
def get_eda_visualizations():
    if data_service.raw_df is None:
        raise HTTPException(status_code=400, detail="No dataset loaded. Please upload a dataset first.")

    eda = data_service.get_eda_data()
    return {
        "success": True,
        **eda
    }
