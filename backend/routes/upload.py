import os
import shutil
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pydantic import BaseModel
from typing import Optional
from backend.services.data_service import data_service, UPLOAD_DIR

router = APIRouter(prefix="/api", tags=["Upload & Status"])

class TargetSelectionRequest(BaseModel):
    target_column: str

@router.get("/status")
def get_system_status():
    return data_service.get_status()

@router.post("/upload")
async def upload_csv(
    file: UploadFile = File(...),
    target_column: Optional[str] = Form(None),
    max_rows: Optional[str] = Form("50000")
):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Invalid file format. Please upload a CSV (.csv) file.")

    temp_path = os.path.join(UPLOAD_DIR, file.filename)
    try:
        # Stream file in 1MB chunks to disk
        with open(temp_path, "wb") as buffer:
            while chunk := await file.read(1024 * 1024):
                buffer.write(chunk)

        target = target_column or "Severity"
        limit = int(max_rows) if max_rows and max_rows != "full" else None
        summary = data_service.load_csv(temp_path, file.filename, target_col=target, max_rows=limit)
        return {
            "success": True,
            "message": f"Successfully uploaded and indexed '{file.filename}' ({len(data_service.raw_df):,} records loaded)",
            "summary": summary
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process CSV file: {str(e)}")

@router.post("/sample")
def load_sample_dataset(n_rows: int = 12000):
    try:
        summary = data_service.generate_sample_dataset(n_rows=n_rows)
        return {
            "success": True,
            "message": f"Successfully generated and loaded {n_rows:,} US Accidents records matching official Kaggle schema.",
            "summary": summary
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate sample dataset: {str(e)}")

@router.post("/set-target")
def set_target_column(req: TargetSelectionRequest):
    if data_service.raw_df is None:
        raise HTTPException(status_code=400, detail="No dataset loaded. Upload or generate a dataset first.")

    if req.target_column not in data_service.raw_df.columns:
        raise HTTPException(status_code=400, detail=f"Column '{req.target_column}' does not exist in dataset.")

    data_service.target_col = req.target_column
    data_service._update_metadata()
    return {
        "success": True,
        "message": f"Target column set to '{req.target_column}'",
        "target_col": req.target_column,
        "target_distribution": data_service.metadata.get("target_distribution", {})
    }
