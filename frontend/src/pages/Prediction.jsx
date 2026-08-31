import React, { useState, useEffect } from 'react';
import { 
  Compass, 
  MapPin, 
  Clock, 
  CloudRain, 
  GitBranch, 
  ShieldAlert, 
  Sparkles, 
  Play, 
  CheckCircle2, 
  AlertTriangle, 
  Layers, 
  Info,
  HelpCircle,
  Award,
  Zap,
  Flame,
  Sun,
  Moon
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell 
} from 'recharts';
import { getEvaluation, predictSeverity } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StepNavigation from '../components/StepNavigation';

const US_STATES = [
  'CA', 'TX', 'FL', 'NY', 'NC', 'PA', 'IL', 'GA', 'VA', 'OH',
  'AZ', 'WA', 'MI', 'TN', 'CO', 'SC', 'NJ', 'IN', 'OR', 'MN'
];

const WEATHER_CONDITIONS = [
  'Fair', 'Clear', 'Mostly Cloudy', 'Partly Cloudy', 'Overcast',
  'Light Rain', 'Rain', 'Heavy Rain', 'Fog', 'Light Snow', 'Thunderstorm', 'Haze'
];

const PRESETS = [
  {
    id: 'severe_blizzard',
    name: 'Severe Storm / Major Junction',
    desc: 'Dense fog, heavy rain, high crosswind, highway junction',
    icon: Flame,
    color: 'border-rose-500/40 text-rose-300 bg-rose-500/10 hover:bg-rose-500/20',
    data: {
      State: 'NY',
      City: 'New York',
      Start_Lat: 40.7128,
      Start_Lng: -74.0060,
      'Distance(mi)': 2.8,
      Hour: 18,
      Day: 12,
      Month: 1,
      Year: 2023,
      Day_Of_Week: 4,
      Is_Weekend: 0,
      'Temperature(F)': 28.0,
      'Humidity(%)': 92.0,
      'Pressure(in)': 29.4,
      'Visibility(mi)': 0.5,
      'Wind_Speed(mph)': 32.0,
      'Precipitation(in)': 0.45,
      Weather_Condition: 'Heavy Rain',
      Traffic_Signal: false,
      Junction: true,
      Crossing: false,
      Railway: false,
      Stop: false,
      Bump: false,
      Roundabout: false,
      Give_Way: false,
      Station: false,
      Amenity: false,
      No_Exit: false,
      Traffic_Calming: false
    }
  },
  {
    id: 'rush_hour_commute',
    name: 'Evening Rush-Hour Congestion',
    desc: 'CA Interstate 405, 5:30 PM, heavy vehicle volume',
    icon: Zap,
    color: 'border-blue-500/40 text-blue-300 bg-blue-500/10 hover:bg-blue-500/20',
    data: {
      State: 'CA',
      City: 'Los Angeles',
      Start_Lat: 34.0522,
      Start_Lng: -118.2437,
      'Distance(mi)': 0.8,
      Hour: 17,
      Day: 15,
      Month: 6,
      Year: 2023,
      Day_Of_Week: 3,
      Is_Weekend: 0,
      'Temperature(F)': 72.0,
      'Humidity(%)': 58.0,
      'Pressure(in)': 29.95,
      'Visibility(mi)': 9.0,
      'Wind_Speed(mph)': 9.0,
      'Precipitation(in)': 0.0,
      Weather_Condition: 'Fair',
      Traffic_Signal: true,
      Junction: true,
      Crossing: false,
      Railway: false,
      Stop: false,
      Bump: false,
      Roundabout: false,
      Give_Way: false,
      Station: true,
      Amenity: false,
      No_Exit: false,
      Traffic_Calming: false
    }
  },
  {
    id: 'clear_suburban',
    name: 'Clear Daytime Urban Street',
    desc: 'Controlled traffic signal, 10 mi visibility, midday',
    icon: Sun,
    color: 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20',
    data: {
      State: 'TX',
      City: 'Austin',
      Start_Lat: 30.2672,
      Start_Lng: -97.7431,
      'Distance(mi)': 0.2,
      Hour: 12,
      Day: 20,
      Month: 5,
      Year: 2023,
      Day_Of_Week: 1,
      Is_Weekend: 0,
      'Temperature(F)': 82.0,
      'Humidity(%)': 45.0,
      'Pressure(in)': 30.05,
      'Visibility(mi)': 10.0,
      'Wind_Speed(mph)': 6.0,
      'Precipitation(in)': 0.0,
      Weather_Condition: 'Clear',
      Traffic_Signal: true,
      Junction: false,
      Crossing: true,
      Railway: false,
      Stop: false,
      Bump: false,
      Roundabout: false,
      Give_Way: false,
      Station: false,
      Amenity: false,
      No_Exit: false,
      Traffic_Calming: false
    }
  },
  {
    id: 'late_night_rural',
    name: 'Late-Night Rural Highway',
    desc: '2 AM, dark conditions, high speed, isolated corridor',
    icon: Moon,
    color: 'border-amber-500/40 text-amber-300 bg-amber-500/10 hover:bg-amber-500/20',
    data: {
      State: 'OH',
      City: 'Columbus',
      Start_Lat: 39.9612,
      Start_Lng: -82.9988,
      'Distance(mi)': 1.9,
      Hour: 2,
      Day: 7,
      Month: 10,
      Year: 2022,
      Day_Of_Week: 5,
      Is_Weekend: 1,
      'Temperature(F)': 48.0,
      'Humidity(%)': 80.0,
      'Pressure(in)': 29.8,
      'Visibility(mi)': 4.0,
      'Wind_Speed(mph)': 16.0,
      'Precipitation(in)': 0.08,
      Weather_Condition: 'Overcast',
      Traffic_Signal: false,
      Junction: false,
      Crossing: false,
      Railway: false,
      Stop: false,
      Bump: false,
      Roundabout: false,
      Give_Way: false,
      Station: false,
      Amenity: false,
      No_Exit: false,
      Traffic_Calming: false
    }
  }
];

