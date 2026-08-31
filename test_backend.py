import sys
import os

# Add workspace to path
sys.path.insert(0, r"d:\ML\RoadSafe")

from backend.services.data_service import data_service
from backend.services.preprocessing_service import preprocessing_service
from backend.services.training_service import training_service
from backend.services.evaluation_service import evaluation_service
from backend.services.prediction_service import prediction_service

def test_pipeline():
    print("=== 1. Testing Sample Generation ===")
    res1 = data_service.generate_sample_dataset(12000)
    print(f"Sample generated: {data_service.raw_df.shape[0]} rows, {data_service.raw_df.shape[1]} cols")
    assert data_service.raw_df is not None
    assert len(data_service.raw_df) == 12000

    print("=== 2. Testing Descriptive Statistics ===")
    stats = data_service.get_descriptive_stats()
    print(f"Numerical stats count: {len(stats['numerical_stats'])}, Categorical stats count: {len(stats['categorical_stats'])}")
    assert len(stats['numerical_stats']) > 0

    print("=== 3. Testing Missing Values Analysis ===")
    mv = data_service.get_missing_values()
    print(f"Columns with missing: {mv['columns_with_missing']}, Summary: {mv['summary_counts']}")
    assert len(mv['missing_table']) > 0

    print("=== 4. Testing EDA Data Generation ===")
    eda = data_service.get_eda_data()
    print(f"Severity distribution slices: {len(eda['severity_distribution'])}")
    print(f"Top states count: {len(eda['geographic_analysis']['top_states'])}")
    print(f"Hourly bins: {len(eda['time_analysis']['hourly'])}")
    assert len(eda['severity_distribution']) == 4

    print("=== 5. Testing Preprocessing Pipeline ===")
    prep_res = preprocessing_service.run_pipeline(test_size=0.2, random_state=42)
    print(f"Preprocessing finished: {prep_res['stats']['cleaned_rows']} cleaned rows, {prep_res['stats']['features_after_processing']} ML features")
    assert prep_res['success'] is True

    print("=== 6. Testing Model Training (5 Classifiers) ===")
    models_to_train = ["logistic_regression", "decision_tree", "random_forest", "xgboost", "lightgbm"]
    train_res = training_service.train_models(selected_model_ids=models_to_train, sample_size=5000, use_class_weights=True)
    print(f"Models trained successfully: {train_res['trained_count']}")
    print(f"Best model identified: {train_res['best_model_name']} (ID: {train_res['best_model_id']})")
    assert train_res['trained_count'] == 5

    print("=== 7. Testing Evaluation & Leaderboard ===")
    eval_res = evaluation_service.get_leaderboard()
    print(f"Leaderboard ranks: {len(eval_res['leaderboard'])}")
    for m in eval_res['leaderboard']:
        print(f"  Rank #{m['rank']}: {m['name']} | Macro F1: {m['f1_macro']:.4f} | Accuracy: {m['accuracy']:.4f} | Time: {m['training_time']}s")
    assert eval_res['has_results'] is True

    print("=== 8. Testing Real-Time Prediction ===")
    scenario = {
        "State": "CA",
        "City": "Los Angeles",
        "Start_Lat": 34.0522,
        "Start_Lng": -118.2437,
        "Distance(mi)": 1.2,
        "Hour": 17,
        "Day": 15,
        "Month": 6,
        "Year": 2023,
        "Day_Of_Week": 3,
        "Is_Weekend": 0,
        "Temperature(F)": 68.0,
        "Humidity(%)": 75.0,
        "Pressure(in)": 29.9,
        "Visibility(mi)": 2.0, # low visibility
        "Wind_Speed(mph)": 15.0,
        "Precipitation(in)": 0.2, # rain
        "Weather_Condition": "Rain",
        "Traffic_Signal": True,
        "Junction": True,
        "Crossing": False,
        "Railway": False,
        "Stop": False
    }
    pred_res = prediction_service.predict(scenario)
    print(f"Predicted Severity: {pred_res['predicted_severity']} ({pred_res['severity_meta']['title']} - {pred_res['severity_meta']['label']})")
    print(f"Model used: {pred_res['model_used']['name']}")
    print(f"Confidence: {pred_res['confidence']}%")
    print("Class Probabilities:")
    for p in pred_res['probabilities']:
        print(f"  {p['name']}: {p['probability']}%")
    print("Top Influencing Factors:")
    for f in pred_res['top_factors']:
        print(f"  - {f['factor']}: {f['impact']} ({f['description']})")
    print("Safety Advice:")
    for a in pred_res['safety_advice']:
        print(f"  {a.encode('ascii', 'replace').decode('ascii')}")

    print("\nALL BACKEND & ML INTEGRATION TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_pipeline()
