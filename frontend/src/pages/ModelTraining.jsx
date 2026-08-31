import React, { useState, useEffect } from 'react';
import { 
  BrainCircuit, 
  Play, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Sliders, 
  Sparkles, 
  CheckSquare, 
  Square, 
  Layers,
  Award,
  Zap
} from 'lucide-react';
import { getAvailableModels, trainModels, getTrainingStatus } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StepNavigation from '../components/StepNavigation';

export default function ModelTraining({ systemStatus, onTrainingComplete }) {
  const [loading, setLoading] = useState(true);
  const [availableModels, setAvailableModels] = useState([]);
  const [selectedModelIds, setSelectedModelIds] = useState([
    'logistic_regression',
    'decision_tree',
    'random_forest',
    'xgboost',
    'lightgbm',
  ]);
  const [sampleSize, setSampleSize] = useState('full');
  const [useClassWeights, setUseClassWeights] = useState(true);
  const [training, setTraining] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentModelName, setCurrentModelName] = useState('');
  const [trainingResults, setTrainingResults] = useState(null);
  const [trainingLogs, setTrainingLogs] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchModels();
  }, [systemStatus]);

  const fetchModels = async () => {
    try {
      setLoading(true);
      const res = await getAvailableModels();
      setAvailableModels(res.models || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleModel = (id) => {
    if (selectedModelIds.includes(id)) {
      setSelectedModelIds(selectedModelIds.filter((m) => m !== id));
    } else {
      setSelectedModelIds([...selectedModelIds, id]);
    }
  };

  const handleSelectAll = () => {
    setSelectedModelIds(availableModels.map((m) => m.id));
  };

  const handleDeselectAll = () => {
    setSelectedModelIds([]);
  };

  const handleTrain = async () => {
    if (selectedModelIds.length === 0) {
      setError('Please select at least one machine learning model to train.');
      return;
    }

    try {
      setTraining(true);
      setError(null);
      setProgress(10);
      setCurrentModelName('Initializing algorithms...');

      const sampleVal = sampleSize === 'full' ? null : parseInt(sampleSize);
      const res = await trainModels(selectedModelIds, sampleVal, useClassWeights);
      
      setTrainingResults(res);
      setTrainingLogs(res.logs || []);
      setProgress(100);
      setCurrentModelName('All models trained successfully!');
      
      if (onTrainingComplete) await onTrainingComplete();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed during model training cycle.');
    } finally {
      setTraining(false);
    }
  };

  if (!systemStatus?.has_data) {
    return (
      <EmptyState
        title="Dataset Required for Training"
        description="Please upload or load the US Accidents sample dataset in Step 01 and complete Preprocessing in Step 06 before training ML classifiers."
      />
    );
  }

  const modelCategoryBadges = {
    linear: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    tree: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    neighbors: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    neural_net: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Step 07: Machine Learning Model Training</h1>
        <p className="text-sm text-slate-400 mt-1">
          Train up to 10 multi-class accident severity classifiers with stratified sampling, automatic class weight balancing, and backend acceleration.
        </p>
      </div>

      {/* Hyperparameters & Controls Card */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Training Configuration & Hyperparameters</h3>
              <p className="text-xs text-slate-400">Configure sample size bounds and class imbalance compensations.</p>
            </div>
          </div>

          <button
            onClick={handleTrain}
            disabled={training || selectedModelIds.length === 0}
            className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 via-indigo-600 to-indigo-700 hover:from-cyan-500 hover:to-indigo-600 text-white text-xs font-semibold shadow-lg shadow-cyan-900/40 border border-cyan-400/40 transition-all cursor-pointer disabled:opacity-50 flex-shrink-0"
          >
            {training ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                <span>Training {selectedModelIds.length} Models...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 text-white fill-white" />
                <span>Train {selectedModelIds.length} Selected Models</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
          {/* Training Sample Size */}
          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium">Training Sample Subsetting:</label>
            <select
              value={sampleSize}
              onChange={(e) => setSampleSize(e.target.value)}
              disabled={training}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none focus:border-indigo-500"
            >
              <option value="full">Full Cleaned Dataset (~100%)</option>
              <option value="5000">5,000 Samples (Fastest)</option>
              <option value="10000">10,000 Samples (Recommended)</option>
              <option value="25000">25,000 Samples</option>
              <option value="50000">50,000 Samples</option>
              <option value="100000">100,000 Samples</option>
            </select>
          </div>

          {/* Class Imbalance Weighting */}
          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium">Class Imbalance Compensation:</label>
            <label className="flex items-center space-x-2.5 p-2 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700">
              <input
                type="checkbox"
                checked={useClassWeights}
                onChange={(e) => setUseClassWeights(e.target.checked)}
                disabled={training}
                className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0"
              />
              <span className="text-slate-200 text-xs font-medium">Balanced Class Weights</span>
            </label>
          </div>

          {/* Target Info */}
          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium">Objective Function:</label>
            <div className="px-3 py-2 rounded-lg bg-slate-950/60 border border-slate-800 text-indigo-300 font-mono text-xs flex items-center justify-between">
              <span>Multi-Class Severity (1..4)</span>
              <span className="text-[10px] text-slate-500">Softmax / Log-Loss</span>
            </div>
          </div>
        </div>

        {/* Live Progress Bar if Training */}
        {training && (
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-cyan-400 font-semibold">{currentModelName}</span>
              <span className="text-slate-400">{progress}%</span>
            </div>
            <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
              <div
                className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Model Selection Checkbox Grid (10 Models) */}
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-indigo-400" />
              <span>Select Classifiers to Train ({selectedModelIds.length} of {availableModels.length} Selected)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Select any combination or all 10 algorithms for comparative benchmarking.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleSelectAll}
              disabled={training}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700"
            >
              Select All (10)
            </button>
            <button
              onClick={handleDeselectAll}
              disabled={training}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700"
            >
              Deselect All
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
          {availableModels.map((m) => {
            const isSelected = selectedModelIds.includes(m.id);
            const badgeStyle = modelCategoryBadges[m.type] || 'bg-slate-800 text-slate-300';

            return (
              <div
                key={m.id}
                onClick={() => !training && toggleModel(m.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                  isSelected
                    ? 'bg-gradient-to-r from-indigo-950/40 to-slate-900 border-indigo-500/50 shadow-md shadow-indigo-950/30'
                    : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 opacity-70'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className="mt-0.5">
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 text-indigo-400" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-600" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="text-xs font-bold text-white">{m.name}</h4>
                      <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded border ${badgeStyle}`}>
                        {m.type}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-snug">{m.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Training Summary & Status Cards (Post Training) */}
      {trainingResults && (
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Training Results & Best Model Spotlight</span>
            </h3>
            <span className="text-xs font-mono text-emerald-400">
              {trainingResults.trained_count} Models Ready
            </span>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/60 to-cyan-950/40 border border-indigo-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Recommended Model</div>
                <div className="text-base font-bold text-white font-mono">{trainingResults.best_model_name}</div>
              </div>
            </div>

            <div className="text-xs text-slate-300">
              Ranked #1 based on balanced <span className="text-cyan-300 font-mono font-bold">Macro F1 Score</span> on holdout test set.
            </div>
          </div>

          {/* Quick Logs Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/50">
            <table className="w-full text-left text-xs border-collapse font-mono">
              <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 text-[11px]">
                <tr>
                  <th className="p-3">Algorithm</th>
                  <th className="p-3 text-right">Training Time</th>
                  <th className="p-3 text-right">Accuracy</th>
                  <th className="p-3 text-right">Macro F1</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {trainingLogs.map((log) => (
                  <tr key={log.model_id} className="hover:bg-slate-900/50">
                    <td className="p-3 font-semibold text-white">{log.name}</td>
                    <td className="p-3 text-right text-slate-400">{log.training_time}s</td>
                    <td className="p-3 text-right text-cyan-300 font-bold">{log.accuracy ? (log.accuracy * 100).toFixed(1) + '%' : 'N/A'}</td>
                    <td className="p-3 text-right text-emerald-400 font-bold">{log.f1_macro ? (log.f1_macro * 100).toFixed(1) + '%' : 'N/A'}</td>
                    <td className="p-3 text-right">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Step Navigation */}
      <StepNavigation
        prevPath="/preprocessing"
        prevLabel="Back to 06 Preprocessing"
        nextPath="/model-evaluation"
        nextLabel="Continue to 08 Model Evaluation"
        onNextCheck={() => {
          if (!systemStatus?.has_models && !trainingResults) {
            setError('Please click "Train Selected Models" before proceeding to the evaluation leaderboard.');
            return false;
          }
          return true;
        }}
      />
    </div>
  );
}
