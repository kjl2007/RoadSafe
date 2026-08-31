import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  Play, 
  CheckCircle2, 
  AlertCircle, 
  Layers, 
  Split, 
  ShieldAlert, 
  Zap, 
  Clock, 
  Scale, 
  Sparkles,
  ArrowRight,
  Database
} from 'lucide-react';
import { runPreprocessing, getPreprocessingStatus } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StepNavigation from '../components/StepNavigation';

export default function DataCleaning({ systemStatus, onPipelineRun }) {
  const [running, setRunning] = useState(false);
  const [testSize, setTestSize] = useState(0.20);
  const [randomState, setRandomState] = useState(42);
  const [pipelineData, setPipelineData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStatus();
  }, [systemStatus]);

  const fetchStatus = async () => {
    try {
      const res = await getPreprocessingStatus();
      if (res.has_processed) {
        setPipelineData(res);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRunPipeline = async () => {
    try {
      setRunning(true);
      setError(null);
      const res = await runPreprocessing(testSize, randomState);
      setPipelineData({
        has_processed: true,
        step_logs: res.step_logs,
        stats: res.stats,
        features: res.features,
      });
      if (onPipelineRun) await onPipelineRun();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to execute preprocessing pipeline.');
    } finally {
      setRunning(false);
    }
  };

  if (!systemStatus?.has_data) {
    return (
      <EmptyState
        title="Dataset Required for Preprocessing"
        description="Please upload or load the US Accidents sample dataset in Step 01 before configuring and running data preprocessing."
      />
    );
  }

  const logs = pipelineData?.step_logs || [];
  const stats = pipelineData?.stats || {};
  const isProcessed = !!pipelineData?.has_processed;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Step 06: Data Preprocessing Pipeline</h1>
        <p className="text-sm text-slate-400 mt-1">
          Automated multi-stage feature engineering, missing imputation, categorical numerical encoding, standard scaling, data leakage prevention, and stratified dataset partitioning.
        </p>
      </div>

      {/* Leakage Prevention Callout */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start space-x-3">
        <ShieldAlert className="w-5 h-5 flex-shrink-0 text-amber-400 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold uppercase tracking-wider text-amber-300">Data Leakage Prevention Safeguard Active:</span>
          <p className="text-slate-300 leading-relaxed">
            Post-accident duration derived from <code className="bg-slate-900 px-1 py-0.5 rounded text-amber-200 font-mono">End_Time</code> and arbitrary incident identifiers (<code className="bg-slate-900 px-1 py-0.5 rounded text-amber-200 font-mono">ID, Description</code>) are strictly excluded. In real-world inference, accident duration is only known after traffic clearing, making it a critical leakage feature.
          </p>
        </div>
      </div>

      {/* Pipeline Config & Run Trigger Card */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Pipeline Execution Controls</h3>
              <p className="text-xs text-slate-400">Configure train/test split proportion and random seed generator.</p>
            </div>
          </div>

          <button
            onClick={handleRunPipeline}
            disabled={running}
            className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-semibold shadow-lg shadow-indigo-900/40 border border-indigo-400/40 transition-all cursor-pointer disabled:opacity-50 flex-shrink-0"
          >
            {running ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                <span>Running Pipeline Steps...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 text-white fill-white" />
                <span>{isProcessed ? 'Re-run Preprocessing Pipeline' : 'Run Preprocessing Pipeline'}</span>
              </>
            )}
          </button>
        </div>

        {/* Hyperparameter Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-xs">
          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium flex items-center gap-1.5">
              <Split className="w-3.5 h-3.5 text-indigo-400" />
              <span>Test Set Partition Size:</span>
            </label>
            <select
              value={testSize}
              onChange={(e) => setTestSize(parseFloat(e.target.value))}
              disabled={running}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none focus:border-indigo-500"
            >
              <option value="0.10">10% Test / 90% Train</option>
              <option value="0.20">20% Test / 80% Train (Recommended)</option>
              <option value="0.25">25% Test / 75% Train</option>
              <option value="0.30">30% Test / 70% Train</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span>Random Seed (Reproducibility):</span>
            </label>
            <input
              type="number"
              value={randomState}
              onChange={(e) => setRandomState(parseInt(e.target.value) || 42)}
              disabled={running}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-emerald-400" />
              <span>Partition Strategy:</span>
            </label>
            <div className="px-3 py-2 rounded-lg bg-slate-950/60 border border-slate-800 text-emerald-400 font-mono text-xs flex items-center justify-between">
              <span>Stratified by Severity</span>
              <span className="text-[10px] text-slate-500">Preserves Class Ratio</span>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Before / After Transformation Statistics */}
      {isProcessed && stats && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Before vs After Preprocessing Metrics</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 mb-1">Original Rows</div>
              <div className="text-sm font-bold font-mono text-white">{stats.original_rows?.toLocaleString()}</div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 mb-1">Cleaned Rows</div>
              <div className="text-sm font-bold font-mono text-emerald-400">{stats.cleaned_rows?.toLocaleString()}</div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 mb-1">Duplicates Dropped</div>
              <div className="text-sm font-bold font-mono text-rose-400">{stats.removed_duplicates || 0}</div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 mb-1">Missing Imputed</div>
              <div className="text-sm font-bold font-mono text-amber-400">{stats.missing_values_handled?.toLocaleString()}</div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 mb-1">Raw Features</div>
              <div className="text-sm font-bold font-mono text-slate-300">{stats.features_before_processing}</div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 mb-1">Final ML Features</div>
              <div className="text-sm font-bold font-mono text-cyan-400">{stats.features_after_processing}</div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 mb-1">Train Samples</div>
              <div className="text-sm font-bold font-mono text-indigo-400">{stats.training_samples?.toLocaleString()}</div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 mb-1">Test Samples</div>
              <div className="text-sm font-bold font-mono text-cyan-300">{stats.testing_samples?.toLocaleString()}</div>
            </div>
          </div>
        </div>
      )}

      {/* Step-by-Step Execution Log */}
      {logs.length > 0 && (
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Step-by-Step Pipeline Execution Journal</span>
            </h3>
            <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Completed in {stats.total_time_seconds || 0.5}s</span>
            </span>
          </div>

          <div className="space-y-3 pt-2">
            {logs.map((step) => (
              <div
                key={step.step}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-start justify-between gap-4"
              >
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center text-xs font-mono font-bold flex-shrink-0 mt-0.5">
                    {step.step}
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white flex items-center gap-2">
                      <span>{step.title}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                        {step.time_ms} ms
                      </span>
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{step.description}</p>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase flex-shrink-0">
                  {step.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Selected Feature List Pill Box */}
      {isProcessed && stats.feature_list && (
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
          <h4 className="text-xs font-semibold text-slate-300 flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <span>Active Model Features Engineered for ML ({stats.feature_list.length} Variables)</span>
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {stats.feature_list.map((feat) => (
              <span
                key={feat}
                className="px-2.5 py-1 rounded-lg bg-slate-950 text-indigo-300 border border-slate-800 text-[11px] font-mono shadow-inner"
              >
                {feat}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Step Navigation */}
      <StepNavigation
        prevPath="/eda"
        prevLabel="Back to 05 Accident EDA"
        nextPath="/model-training"
        nextLabel="Continue to 07 Model Training"
        onNextCheck={() => {
          if (!isProcessed) {
            setError('Please click "Run Preprocessing Pipeline" before continuing to model training.');
            return false;
          }
          return true;
        }}
      />
    </div>
  );
}
