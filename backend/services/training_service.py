import os
import time
import joblib
import numpy as np
import pandas as pd
from typing import Dict, Any, List, Optional
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix, classification_report
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier, ExtraTreesClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import LinearSVC
from sklearn.neural_network import MLPClassifier
from xgboost import XGBClassifier
from lightgbm import LGBMClassifier

from backend.services.data_service import data_service, MODELS_DIR

MODEL_REGISTRY = {
    "logistic_regression": {
        "name": "Logistic Regression",
        "description": "Linear multi-class classifier with multinomial loss",
        "type": "linear",
        "factory": lambda balanced: LogisticRegression(
            max_iter=500, 
            class_weight="balanced" if balanced else None,
            random_state=42
        )
    },
    "decision_tree": {
        "name": "Decision Tree",
        "description": "Non-parametric tree-based decision algorithm",
        "type": "tree",
        "factory": lambda balanced: DecisionTreeClassifier(
            max_depth=12, 
            min_samples_split=10, 
            class_weight="balanced" if balanced else None, 
            random_state=42
        )
    },
    "random_forest": {
        "name": "Random Forest",
        "description": "Ensemble of bagging decision trees",
        "type": "tree",
        "factory": lambda balanced: RandomForestClassifier(
            n_estimators=100, 
            max_depth=14, 
            n_jobs=-1, 
            class_weight="balanced" if balanced else None, 
            random_state=42
        )
    },
    "xgboost": {
        "name": "XGBoost",
        "description": "Extreme Gradient Boosted trees with second-order gradient optimization",
        "type": "tree",
        "factory": lambda balanced: XGBClassifier(
            n_estimators=100, 
            max_depth=6, 
            learning_rate=0.1, 
            eval_metric="mlogloss", 
            random_state=42,
            verbosity=0
        )
    },
    "lightgbm": {
        "name": "LightGBM",
        "description": "Fast histogram-based gradient boosting framework",
        "type": "tree",
        "factory": lambda balanced: LGBMClassifier(
            n_estimators=100, 
            max_depth=6, 
            learning_rate=0.1, 
            class_weight="balanced" if balanced else None, 
            random_state=42,
            verbose=-1
        )
    },
    "gradient_boosting": {
        "name": "Gradient Boosting",
        "description": "Sequential boosting ensemble optimizing residual deviance",
        "type": "tree",
        "factory": lambda balanced: GradientBoostingClassifier(
            n_estimators=80, 
            max_depth=5, 
            learning_rate=0.1, 
            random_state=42
        )
    },
    "extra_trees": {
        "name": "Extra Trees",
        "description": "Extremely randomized trees with random split thresholds",
        "type": "tree",
        "factory": lambda balanced: ExtraTreesClassifier(
            n_estimators=100, 
            max_depth=14, 
            n_jobs=-1, 
            class_weight="balanced" if balanced else None, 
            random_state=42
        )
    },
    "knn": {
        "name": "K-Nearest Neighbors",
        "description": "Distance-based lazy learner classifier (k=5)",
        "type": "neighbors",
        "factory": lambda balanced: KNeighborsClassifier(
            n_neighbors=5, 
            weights="distance",
            n_jobs=-1
        )
    },
    "svm": {
        "name": "Support Vector Machine",
        "description": "Linear Support Vector Classifier for high-dimensional feature spaces",
        "type": "linear",
        "factory": lambda balanced: LinearSVC(
            max_iter=1000, 
            class_weight="balanced" if balanced else None, 
            random_state=42,
            dual="auto"
        )
    },
    "mlp": {
        "name": "Multi-Layer Perceptron",
        "description": "Feedforward artificial neural network with hidden layers (64, 32)",
        "type": "neural_net",
        "factory": lambda balanced: MLPClassifier(
            hidden_layer_sizes=(64, 32), 
            max_iter=200, 
            early_stopping=True, 
            random_state=42
        )
    }
}

