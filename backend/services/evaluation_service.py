from typing import Dict, Any, List, Optional
from backend.services.data_service import data_service

class EvaluationService:
    def get_leaderboard(self) -> Dict[str, Any]:
        results = data_service.evaluation_results
        if not results:
            return {
                "has_results": False,
                "leaderboard": [],
                "best_model": None,
                "comparison_charts": {}
            }

        # Sort by Macro F1 descending, then Accuracy descending
        sorted_models = sorted(
            results.values(),
            key=lambda x: (x.get("f1_macro", 0), x.get("accuracy", 0)),
            reverse=True
        )

        leaderboard = []
        for rank, m in enumerate(sorted_models, start=1):
            is_best = (rank == 1)
            leaderboard.append({
                "rank": rank,
                "id": m["id"],
                "name": m["name"],
                "accuracy": m["accuracy"],
                "precision_macro": m["precision_macro"],
                "precision_weighted": m["precision_weighted"],
                "recall_macro": m["recall_macro"],
                "recall_weighted": m["recall_weighted"],
                "f1_macro": m["f1_macro"],
                "f1_weighted": m["f1_weighted"],
                "training_time": m["training_time"],
                "is_best": is_best,
                "status": m.get("status", "Trained")
            })

        best_model = leaderboard[0] if leaderboard else None

        # Comparison chart datasets
        accuracy_chart = [{"name": m["name"], "accuracy": round(m["accuracy"] * 100, 2), "id": m["id"]} for m in sorted_models]
        f1_chart = [{"name": m["name"], "macro_f1": round(m["f1_macro"] * 100, 2), "weighted_f1": round(m["f1_weighted"] * 100, 2), "id": m["id"]} for m in sorted_models]
        time_chart = [{"name": m["name"], "training_time_sec": m["training_time"], "id": m["id"]} for m in sorted_models]

        return {
            "has_results": True,
            "leaderboard": leaderboard,
            "best_model": best_model,
            "comparison_charts": {
                "accuracy_comparison": accuracy_chart,
                "f1_comparison": f1_chart,
                "time_comparison": time_chart
            },
            "total_evaluated": len(sorted_models)
        }

    def get_model_details(self, model_id: str) -> Dict[str, Any]:
        results = data_service.evaluation_results
        if model_id not in results:
            return {"error": f"Model '{model_id}' not found or not trained yet."}

        return results[model_id]

evaluation_service = EvaluationService()
