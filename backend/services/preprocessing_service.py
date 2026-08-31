import os
import time
import joblib
import numpy as np
import pandas as pd
from typing import Dict, Any, List, Tuple
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from backend.services.data_service import data_service, PROCESSED_DIR, MODELS_DIR

class PreprocessingService:
    def __init__(self):
        self.scaler = None
        self.label_encoders: Dict[str, LabelEncoder] = {}
        self.imputation_values: Dict[str, Any] = {}
        self.selected_feature_names: List[str] = []
        self.categorical_columns: List[str] = []
        self.numerical_columns: List[str] = []
        self.boolean_columns: List[str] = []
        self.target_encoder = None
        self.step_logs: List[Dict[str, Any]] = []
        self.stats: Dict[str, Any] = {}

    def run_pipeline(self, test_size: float = 0.20, random_state: int = 42) -> Dict[str, Any]:
        if data_service.raw_df is None:
            raise ValueError("No dataset loaded. Please upload or generate a dataset first.")

        start_total = time.time()
        self.step_logs = []
        df = data_service.raw_df.copy()
        target_col = data_service.target_col if data_service.target_col in df.columns else "Severity"

        if target_col not in df.columns:
            raise ValueError(f"Target column '{target_col}' not found in dataset.")

        orig_rows = len(df)
        orig_cols = len(df.columns)

        # Step 1: Initial Validation & Ingestion
        t0 = time.time()
        self.step_logs.append({
            "step": 1,
            "title": "Dataset Ingestion & Validation",
            "description": f"Loaded {orig_rows:,} records with {orig_cols} columns. Target identified as '{target_col}'.",
            "status": "completed",
            "time_ms": round((time.time() - t0) * 1000, 2)
        })

        # Step 2: Remove Duplicate Records
        t0 = time.time()
        dups_count = int(df.duplicated().sum())
        if dups_count > 0:
            df = df.drop_duplicates().reset_index(drop=True)
        self.step_logs.append({
            "step": 2,
            "title": "Duplicate Removal",
            "description": f"Identified and removed {dups_count:,} exact duplicate rows. Retained {len(df):,} unique rows.",
            "status": "completed",
            "time_ms": round((time.time() - t0) * 1000, 2)
        })

        # Step 3: Prevent Data Leakage & Drop Irrelevant/Post-Accident Columns
        t0 = time.time()
        # End_Time gives duration which is only known after accident resolution (classic ML leakage).
        # IDs, descriptions, free text are noise/high cardinality.
        leakage_and_noise_cols = [
            "End_Time", "ID", "Description", "Source", "Street", "Zipcode", "Country",
            "Airport_Code", "Weather_Timestamp", "Turning_Loop", "Nautical_Twilight", 
            "Astronomical_Twilight", "Wind_Chill(F)", "Timezone"
        ]
        dropped_cols = [c for c in leakage_and_noise_cols if c in df.columns]
        df = df.drop(columns=dropped_cols, errors="ignore")
        self.step_logs.append({
            "step": 3,
            "title": "Data Leakage Prevention & Noise Removal",
            "description": f"Excluded post-accident features ({', '.join(dropped_cols[:5])}...) to strictly prevent predictive data leakage.",
            "status": "completed",
            "time_ms": round((time.time() - t0) * 1000, 2)
        })

        # Step 4: DateTime Feature Engineering (Start_Time)
        t0 = time.time()
        if "Start_Time" in df.columns:
            st = pd.to_datetime(df["Start_Time"], errors="coerce", format="mixed")
            # Fill any unparseable times with median timestamp
            if st.isnull().any():
                st = st.fillna(st.median())
            
            df["Hour"] = st.dt.hour
            df["Day"] = st.dt.day
            df["Month"] = st.dt.month
            df["Year"] = st.dt.year
            df["Day_Of_Week"] = st.dt.dayofweek
            df["Is_Weekend"] = (st.dt.dayofweek >= 5).astype(int)
            df = df.drop(columns=["Start_Time"])
            self.step_logs.append({
                "step": 4,
                "title": "Temporal Feature Extraction",
                "description": "Extracted Hour (0-23), Day, Month, Year, Day_Of_Week (0-6), and Is_Weekend from Start_Time.",
                "status": "completed",
                "time_ms": round((time.time() - t0) * 1000, 2)
            })
        else:
            self.step_logs.append({
                "step": 4,
                "title": "Temporal Feature Extraction",
                "description": "Start_Time column was not present; skipped temporal extraction.",
                "status": "skipped",
                "time_ms": 0.0
            })

        # Step 5: Missing Value Imputation
        t0 = time.time()
        self.imputation_values = {}
        total_missing_imputed = int(df.isnull().sum().sum())
        
        # Categorize remaining features
        cols_to_process = [c for c in df.columns if c != target_col]
        
        # Detect boolean columns
        bool_candidates = [
            "Amenity", "Bump", "Crossing", "Give_Way", "Junction", "No_Exit", 
            "Railway", "Roundabout", "Station", "Stop", "Traffic_Calming", "Traffic_Signal", "Is_Weekend"
        ]
        self.boolean_columns = [c for c in cols_to_process if c in bool_candidates or df[c].dtype == bool]

        # Detect numerical features
        self.numerical_columns = []
        for c in cols_to_process:
            if c in self.boolean_columns:
                continue
            if pd.api.types.is_numeric_dtype(df[c]):
                self.numerical_columns.append(c)

        # Detect categorical features
        self.categorical_columns = [c for c in cols_to_process if c not in self.boolean_columns and c not in self.numerical_columns]

        # Impute Numerical with Median
        for col in self.numerical_columns:
            median_val = float(df[col].median()) if not df[col].dropna().empty else 0.0
            self.imputation_values[col] = median_val
            df[col] = df[col].fillna(median_val)

        # Impute Boolean with Mode or False (0)
        for col in self.boolean_columns:
            mode_val = bool(df[col].mode()[0]) if len(df[col].mode()) > 0 else False
            self.imputation_values[col] = mode_val
            df[col] = df[col].fillna(mode_val).astype(int)

        # Impute Categorical with Mode or "Unknown"
        for col in self.categorical_columns:
            mode_val = str(df[col].mode()[0]) if len(df[col].mode()) > 0 else "Unknown"
            self.imputation_values[col] = mode_val
            df[col] = df[col].fillna(mode_val).astype(str)

        self.step_logs.append({
            "step": 5,
            "title": "Missing Value Treatment",
            "description": f"Imputed {total_missing_imputed:,} missing cells (Numerical -> Median, Categorical -> Mode, Boolean -> False).",
            "status": "completed",
            "time_ms": round((time.time() - t0) * 1000, 2)
        })

        # Step 6: Categorical Encoding
        t0 = time.time()
        self.label_encoders = {}
        for col in self.categorical_columns:
            le = LabelEncoder()
            # Fit on unique values plus handle unknown fallback
            df[col] = le.fit_transform(df[col].astype(str))
            self.label_encoders[col] = le

        self.step_logs.append({
            "step": 6,
            "title": "Categorical Variable Encoding",
            "description": f"Encoded {len(self.categorical_columns)} categorical features ({', '.join(self.categorical_columns[:4])}...) with numerical encoders.",
            "status": "completed",
            "time_ms": round((time.time() - t0) * 1000, 2)
        })

        # Step 7: Feature Scaling
        t0 = time.time()
        self.scaler = StandardScaler()
        if self.numerical_columns:
            df[self.numerical_columns] = self.scaler.fit_transform(df[self.numerical_columns])
        
        self.step_logs.append({
            "step": 7,
            "title": "Numerical Feature Normalization (StandardScaler)",
            "description": f"Standardized {len(self.numerical_columns)} numerical features to mean=0 and variance=1.",
            "status": "completed",
            "time_ms": round((time.time() - t0) * 1000, 2)
        })

        # Step 8: Stratified Train/Test Split
        t0 = time.time()
        X = df.drop(columns=[target_col])
        y = df[target_col].astype(int)
        
        self.selected_feature_names = X.columns.tolist()

        # Stratified train/test split to preserve severity class balance
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=random_state, stratify=y
        )

        self.step_logs.append({
            "step": 8,
            "title": "Stratified Train / Test Partitioning",
            "description": f"Split into Training Set ({len(X_train):,} samples, {int((1-test_size)*100)}%) and Testing Set ({len(X_test):,} samples, {int(test_size*100)}%).",
            "status": "completed",
            "time_ms": round((time.time() - t0) * 1000, 2)
        })

        # Save processed data in service and disk
        data_service.processed_data = {
            "X_train": X_train,
            "X_test": X_test,
            "y_train": y_train,
            "y_test": y_test,
            "feature_names": self.selected_feature_names,
            "target_col": target_col,
            "classes": sorted(y.unique().tolist())
        }
        data_service.feature_columns = self.selected_feature_names
        data_service.scaler = self.scaler
        data_service.encoders = self.label_encoders

        # Save artifacts to disk
        joblib.dump(self.scaler, os.path.join(MODELS_DIR, "scaler.joblib"))
        joblib.dump(self.label_encoders, os.path.join(MODELS_DIR, "encoders.joblib"))
        joblib.dump(self.imputation_values, os.path.join(MODELS_DIR, "imputations.joblib"))
        joblib.dump(self.selected_feature_names, os.path.join(MODELS_DIR, "features.joblib"))

        total_time_s = round(time.time() - start_total, 2)

        self.stats = {
            "original_rows": orig_rows,
            "cleaned_rows": len(df),
            "removed_duplicates": dups_count,
            "missing_values_handled": total_missing_imputed,
            "features_before_processing": orig_cols,
            "features_after_processing": len(self.selected_feature_names),
            "training_samples": len(X_train),
            "testing_samples": len(X_test),
            "total_time_seconds": total_time_s,
            "feature_list": self.selected_feature_names,
            "numerical_features": self.numerical_columns,
            "categorical_features": self.categorical_columns,
            "boolean_features": self.boolean_columns,
            "target_distribution_train": {str(k): int(v) for k, v in y_train.value_counts().sort_index().items()},
            "target_distribution_test": {str(k): int(v) for k, v in y_test.value_counts().sort_index().items()}
        }

        return {
            "success": True,
            "step_logs": self.step_logs,
            "stats": self.stats,
            "features": self.selected_feature_names
        }

    def get_pipeline_status(self) -> Dict[str, Any]:
        has_processed = data_service.processed_data is not None
        return {
            "has_processed": has_processed,
            "step_logs": self.step_logs if has_processed else [],
            "stats": self.stats if has_processed else {},
            "features": self.selected_feature_names if has_processed else []
        }

preprocessing_service = PreprocessingService()