export default function Prediction({ systemStatus }) {
  const [loading, setLoading] = useState(true);
  const [evalData, setEvalData] = useState(null);
  const [selectedModelId, setSelectedModelId] = useState('');
  const [predicting, setPredicting] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [error, setError] = useState(null);
  const [activePreset, setActivePreset] = useState('severe_blizzard');

  // Form Inputs initialized with preset 1
  const [formData, setFormData] = useState(PRESETS[0].data);

  useEffect(() => {
    fetchModelsAndInit();
  }, [systemStatus]);

  const fetchModelsAndInit = async () => {
    try {
      setLoading(true);
      const res = await getEvaluation();
      setEvalData(res);
      let initialModel = '';
      if (res.best_model?.id) {
        initialModel = res.best_model.id;
        setSelectedModelId(res.best_model.id);
      } else if (res.leaderboard?.length > 0) {
        initialModel = res.leaderboard[0].id;
        setSelectedModelId(res.leaderboard[0].id);
      }

      // Automatically run baseline prediction so the dashboard is immediately populated
      if (initialModel) {
        executeInference(formData, initialModel);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const executeInference = async (dataToPredict, modelIdToUse) => {
    try {
      setPredicting(true);
      setError(null);

      const updatedData = { ...dataToPredict };
      updatedData.Is_Weekend = (updatedData.Day_Of_Week >= 5) ? 1 : 0;
      updatedData.Sunrise_Sunset = (updatedData.Hour >= 6 && updatedData.Hour <= 19) ? 'Day' : 'Night';
      updatedData.Civil_Twilight = (updatedData.Hour >= 6 && updatedData.Hour <= 20) ? 'Day' : 'Night';

      const res = await predictSeverity(updatedData, modelIdToUse || selectedModelId);
      setPredictionResult(res);
    } catch (err) {
      setError(err.response?.data?.detail || 'Inference error occurred.');
    } finally {
      setPredicting(false);
    }
  };

  const handleApplyPreset = (preset) => {
    setActivePreset(preset.id);
    setFormData(preset.data);
    executeInference(preset.data, selectedModelId);
  };

  const handleInputChange = (field, value) => {
    setActivePreset(null);
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleToggle = (field) => {
    setActivePreset(null);
    setFormData((prev) => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  if (!systemStatus?.has_data) {
    return (
      <EmptyState
        title="Dataset & Trained Model Required"
        description="Please upload the dataset in Step 01, run Preprocessing, and train models in Step 07 before performing live accident severity predictions."
      />
    );
  }

  const trainedModels = evalData?.leaderboard || [];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Step 09: Predict Accident Severity</h1>
        <p className="text-sm text-slate-400 mt-1">
          Interactive multi-feature scenario simulator. Adjust atmospheric conditions, roadway geometry, and temporal parameters to compute real-time severity levels, class probabilities, and explainability factors.
        </p>
      </div>

      {/* Realistic Scenario Quick Presets */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 font-mono">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>1-Click Real-World Crash Scenarios</span>
          </span>
          <span className="text-[11px] text-slate-500">Loads realistic atmospheric & geometric conditions</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PRESETS.map((preset) => {
            const Icon = preset.icon;
            const isSelected = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className={`p-3.5 rounded-xl border text-left transition-all ${preset.color} ${
                  isSelected ? 'ring-2 ring-indigo-400/60 shadow-lg shadow-indigo-950/50 scale-[1.02]' : 'opacity-80 hover:opacity-100'
                }`}
              >
                <div className="flex items-center space-x-2 mb-1">
                  <Icon className="w-4 h-4" />
                  <span className="font-bold text-xs text-white">{preset.name}</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">{preset.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Model Selector Banner & Predict Action */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-300">Active Inference Classifier</h3>
            <p className="text-[11px] text-slate-500">Select any algorithm trained in Step 08.</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={selectedModelId}
            onChange={(e) => {
              setSelectedModelId(e.target.value);
              executeInference(formData, e.target.value);
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none focus:border-indigo-500"
          >
            {trainedModels.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} {m.is_best ? '★ (Top Ranked)' : ''} — F1: {(m.f1_macro * 100).toFixed(1)}%
              </option>
            ))}
          </select>

          <button
            onClick={() => executeInference(formData, selectedModelId)}
            disabled={predicting}
            className="flex items-center space-x-2 px-6 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-semibold shadow-lg shadow-indigo-900/40 border border-indigo-400/40 transition-all cursor-pointer disabled:opacity-50 flex-shrink-0"
          >
            {predicting ? (
              <>
                <div className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                <span>Simulating...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-white fill-white" />
                <span>Run Severity Simulation</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* PREDICTION RESULTS DASHBOARD (Top Spotlight) */}
      {predictionResult && (
        <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/50 border border-indigo-500/40 shadow-2xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
            <div className="flex items-start space-x-4">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-bold font-mono shadow-xl border flex-shrink-0"
                style={{ backgroundColor: predictionResult.severity_meta?.color }}
              >
                SEV {predictionResult.predicted_severity}
              </div>
              <div>
                <span className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-md border ${predictionResult.severity_meta?.badge_class}`}>
                  {predictionResult.severity_meta?.risk_level} Risk Impact
                </span>
                <h2 className="text-2xl font-bold text-white font-mono mt-1">
                  {predictionResult.severity_meta?.title} — {predictionResult.severity_meta?.label}
                </h2>
                <p className="text-xs text-slate-300 mt-1 max-w-xl">
                  {predictionResult.severity_meta?.description}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-right font-mono">
              <div className="text-[10px] text-slate-400 uppercase">Model Confidence</div>
              <div className="text-2xl font-bold text-emerald-400">{predictionResult.confidence}%</div>
              <div className="text-[10px] text-slate-500">{predictionResult.model_used?.name}</div>
            </div>
          </div>

          {/* Probability Breakdown & Factors Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Probability Breakdown Chart */}
            <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <h3 className="text-xs font-semibold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>Multi-Class Probability Distribution</span>
              </h3>

              <div className="h-56 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={predictionResult.probabilities} layout="vertical" margin={{ top: 5, right: 30, left: 35, bottom: 5 }}>
                    <XAxis type="number" unit="%" domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }} />
                    <YAxis dataKey="name" type="category" tick={{ fill: '#e2e8f0', fontSize: 11, fontFamily: 'monospace' }} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono">
                              <p className="font-bold text-white">{data.name}</p>
                              <p className="text-emerald-400">Probability: {data.probability}%</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="probability" radius={[0, 4, 4, 0]}>
                      {predictionResult.probabilities.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Explainability / Top Factors */}
            <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <h3 className="text-xs font-semibold text-white flex items-center gap-2">
                <Info className="w-4 h-4 text-cyan-400" />
                <span>Prediction Explanation & Top Contributing Drivers</span>
              </h3>

              <div className="space-y-2 pt-1">
                {predictionResult.top_factors?.map((f, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800/80 flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                        <span>{f.factor}</span>
                        <span className="text-[10px] font-mono text-cyan-400">({f.value})</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{f.description}</p>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 whitespace-nowrap">
                      {f.impact}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Safety & Incident Advisory */}
          {predictionResult.safety_advice?.length > 0 && (
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <span>Automated Highway Safety Recommendations</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-300 pt-1">
                {predictionResult.safety_advice.map((adv, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-slate-900/50 border border-slate-800">
                    {adv}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Interactive Input Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Section 1: Location & Coordinates */}
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
            <MapPin className="w-4 h-4 text-indigo-400" />
            <span>1. Geographic & Location Info</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-400 block mb-1">State:</label>
              <select
                value={formData.State}
                onChange={(e) => handleInputChange('State', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
              >
                {US_STATES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">City / Metro Area:</label>
              <input
                type="text"
                value={formData.City}
                onChange={(e) => handleInputChange('City', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">Latitude (°N):</label>
                <input
                  type="number"
                  step="0.0001"
                  value={formData.Start_Lat}
                  onChange={(e) => handleInputChange('Start_Lat', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Longitude (°W):</label>
                <input
                  type="number"
                  step="0.0001"
                  value={formData.Start_Lng}
                  onChange={(e) => handleInputChange('Start_Lng', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Accident Impact Extent Distance (miles):</label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={formData['Distance(mi)']}
                onChange={(e) => handleInputChange('Distance(mi)', parseFloat(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Temporal Parameters */}
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>2. Time & Calendar Context</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-slate-400">Hour of Day (0 - 23):</label>
                <span className="font-mono text-cyan-400 font-bold">{formData.Hour}:00 hrs</span>
              </div>
              <input
                type="range"
                min="0"
                max="23"
                value={formData.Hour}
                onChange={(e) => handleInputChange('Hour', parseInt(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">Month:</label>
                <select
                  value={formData.Month}
                  onChange={(e) => handleInputChange('Month', parseInt(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                >
                  {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, idx) => (
                    <option key={m} value={idx + 1}>{m}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Day of Week:</label>
                <select
                  value={formData.Day_Of_Week}
                  onChange={(e) => handleInputChange('Day_Of_Week', parseInt(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                >
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, idx) => (
                    <option key={d} value={idx}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">Day of Month:</label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={formData.Day}
                  onChange={(e) => handleInputChange('Day', parseInt(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Year:</label>
                <input
                  type="number"
                  value={formData.Year}
                  onChange={(e) => handleInputChange('Year', parseInt(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Weather Conditions */}
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
            <CloudRain className="w-4 h-4 text-emerald-400" />
            <span>3. Weather & Atmospheric Metrics</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-400 block mb-1">Weather Condition:</label>
              <select
                value={formData.Weather_Condition}
                onChange={(e) => handleInputChange('Weather_Condition', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
              >
                {WEATHER_CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>{cond}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">Temperature (°F):</label>
                <input
                  type="number"
                  value={formData['Temperature(F)']}
                  onChange={(e) => handleInputChange('Temperature(F)', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Visibility (mi):</label>
                <input
                  type="number"
                  step="0.5"
                  value={formData['Visibility(mi)']}
                  onChange={(e) => handleInputChange('Visibility(mi)', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">Humidity (%):</label>
                <input
                  type="number"
                  value={formData['Humidity(%)']}
                  onChange={(e) => handleInputChange('Humidity(%)', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Wind Speed (mph):</label>
                <input
                  type="number"
                  value={formData['Wind_Speed(mph)']}
                  onChange={(e) => handleInputChange('Wind_Speed(mph)', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Precipitation (in/hr):</label>
              <input
                type="number"
                step="0.05"
                min="0"
                value={formData['Precipitation(in)']}
                onChange={(e) => handleInputChange('Precipitation(in)', parseFloat(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Section 4: Road Features & Toggles */}
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
          <GitBranch className="w-4 h-4 text-amber-400" />
          <span>4. Road Infrastructure & Signage Elements (Click to Toggle)</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-1">
          {[
            { key: 'Traffic_Signal', label: 'Traffic Signal' },
            { key: 'Junction', label: 'Highway Junction' },
            { key: 'Crossing', label: 'Pedestrian Crossing' },
            { key: 'Railway', label: 'Railway Track' },
            { key: 'Stop', label: 'Stop Sign' },
            { key: 'Station', label: 'Transit Station' },
            { key: 'Bump', label: 'Speed Bump' },
            { key: 'Roundabout', label: 'Roundabout' },
            { key: 'Give_Way', label: 'Give Way / Yield' },
            { key: 'Amenity', label: 'Amenity Zone' },
            { key: 'No_Exit', label: 'Dead End / No Exit' },
            { key: 'Traffic_Calming', label: 'Traffic Calming' },
          ].map((item) => {
            const active = !!formData[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleToggle(item.key)}
                className={`p-3 rounded-xl border text-left text-xs font-medium transition-all ${
                  active
                    ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/50 shadow-md shadow-indigo-950/40'
                    : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-mono">{active ? '● ON' : '○ OFF'}</span>
                  <span className={`w-2 h-2 rounded-full ${active ? 'bg-indigo-400' : 'bg-slate-700'}`} />
                </div>
                <div className="font-semibold text-slate-200">{item.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step Navigation */}
      <StepNavigation
        prevPath="/model-evaluation"
        prevLabel="Back to 08 Model Evaluation"
      />
    </div>
  );
}
