# 🚦 US Accidents Analytics & Severity Prediction (2016–2023)

A full-stack, enterprise-grade Machine Learning & Exploratory Data Analysis (EDA) web application built for the **US Accidents (2016–2023)** Kaggle dataset.

The system features an automated **9-Step Machine Learning Architecture** that guides users from raw dataset ingestion to multi-model training, benchmark evaluation, and real-time severity prediction with explainability and road safety advisories.

---

## 🌟 9-Step Architecture Overview

1. **Step 01: Upload Dataset (`DatasetUpload.jsx`)**
   - Drag-and-drop CSV uploader with validation.
   - Automatic column detection, data type profiling, and target variable auto-suggestion (`Severity`).
   - 1-Click built-in **12,000-record realistic US Accidents sample generator** matching Kaggle schema.
   - First 20 rows responsive interactive table preview.

2. **Step 02: Accident Analysis (`AccidentAnalysis.jsx`)**
   - High-level dataset summary: total records, columns, memory usage, unique states, cities, and date ranges.
   - Feature taxonomy categorized into **Numerical**, **Categorical**, and **Road/Boolean** infrastructure.
   - Target distribution breakdown across Severity classes (1, 2, 3, 4).

3. **Step 03: Descriptive Statistics (`DescriptiveStats.jsx`)**
   - Dynamic central tendency and dispersion metrics: Mean, Std Dev, Min, 25% (Q1), Median (50%), 75% (Q3), Max.
   - Categorical overview with unique counts, top mode, frequency, and null counts.
   - Search filter, sortable columns, and pagination.

4. **Step 04: Missing Values Analysis (`MissingValues.jsx`)**
   - Column-by-column missing value audit (total, count, percentage, non-missing).
   - Severity classification: *No Missing (0%)*, *Low (<5%)*, *Medium (5–20%)*, *High (>20%)*.
   - Visual distribution bar chart and algorithmic imputation treatment plans (Median, Mode, Constant).

5. **Step 05: Exploratory Data Analysis (`EDA.jsx`)**
   - **Accident Severity**: Class proportions donut chart and absolute volume counts.
   - **Time & Temporal Analysis**: Diurnal rush-hour line curves (00:00–23:00), day of week, monthly seasonality, and weekday vs weekend volume.
   - **Geographic Analysis**: Top 15 states, top 20 metro areas, and continental latitude/longitude spatial scatter plot.
   - **Weather Impact**: Volume by weather condition and mean weather indicators by severity level.
   - **Road Infrastructure**: Impact of traffic signals, junctions, crossings, railways, stop signs, and speed bumps on accident severity.
   - **Correlation Heatmap**: Numerical Pearson correlation matrix with dynamic color scaling.

6. **Step 06: Data Preprocessing Pipeline (`DataCleaning.jsx`)**
   - Step-by-step cleaning journal with execution timings.
   - **Data Leakage Safeguards**: Strict exclusion of post-accident attributes (`End_Time` duration, IDs, descriptions).
   - Temporal feature extraction: `Hour`, `Day`, `Month`, `Year`, `Day_Of_Week`, `Is_Weekend`.
   - Missing imputation (Median for numerical, Mode for categorical, False for boolean).
   - Categorical label encoding and `StandardScaler` numerical normalization.
   - Stratified train/test partitioning preserving multi-class severity ratios.

7. **Step 07: Model Training Hub (`ModelTraining.jsx`)**
   - Support for **10 Machine Learning Classifiers**:
     1. Logistic Regression
     2. Decision Tree
     3. Random Forest
     4. XGBoost (Extreme Gradient Boosting)
     5. LightGBM (Light Gradient Boosting Machine)
     6. Gradient Boosting Classifier
     7. Extra Trees (Extremely Randomized Trees)
     8. K-Nearest Neighbors (KNN)
     9. Support Vector Machine (LinearSVC)
     10. Multi-Layer Perceptron (MLP Neural Network)
   - Configurable sample sizes (5,000 to full dataset) and class-weight balancing.
   - Live training progress indicator and runtime timers.

8. **Step 08: Model Evaluation & Benchmark Leaderboard (`ModelEvaluation.jsx`)**
   - Leaderboard ranking models by **Macro F1 Score** (primary metric for severe class imbalance), Weighted F1, Accuracy, Precision, Recall, and Latency.
   - Automated spotlight highlighting the #1 recommended classifier.
   - 4×4 Multi-Class **Confusion Matrix** (Actual vs Predicted Severity 1, 2, 3, 4).
   - **Feature Importance** ranking chart (Top 10 predictive drivers).

9. **Step 09: Predict Accident Severity (`Prediction.jsx`)**
   - Interactive scenario simulation console for Location, Time, Weather, and Roadway conditions.
   - Model selection dropdown with top-ranked model default.
   - Real-time severity classification (Severity 1: Minor to Severity 4: Severe Hazard).
   - Multi-class probability distribution breakdown chart.
   - Explainability factor attribution (SHAP-like driver explanations) and automated highway safety advisories.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, TailwindCSS, Recharts, Lucide React, Axios, React Router v6
