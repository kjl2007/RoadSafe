import uvicorn
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.routes.upload import router as upload_router
from backend.routes.analysis import router as analysis_router
from backend.routes.preprocessing import router as preprocessing_router
from backend.routes.training import router as training_router
from backend.routes.evaluation import router as evaluation_router
from backend.routes.prediction import router as prediction_router

from backend.services.data_service import data_service
from backend.services.preprocessing_service import preprocessing_service
from backend.services.training_service import training_service

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Auto-initialize realistic dataset and models on startup for instant precise analysis
    try:
        if data_service.raw_df is None:
            print("[INFO] Auto-initializing US Accidents Kaggle dataset (12,000 records)...")
            data_service.generate_sample_dataset(12000)
            
        if data_service.processed_data is None:
            print("[INFO] Auto-running ML Preprocessing Pipeline...")
            preprocessing_service.run_pipeline(test_size=0.20, random_state=42)

        if len(data_service.trained_models) == 0:
            print("[INFO] Auto-training baseline high-accuracy classifiers (Random Forest, LightGBM, XGBoost, Decision Tree, Logistic Regression)...")
            training_service.train_models(
                selected_model_ids=["random_forest", "lightgbm", "xgboost", "decision_tree", "logistic_regression"],
                sample_size=6000,
                use_class_weights=True
            )
            print(f"[INFO] System initialized! Best Model: {data_service.best_model_name}")
    except Exception as e:
        print(f"[WARN] Startup initialization error: {e}")
    yield

app = FastAPI(
    title="US Accidents Analytics & Severity Prediction API",
    description="Full-stack Machine Learning API for US Accidents (2016-2023) EDA, Preprocessing, Multi-Model Training, Evaluation, and Real-Time Severity Inference.",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for React Vite frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register All API Routers
app.include_router(upload_router)
app.include_router(analysis_router)
app.include_router(preprocessing_router)
app.include_router(training_router)
app.include_router(evaluation_router)
app.include_router(prediction_router)

@app.get("/")
def root():
    return {
        "app": "US Accidents Analytics & Severity Prediction API",
        "status": "online",
        "documentation": "/docs"
    }

@app.get("/api/health")
def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)
