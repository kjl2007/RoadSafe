import os
import json
import numpy as np
import pandas as pd
from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
PROCESSED_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "processed")
MODELS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "models")

for d in [UPLOAD_DIR, PROCESSED_DIR, MODELS_DIR]:
    os.makedirs(d, exist_ok=True)

class DataService:
    def __init__(self):
        self.raw_df: Optional[pd.DataFrame] = None
        self.filename: str = ""
        self.target_col: str = "Severity"
        self.metadata: Dict[str, Any] = {}
        self.processed_data: Optional[Dict[str, Any]] = None
        self.trained_models: Dict[str, Any] = {}
        self.evaluation_results: Dict[str, Any] = {}
        self.best_model_name: Optional[str] = None
        self.feature_columns: List[str] = []
        self.scaler = None
        self.encoders = {}

    def get_status(self) -> Dict[str, Any]:
        has_data = self.raw_df is not None
        has_processed = self.processed_data is not None
        has_models = len(self.trained_models) > 0
        return {
            "has_data": has_data,
            "filename": self.filename,
            "target_col": self.target_col,
            "rows": len(self.raw_df) if has_data else 0,
            "cols": len(self.raw_df.columns) if has_data else 0,
            "has_processed": has_processed,
            "has_models": has_models,
            "models_count": len(self.trained_models),
            "best_model": self.best_model_name
        }

    def load_csv(self, file_path: str, filename: str, target_col: str = "Severity", max_rows: Optional[int] = 50000) -> Dict[str, Any]:
        try:
            # If max_rows is specified, read only up to max_rows to avoid freezing RAM on 3GB+ files
            if max_rows and max_rows > 0:
                df = pd.read_csv(file_path, nrows=max_rows, low_memory=False)
            else:
                # Read with memory optimization
                df = pd.read_csv(file_path, low_memory=False)

            self.raw_df = df
            self.filename = filename
            self.target_col = target_col if target_col in df.columns else ("Severity" if "Severity" in df.columns else df.columns[-1])
            self._update_metadata()
            return self.get_summary()
        except Exception as e:
            raise ValueError(f"Error loading CSV file: {str(e)}")

    def generate_sample_dataset(self, n_rows: int = 12000) -> Dict[str, Any]:
        """Generates a realistic sample dataset matching the US Accidents (2016-2023) schema."""
        np.random.seed(42)

        states_data = [
            ("CA", "Los Angeles", 34.0522, -118.2437),
            ("CA", "San Francisco", 37.7749, -122.4194),
            ("CA", "San Diego", 32.7157, -117.1611),
            ("TX", "Houston", 29.7604, -95.3698),
            ("TX", "Dallas", 32.7767, -96.7970),
            ("TX", "Austin", 30.2672, -97.7431),
            ("FL", "Miami", 25.7617, -80.1918),
            ("FL", "Orlando", 28.5383, -81.3792),
            ("NY", "New York", 40.7128, -74.0060),
            ("NC", "Charlotte", 35.2271, -80.8431),
            ("PA", "Philadelphia", 39.9526, -75.1652),
            ("IL", "Chicago", 41.8781, -87.6298),
            ("GA", "Atlanta", 33.7490, -84.3880),
            ("VA", "Richmond", 37.5407, -77.4360),
            ("OH", "Columbus", 39.9612, -82.9988),
            ("AZ", "Phoenix", 33.4484, -112.0740),
            ("WA", "Seattle", 47.6062, -122.3321),
            ("MI", "Detroit", 42.3314, -83.0458),
            ("TN", "Nashville", 36.1627, -86.7816),
            ("CO", "Denver", 39.7392, -104.9903),
        ]

        weather_conditions = [
            "Fair", "Clear", "Mostly Cloudy", "Partly Cloudy", "Overcast", 
            "Light Rain", "Rain", "Heavy Rain", "Fog", "Light Snow", "Thunderstorm"
        ]
        weather_probs = [0.35, 0.20, 0.15, 0.10, 0.08, 0.05, 0.03, 0.015, 0.015, 0.005, 0.005]

        # Generate timestamps across 2016-2023
        start_date = datetime(2018, 1, 1)
        end_date = datetime(2023, 3, 31)
        time_span_seconds = int((end_date - start_date).total_seconds())

        random_seconds = np.random.randint(0, time_span_seconds, size=n_rows)
        start_times = [start_date + timedelta(seconds=int(s)) for s in random_seconds]
        
        # Realistic duration between 15 mins to 3 hours
        durations = np.random.exponential(scale=45, size=n_rows) + 15
        end_times = [st + timedelta(minutes=float(dur)) for st, dur in zip(start_times, durations)]

        # Location assignment with state probabilities
        state_idx = np.random.choice(len(states_data), size=n_rows, p=[
            0.18, 0.08, 0.06, 0.10, 0.07, 0.05, 0.09, 0.05, 0.05, 0.04,
            0.04, 0.04, 0.03, 0.03, 0.025, 0.025, 0.02, 0.01, 0.005, 0.005
        ])

        states = [states_data[i][0] for i in state_idx]
        cities = [states_data[i][1] for i in state_idx]
        lat_bases = [states_data[i][2] for i in state_idx]
        lng_bases = [states_data[i][3] for i in state_idx]

        # Add jitter to coordinates
        start_lats = np.array(lat_bases) + np.random.normal(0, 0.08, n_rows)
        start_lngs = np.array(lng_bases) + np.random.normal(0, 0.08, n_rows)

        # Weather features
        temperatures = np.random.normal(62, 18, n_rows)
        temperatures = np.clip(temperatures, 5, 105)
        
        humidity = np.random.normal(65, 20, n_rows)
        humidity = np.clip(humidity, 10, 100)
        
        pressure = np.random.normal(29.9, 0.4, n_rows)
        pressure = np.clip(pressure, 28.0, 31.0)
        
        visibility = np.random.choice([10.0, 9.0, 7.0, 5.0, 3.0, 1.0, 0.5], size=n_rows, p=[0.70, 0.12, 0.08, 0.05, 0.03, 0.015, 0.005])
        wind_speed = np.random.exponential(scale=7.5, size=n_rows)
        wind_speed = np.clip(wind_speed, 0, 45)
        
        precipitation = np.where(np.random.rand(n_rows) < 0.15, np.random.exponential(0.08, n_rows), 0.0)
        precipitation = np.round(precipitation, 2)

        weather = np.random.choice(weather_conditions, size=n_rows, p=weather_probs)

        # Road features (boolean)
        traffic_signals = (np.random.rand(n_rows) < 0.18)
        junctions = (np.random.rand(n_rows) < 0.14)
        crossings = (np.random.rand(n_rows) < 0.10)
        stops = (np.random.rand(n_rows) < 0.03)
        railways = (np.random.rand(n_rows) < 0.015)
        station = (np.random.rand(n_rows) < 0.02)
        amenity = (np.random.rand(n_rows) < 0.018)
        bump = (np.random.rand(n_rows) < 0.002)
        give_way = (np.random.rand(n_rows) < 0.004)
        no_exit = (np.random.rand(n_rows) < 0.003)
        roundabout = (np.random.rand(n_rows) < 0.002)
        traffic_calming = (np.random.rand(n_rows) < 0.003)

        distance = np.random.exponential(scale=0.5, size=n_rows)
        distance = np.round(np.clip(distance, 0.0, 12.0), 3)

        # Determine Severity (1, 2, 3, 4) based on realistic conditions
        # Severity in US Accidents: 2 is overwhelmingly common (~70%), 3 is moderate (~15%), 4 is severe (~10%), 1 is minor (~5%)
        # More severe if bad weather, low visibility, high wind, junctions, night time
        severity_score = (
            1.8 +
            (10 - visibility) * 0.08 +
            (wind_speed > 25) * 0.35 +
            (precipitation > 0.1) * 0.4 +
            junctions * 0.3 +
            (distance > 1.0) * 0.4 +
            np.random.normal(0, 0.4, n_rows)
        )
        
        severities = np.ones(n_rows, dtype=int) * 2
        severities[severity_score < 1.7] = 1
        severities[(severity_score >= 1.7) & (severity_score < 2.4)] = 2
        severities[(severity_score >= 2.4) & (severity_score < 2.9)] = 3
        severities[severity_score >= 2.9] = 4

        # Twilight/Day-Night calculation
        hours = np.array([st.hour for st in start_times])
        is_day = (hours >= 6) & (hours <= 19)
        sunrise_sunset = np.where(is_day, "Day", "Night")
        civil_twilight = np.where((hours >= 6) & (hours <= 20), "Day", "Night")

        # Inject realistic minor missing values (e.g. 1-3% in weather/visibility/wind)
        precip_series = pd.Series(precipitation)
        precip_series.iloc[np.random.choice(n_rows, size=int(n_rows * 0.12), replace=False)] = np.nan
        
        wind_series = pd.Series(np.round(wind_speed, 1))
        wind_series.iloc[np.random.choice(n_rows, size=int(n_rows * 0.04), replace=False)] = np.nan

        vis_series = pd.Series(np.round(visibility, 1))
        vis_series.iloc[np.random.choice(n_rows, size=int(n_rows * 0.02), replace=False)] = np.nan

        temp_series = pd.Series(np.round(temperatures, 1))
        temp_series.iloc[np.random.choice(n_rows, size=int(n_rows * 0.02), replace=False)] = np.nan

        humid_series = pd.Series(np.round(humidity, 1))
        humid_series.iloc[np.random.choice(n_rows, size=int(n_rows * 0.02), replace=False)] = np.nan

        df = pd.DataFrame({
            "ID": [f"A-{i+1000000}" for i in range(n_rows)],
            "Severity": severities,
            "Start_Time": [st.strftime("%Y-%m-%d %H:%M:%S") for st in start_times],
            "End_Time": [et.strftime("%Y-%m-%d %H:%M:%S") for et in end_times],
            "Start_Lat": np.round(start_lats, 6),
            "Start_Lng": np.round(start_lngs, 6),
            "Distance(mi)": distance,
            "Street": [f"I-{np.random.choice([5, 10, 15, 80, 95, 405, 280])} Rd" for _ in range(n_rows)],
            "City": cities,
            "County": [f"{c} County" for c in cities],
            "State": states,
            "Zipcode": [f"{np.random.randint(10000, 99999)}" for _ in range(n_rows)],
            "Country": ["US"] * n_rows,
            "Timezone": ["US/Eastern" if s in ["NY", "FL", "NC", "PA", "GA", "VA", "OH"] else "US/Pacific" if s in ["CA", "WA"] else "US/Central" for s in states],
            "Temperature(F)": temp_series,
            "Humidity(%)": humid_series,
            "Pressure(in)": np.round(pressure, 2),
            "Visibility(mi)": vis_series,
            "Wind_Speed(mph)": wind_series,
            "Precipitation(in)": precip_series,
            "Weather_Condition": weather,
            "Amenity": amenity,
            "Bump": bump,
            "Crossing": crossings,
            "Give_Way": give_way,
            "Junction": junctions,
            "No_Exit": no_exit,
            "Railway": railways,
            "Roundabout": roundabout,
            "Station": station,
            "Stop": stops,
            "Traffic_Calming": traffic_calming,
            "Traffic_Signal": traffic_signals,
            "Sunrise_Sunset": sunrise_sunset,
            "Civil_Twilight": civil_twilight
        })

        sample_path = os.path.join(UPLOAD_DIR, "us_accidents_sample.csv")
        df.to_csv(sample_path, index=False)
        self.raw_df = df
        self.filename = "US_Accidents_March23_Sample.csv"
        self.target_col = "Severity"
        self._update_metadata()
        return self.get_summary()

    def _update_metadata(self):
        if self.raw_df is None:
            self.metadata = {}
            return

        df = self.raw_df
        total_rows, total_cols = df.shape
        mem_mb = round(df.memory_usage(deep=True).sum() / (1024 * 1024), 2)

        # Categorize column types
        num_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        if self.target_col in num_cols:
            num_cols.remove(self.target_col)
            
        bool_cols = df.select_dtypes(include=["bool"]).columns.tolist()
        
        # Also check object columns that are strictly True/False or boolean-like
        datetime_cols = []
        cat_cols = []
        for col in df.columns:
            if col in num_cols or col == self.target_col:
                continue
            if col in bool_cols:
                continue
            # Check if datetime
            if "time" in col.lower() or "date" in col.lower():
                try:
                    pd.to_datetime(df[col].dropna().head(100), format="mixed")
                    datetime_cols.append(col)
                    continue
                except:
                    pass
            # Check if boolean strings
            unique_vals = set(df[col].dropna().astype(str).str.lower().unique())
            if unique_vals.issubset({"true", "false", "0", "1", "t", "f"}):
                bool_cols.append(col)
            else:
                cat_cols.append(col)

        # Unique states / cities
        unique_states = int(df["State"].nunique()) if "State" in df.columns else 0
        unique_cities = int(df["City"].nunique()) if "City" in df.columns else 0

        # Date range
        date_range = "N/A"
        if "Start_Time" in df.columns:
            try:
                st_parsed = pd.to_datetime(df["Start_Time"].dropna(), errors='coerce', format="mixed")
                min_date = st_parsed.min().strftime("%Y-%m-%d")
                max_date = st_parsed.max().strftime("%Y-%m-%d")
                date_range = f"{min_date} to {max_date}"
            except:
                pass

        target_distribution = {}
        if self.target_col in df.columns:
            target_counts = df[self.target_col].value_counts().to_dict()
            target_distribution = {str(k): int(v) for k, v in sorted(target_counts.items())}

        self.metadata = {
            "filename": self.filename,
            "target_col": self.target_col,
            "total_rows": int(total_rows),
            "total_columns": int(total_cols),
            "memory_usage_mb": mem_mb,
            "numerical_columns": num_cols,
            "categorical_columns": cat_cols,
            "boolean_columns": bool_cols,
            "datetime_columns": datetime_cols,
            "all_columns": df.columns.tolist(),
            "column_types": {col: str(dtype) for col, dtype in df.dtypes.items()},
            "unique_states": unique_states,
            "unique_cities": unique_cities,
            "date_range": date_range,
            "target_distribution": target_distribution,
            "target_classes": sorted(list(target_distribution.keys()))
        }

    def get_summary(self) -> Dict[str, Any]:
        if self.raw_df is None:
            return {"error": "No dataset loaded"}
        
        preview = self.raw_df.head(20).fillna("").to_dict(orient="records")
        return {
            "metadata": self.metadata,
            "preview": preview,
            "columns": self.raw_df.columns.tolist(),
            "total_rows": len(self.raw_df),
            "total_columns": len(self.raw_df.columns)
        }

    def get_descriptive_stats(self) -> Dict[str, Any]:
        if self.raw_df is None:
            return {"error": "No dataset loaded"}

        df = self.raw_df
        # Numerical stats
        num_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        num_stats = []
        for col in num_cols:
            series = df[col].dropna()
            if len(series) == 0:
                continue
            q25, q50, q75 = np.percentile(series, [25, 50, 75])
            num_stats.append({
                "column": col,
                "count": int(series.count()),
                "mean": round(float(series.mean()), 4),
                "std": round(float(series.std()), 4),
                "min": round(float(series.min()), 4),
                "q25": round(float(q25), 4),
                "median": round(float(q50), 4),
                "q75": round(float(q75), 4),
                "max": round(float(series.max()), 4),
            })

        # Categorical stats
        cat_cols = df.select_dtypes(include=["object", "category", "bool"]).columns.tolist()
        cat_stats = []
        for col in cat_cols:
            series = df[col].dropna()
            if len(series) == 0:
                continue
            top_val = series.mode()[0] if len(series.mode()) > 0 else "N/A"
            top_freq = int(series.value_counts().iloc[0]) if len(series) > 0 else 0
            cat_stats.append({
                "column": col,
                "count": int(series.count()),
                "unique": int(series.nunique()),
                "top": str(top_val),
                "freq": top_freq,
                "missing": int(df[col].isnull().sum())
            })

        return {
            "numerical_stats": num_stats,
            "categorical_stats": cat_stats,
            "summary": {
                "num_numerical": len(num_stats),
                "num_categorical": len(cat_stats),
                "num_boolean": len(self.metadata.get("boolean_columns", [])),
                "target_classes_count": len(self.metadata.get("target_classes", []))
            }
        }

    def get_missing_values(self) -> Dict[str, Any]:
        if self.raw_df is None:
            return {"error": "No dataset loaded"}

        df = self.raw_df
        total_rows = len(df)
        missing_data = []

        num_cols = self.metadata.get("numerical_columns", [])
        bool_cols = self.metadata.get("boolean_columns", [])

        for col in df.columns:
            missing_count = int(df[col].isnull().sum())
            non_missing_count = total_rows - missing_count
            pct = round((missing_count / total_rows) * 100, 2) if total_rows > 0 else 0

            # Classification
            if pct == 0:
                severity_level = "No Missing Values"
            elif pct < 5.0:
                severity_level = "Low Missing Values"
            elif pct <= 20.0:
                severity_level = "Medium Missing Values"
            else:
                severity_level = "High Missing Values"

            # Recommended treatment
            if col in num_cols:
                treatment = "Median Imputation"
            elif col in bool_cols:
                treatment = "Mode / False Imputation"
            else:
                treatment = "Mode / Unknown Imputation"

            missing_data.append({
                "column": col,
                "total": total_rows,
                "missing": missing_count,
                "non_missing": non_missing_count,
                "missing_percentage": pct,
                "severity_level": severity_level,
                "recommended_treatment": treatment,
                "data_type": str(df[col].dtype)
            })

        # Sort descending by missing percentage
        missing_data.sort(key=lambda x: x["missing_percentage"], reverse=True)

        summary_counts = {
            "none": sum(1 for x in missing_data if x["severity_level"] == "No Missing Values"),
            "low": sum(1 for x in missing_data if x["severity_level"] == "Low Missing Values"),
            "medium": sum(1 for x in missing_data if x["severity_level"] == "Medium Missing Values"),
            "high": sum(1 for x in missing_data if x["severity_level"] == "High Missing Values"),
        }

        return {
            "missing_table": missing_data,
            "summary_counts": summary_counts,
            "total_columns": len(df.columns),
            "columns_with_missing": sum(1 for x in missing_data if x["missing"] > 0)
        }

    def get_eda_data(self) -> Dict[str, Any]:
        """Calculates server-side aggregated visualizations for EDA page to ensure lightning speed."""
        if self.raw_df is None:
            return {"error": "No dataset loaded"}

        df = self.raw_df

        # 1. Severity Distribution
        target_col = self.target_col if self.target_col in df.columns else "Severity"
        severity_dist = []
        if target_col in df.columns:
            counts = df[target_col].value_counts().sort_index()
            total = len(df)
            colors = {1: "#10b981", 2: "#3b82f6", 3: "#f59e0b", 4: "#ef4444"}
            names = {
                1: "Severity 1 (Minimal Delay)",
                2: "Severity 2 (Moderate Delay)",
                3: "Severity 3 (Significant Delay)",
                4: "Severity 4 (Severe / Major Closure)"
            }
            for val, cnt in counts.items():
                severity_dist.append({
                    "severity": int(val),
                    "name": names.get(int(val), f"Severity {val}"),
                    "count": int(cnt),
                    "percentage": round((cnt / total) * 100, 2),
                    "color": colors.get(int(val), "#6366f1")
                })

        # 2. Time Analysis
        time_analysis = {}
        if "Start_Time" in df.columns:
            try:
                st = pd.to_datetime(df["Start_Time"], errors="coerce", format="mixed")
                valid_st = st.dropna()

                # By Hour (0-23)
                hour_counts = valid_st.dt.hour.value_counts().sort_index()
                hourly = [{"hour": f"{h:02d}:00", "count": int(hour_counts.get(h, 0))} for h in range(24)]

                # By Day of Week (Monday to Sunday)
                days_order = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
                day_counts = valid_st.dt.day_name().value_counts()
                daily = [{"day": d, "count": int(day_counts.get(d, 0))} for d in days_order]

                # Weekday vs Weekend
                is_weekend = valid_st.dt.dayofweek >= 5
                weekend_comp = [
                    {"type": "Weekday", "count": int((~is_weekend).sum()), "avg_daily": round(int((~is_weekend).sum()) / 5, 1)},
                    {"type": "Weekend", "count": int(is_weekend.sum()), "avg_daily": round(int(is_weekend.sum()) / 2, 1)}
                ]

                # By Month
                months_order = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
                month_counts = valid_st.dt.strftime("%b").value_counts()
                monthly = [{"month": m, "count": int(month_counts.get(m, 0))} for m in months_order]

                # By Year
                year_counts = valid_st.dt.year.value_counts().sort_index()
                yearly = [{"year": str(y), "count": int(cnt)} for y, cnt in year_counts.items()]

                time_analysis = {
                    "hourly": hourly,
                    "daily": daily,
                    "weekend_comp": weekend_comp,
                    "monthly": monthly,
                    "yearly": yearly
                }
            except Exception as e:
                time_analysis = {"error": str(e)}

        # 3. Geographic Analysis
        geo_analysis = {}
        if "State" in df.columns:
            # Top 15 States
            state_counts = df["State"].value_counts().head(15)
            top_states = [{"state": s, "count": int(c)} for s, c in state_counts.items()]

            # State vs Severity Distribution
            state_sev = []
            top_10_states = df["State"].value_counts().head(10).index.tolist()
            if target_col in df.columns:
                ct = pd.crosstab(df[df["State"].isin(top_10_states)]["State"], df[target_col])
                for state in top_10_states:
                    if state in ct.index:
                        item = {"state": state}
                        for col in ct.columns:
                            item[f"severity_{col}"] = int(ct.loc[state, col])
                        state_sev.append(item)

            # Top 20 Cities
            city_counts = df["City"].value_counts().head(20) if "City" in df.columns else pd.Series()
            top_cities = [{"city": c, "count": int(cnt)} for c, cnt in city_counts.items()]

            # Coordinates sample for Map Plotting (up to 500 representative sample points)
            sample_geo = []
            if "Start_Lat" in df.columns and "Start_Lng" in df.columns:
                geo_df = df.dropna(subset=["Start_Lat", "Start_Lng"]).sample(min(400, len(df)), random_state=42)
                for _, r in geo_df.iterrows():
                    sample_geo.append({
                        "lat": float(r["Start_Lat"]),
                        "lng": float(r["Start_Lng"]),
                        "severity": int(r[target_col]) if target_col in r else 2,
                        "city": str(r.get("City", "")),
                        "state": str(r.get("State", ""))
                    })

            geo_analysis = {
                "top_states": top_states,
                "top_cities": top_cities,
                "state_severity": state_sev,
                "sample_points": sample_geo
            }

        # 4. Weather Analysis
        weather_analysis = {}
        if "Weather_Condition" in df.columns:
            top_weather = df["Weather_Condition"].value_counts().head(10)
            weather_condition_counts = [{"condition": str(w), "count": int(c)} for w, c in top_weather.items()]
            weather_analysis["top_conditions"] = weather_condition_counts

        # Weather Metrics vs Severity Average
        weather_vs_severity = []
        weather_features = ["Temperature(F)", "Humidity(%)", "Visibility(mi)", "Wind_Speed(mph)", "Precipitation(in)"]
        for feat in weather_features:
            if feat in df.columns and target_col in df.columns:
                grouped = df.groupby(target_col)[feat].mean().dropna().to_dict()
                weather_vs_severity.append({
                    "feature": feat,
                    "values": [{"severity": int(k), "avg_value": round(float(v), 2)} for k, v in grouped.items()]
                })
        weather_analysis["metrics_vs_severity"] = weather_vs_severity

        # 5. Road Conditions Analysis
        road_features = [
            "Traffic_Signal", "Junction", "Crossing", "Railway", "Stop", 
            "Bump", "Roundabout", "Station", "Give_Way", "Amenity", "No_Exit", "Traffic_Calming"
        ]
        road_analysis = []
        for feat in road_features:
            if feat in df.columns:
                # Calculate percentage True
                series = df[feat].astype(str).str.lower().isin(["true", "1", "t"])
                cnt_true = int(series.sum())
                cnt_false = int((~series).sum())
                pct_true = round((cnt_true / len(df)) * 100, 2)
                
                # Check avg severity with vs without this road feature
                avg_sev_present = 0.0
                avg_sev_absent = 0.0
                if target_col in df.columns:
                    avg_sev_present = round(float(df[series][target_col].mean()), 2) if cnt_true > 0 else 0.0
                    avg_sev_absent = round(float(df[~series][target_col].mean()), 2) if cnt_false > 0 else 0.0

                road_analysis.append({
                    "feature": feat.replace("_", " "),
                    "present_count": cnt_true,
                    "absent_count": cnt_false,
                    "present_percentage": pct_true,
                    "avg_severity_present": avg_sev_present,
                    "avg_severity_absent": avg_sev_absent
                })

        # 6. Correlation Matrix
        num_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        corr_data = {}
        if len(num_cols) > 1:
            # Select relevant numerical features to prevent giant unreadable matrix
            core_num = [c for c in ["Severity", "Distance(mi)", "Start_Lat", "Start_Lng", "Temperature(F)", "Humidity(%)", "Pressure(in)", "Visibility(mi)", "Wind_Speed(mph)", "Precipitation(in)"] if c in df.columns]
            if len(core_num) < 2:
                core_num = num_cols[:8]
            corr_df = df[core_num].corr().fillna(0).round(3)
            corr_matrix = []
            for r in corr_df.index:
                row_items = []
                for c in corr_df.columns:
                    row_items.append({"x": c, "y": r, "value": float(corr_df.loc[r, c])})
                corr_matrix.append({"feature": r, "correlations": row_items})
            corr_data = {
                "features": core_num,
                "matrix": corr_matrix
            }

        return {
            "severity_distribution": severity_dist,
            "time_analysis": time_analysis,
            "geographic_analysis": geo_analysis,
            "weather_analysis": weather_analysis,
            "road_analysis": road_analysis,
            "correlation_analysis": corr_data
        }

# Global singleton
data_service = DataService()