- **Backend**: Python 3.10+, FastAPI, Uvicorn, Pandas, NumPy, Scikit-learn, XGBoost, LightGBM, Joblib, SciPy
- **Architecture**: Decoupled REST API + Single Page Application (SPA)

---

## 📂 Project Structure

```
RoadSafe/
├── backend/
│   ├── main.py                     # FastAPI application entry point & CORS
│   ├── requirements.txt            # Python dependencies
│   ├── routes/
│   │   ├── upload.py               # CSV upload & sample dataset endpoints
│   │   ├── analysis.py             # Feature stats & aggregated EDA routes
│   │   ├── preprocessing.py        # ML pipeline execution routes
│   │   ├── training.py             # 10 Model training orchestrator
│   │   ├── evaluation.py           # Leaderboard & model metrics routes
│   │   └── prediction.py           # Real-time severity inference routes
│   ├── services/
│   │   ├── data_service.py         # In-memory dataset session & EDA engine
│   │   ├── preprocessing_service.py# Leakage prevention, encoders, scalers
│   │   ├── training_service.py     # Model training factory & metric calculations
│   │   ├── evaluation_service.py   # Benchmark ranking & confusion matrices
│   │   └── prediction_service.py   # Inference & factor explainability engine
│   ├── uploads/                    # Uploaded CSV storage
│   ├── processed/                  # Processed datasets
│   └── models/                     # Serialized .joblib models & scalers
│
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── components/
│       │   ├── Sidebar.jsx          # 9-Step navigation sidebar
│       │   ├── Header.jsx           # Top status bar & quick sample loader
│       │   ├── StepNavigation.jsx   # Prev / Next step buttons
│       │   ├── StatCard.jsx         # Metric summary cards
│       │   ├── LoadingSpinner.jsx   # Animated loading indicator
│       │   └── EmptyState.jsx       # Fallback states
│       ├── pages/
│       │   ├── DatasetUpload.jsx    # Step 01: Upload Dataset
│       │   ├── AccidentAnalysis.jsx # Step 02: Accident Analysis
│       │   ├── DescriptiveStats.jsx # Step 03: Descriptive Statistics
│       │   ├── MissingValues.jsx    # Step 04: Missing Values Analysis
│       │   ├── EDA.jsx              # Step 05: Exploratory Data Analysis
│       │   ├── DataCleaning.jsx     # Step 06: Data Preprocessing
│       │   ├── ModelTraining.jsx    # Step 07: Model Training
│       │   ├── ModelEvaluation.jsx  # Step 08: Model Evaluation
│       │   └── Prediction.jsx       # Step 09: Predict Accident Severity
│       └── services/
│           └── api.js               # Axios API client
│
└── README.md
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** & **npm**

---

### Step 1: Start the Backend Server

1. Open a terminal in the root `RoadSafe/` directory.
2. Install Python dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```
3. Launch the FastAPI backend server:
   ```bash
   python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
   ```
   The backend API will start at `http://127.0.0.1:8000`. You can test interactive API docs at `http://127.0.0.1:8000/docs`.

---

### Step 2: Start the Frontend Application

1. Open a second terminal and navigate to the `frontend/` folder:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
2. Open your browser and navigate to:
   ```
   http://localhost:5173
   ```

---

## 🎯 How to Use the Application

1. **Step 01 (Upload)**:
   - Drag & drop your Kaggle `US_Accidents_March23.csv` file OR click **"Quick Load US Accidents Sample (12k)"** in the top bar to load 12,000 realistic records instantly.
   - Verify the detected schema and click **Continue to 02 Accident Analysis**.
2. **Step 02 to 05 (EDA & Profiling)**:
   - Navigate through **Accident Analysis**, **Descriptive Statistics**, **Missing Values**, and **EDA Visualizations** to inspect interactive charts and distributions.
3. **Step 06 (Preprocessing)**:
   - Choose your Test Set ratio (e.g. 20%) and click **"Run Preprocessing Pipeline"**.
   - Watch the step-by-step cleaning journal execute with zero data leakage.
4. **Step 07 (Model Training)**:
   - Select your models (e.g. Random Forest, XGBoost, LightGBM, Logistic Regression).
   - Click **"Train Selected Models"** to train models on the backend.
5. **Step 08 (Model Evaluation)**:
   - Inspect the benchmark leaderboard, Macro F1 comparisons, 4×4 Confusion Matrix, and Feature Importances.
6. **Step 09 (Predict Accident Severity)**:
   - Adjust atmospheric sliders (temperature, visibility, precipitation), toggles (traffic signals, junctions), and time.
   - Click **"Predict Accident Severity"** to view real-time multi-class probabilities, severity badges, and road safety advisories.

---

## 🛡️ Machine Learning Design Principles

- **Classification Formulation**: Formulated strictly as a multi-class classification problem ($k=4$), rather than continuous regression.
- **Data Leakage Safeguards**: Post-accident variables such as clearance duration derived from `End_Time` are explicitly eliminated from the feature set.
- **Stratified Partitioning**: Class ratios are preserved across training and testing splits.
- **Class Imbalance Mitigation**: Class balancing weights and Macro F1 ranking protect against minority severity class oversight.