class TrainingService:
    def __init__(self):
        self.is_training: bool = False
        self.training_progress: float = 0.0
        self.current_model_training: str = ""
        self.training_status_log: List[Dict[str, Any]] = []

    def get_available_models(self) -> List[Dict[str, Any]]:
        return [
            {
                "id": k,
                "name": v["name"],
                "description": v["description"],
                "type": v["type"]
            }
            for k, v in MODEL_REGISTRY.items()
        ]

    def train_models(
        self,
        selected_model_ids: List[str],
        sample_size: Optional[int] = None,
        use_class_weights: bool = True
    ) -> Dict[str, Any]:
        if data_service.processed_data is None:
            raise ValueError("Data has not been preprocessed yet. Run Preprocessing first.")

        p_data = data_service.processed_data
        X_train = p_data["X_train"]
        y_train = p_data["y_train"]
        X_test = p_data["X_test"]
        y_test = p_data["y_test"]
        feature_names = p_data["feature_names"]
        classes = p_data["classes"]

        # Apply sample size constraint if specified and smaller than training size
        if sample_size and sample_size < len(X_train):
            # Stratified subsampling using sklearn train_test_split
            X_train_fit, _, y_train_fit, _ = train_test_split(
                X_train, y_train, train_size=sample_size, random_state=42, stratify=y_train
            )
        else:
            X_train_fit = X_train
            y_train_fit = y_train

        self.is_training = True
        self.training_status_log = []
        total_models = len(selected_model_ids)

        # For XGBoost / LightGBM, target classes must be 0-indexed if multi-class
        # US Accidents severity classes are usually 1, 2, 3, 4
        # We will map them to 0, 1, 2, 3 during fit and map back during predict
        min_class = min(classes)
        is_one_indexed = (min_class == 1)

        results = {}
        trained_models = {}

        for idx, model_id in enumerate(selected_model_ids):
            if model_id not in MODEL_REGISTRY:
                continue

            model_info = MODEL_REGISTRY[model_id]
            self.current_model_training = model_info["name"]
            self.training_progress = round(((idx) / total_models) * 100, 1)

            t0 = time.time()
            try:
                model = model_info["factory"](use_class_weights)

                # Fit model
                if model_id in ["xgboost", "lightgbm"] and is_one_indexed:
                    y_fit = y_train_fit - 1
                    y_test_eval = y_test - 1
                    model.fit(X_train_fit, y_fit)
                    y_pred_raw = model.predict(X_test)
                    y_pred = y_pred_raw + 1
                    
                    if hasattr(model, "predict_proba"):
                        proba = model.predict_proba(X_test)
                    else:
                        proba = None
                else:
                    model.fit(X_train_fit, y_train_fit)
                    y_pred = model.predict(X_test)
                    
                    if hasattr(model, "predict_proba"):
                        proba = model.predict_proba(X_test)
                    elif hasattr(model, "decision_function"):
                        # Convert decision function to softmax-like pseudo probabilities for linear models
                        dfunc = model.decision_function(X_test)
                        if dfunc.ndim == 1:
                            proba = None
                        else:
                            exp_d = np.exp(dfunc - np.max(dfunc, axis=1, keepdims=True))
                            proba = exp_d / np.sum(exp_d, axis=1, keepdims=True)
                    else:
                        proba = None

                train_time = round(time.time() - t0, 3)

                # Calculate metrics
                acc = float(accuracy_score(y_test, y_pred))
                prec_macro = float(precision_score(y_test, y_pred, average="macro", zero_division=0))
                prec_weighted = float(precision_score(y_test, y_pred, average="weighted", zero_division=0))
                rec_macro = float(recall_score(y_test, y_pred, average="macro", zero_division=0))
                rec_weighted = float(recall_score(y_test, y_pred, average="weighted", zero_division=0))
                f1_macro = float(f1_score(y_test, y_pred, average="macro", zero_division=0))
                f1_weighted = float(f1_score(y_test, y_pred, average="weighted", zero_division=0))

                # Confusion Matrix
                all_possible_classes = [1, 2, 3, 4] if set(classes).issubset({1, 2, 3, 4}) else sorted(list(set(classes)))
                cm = confusion_matrix(y_test, y_pred, labels=all_possible_classes)
                cm_matrix = []
                for actual_idx, actual_class in enumerate(all_possible_classes):
                    row = {"actual": f"Severity {actual_class}"}
                    for pred_idx, pred_class in enumerate(all_possible_classes):
                        row[f"pred_sev_{pred_class}"] = int(cm[actual_idx, pred_idx])
                    cm_matrix.append(row)

                # Class breakdown
                class_report = classification_report(y_test, y_pred, labels=all_possible_classes, output_dict=True, zero_division=0)
                class_metrics = []
                for c in all_possible_classes:
                    str_c = str(c)
                    if str_c in class_report:
                        class_metrics.append({
                            "severity": f"Severity {c}",
                            "precision": round(float(class_report[str_c]["precision"]), 4),
                            "recall": round(float(class_report[str_c]["recall"]), 4),
                            "f1": round(float(class_report[str_c]["f1-score"]), 4),
                            "support": int(class_report[str_c]["support"])
                        })

                # Feature importances
                feature_importances = []
                if hasattr(model, "feature_importances_"):
                    importances = model.feature_importances_
                    fi_pairs = sorted(zip(feature_names, importances), key=lambda x: x[1], reverse=True)
                    feature_importances = [{"feature": f, "importance": round(float(imp), 4)} for f, imp in fi_pairs[:15]]
                elif hasattr(model, "coef_"):
                    # For linear models, average absolute coefficient across classes
                    coef_mean = np.mean(np.abs(model.coef_), axis=0) if model.coef_.ndim > 1 else np.abs(model.coef_)
                    fi_pairs = sorted(zip(feature_names, coef_mean), key=lambda x: x[1], reverse=True)
                    feature_importances = [{"feature": f, "importance": round(float(imp), 4)} for f, imp in fi_pairs[:15]]

                # Save trained model to disk
                model_path = os.path.join(MODELS_DIR, f"{model_id}.joblib")
                joblib.dump(model, model_path)
                trained_models[model_id] = model

                model_eval = {
                    "id": model_id,
                    "name": model_info["name"],
                    "accuracy": round(acc, 4),
                    "precision_macro": round(prec_macro, 4),
                    "precision_weighted": round(prec_weighted, 4),
                    "recall_macro": round(rec_macro, 4),
                    "recall_weighted": round(rec_weighted, 4),
                    "f1_macro": round(f1_macro, 4),
                    "f1_weighted": round(f1_weighted, 4),
                    "training_time": train_time,
                    "confusion_matrix": cm_matrix,
                    "class_metrics": class_metrics,
                    "feature_importances": feature_importances,
                    "status": "Trained Successfully"
                }
                results[model_id] = model_eval

                self.training_status_log.append({
                    "model_id": model_id,
                    "name": model_info["name"],
                    "status": "success",
                    "training_time": train_time,
                    "f1_macro": round(f1_macro, 4),
                    "accuracy": round(acc, 4)
                })

            except Exception as e:
                self.training_status_log.append({
                    "model_id": model_id,
                    "name": model_info["name"],
                    "status": "failed",
                    "error": str(e)
                })

        self.is_training = False
        self.training_progress = 100.0

        # Determine Best Model based primarily on Macro F1 (handles severe class imbalance in accidents)
        if results:
            best_id = max(results.keys(), key=lambda k: (results[k]["f1_macro"], results[k]["accuracy"]))
            data_service.best_model_name = best_id
        else:
            best_id = None

        data_service.trained_models = trained_models
        data_service.evaluation_results = results

        return {
            "success": True,
            "trained_count": len(results),
            "best_model_id": best_id,
            "best_model_name": MODEL_REGISTRY[best_id]["name"] if best_id else None,
            "results": results,
            "logs": self.training_status_log
        }

training_service = TrainingService()
