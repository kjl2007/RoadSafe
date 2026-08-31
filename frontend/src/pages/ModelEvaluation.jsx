import React, { useState, useEffect } from 'react';
import { 
  Award, 
  BarChart3, 
  CheckCircle2, 
  Clock, 
  Target, 
  TrendingUp, 
  Layers, 
  Grid, 
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid, 
  Cell 
} from 'recharts';
import { getEvaluation, getModelDetails } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StepNavigation from '../components/StepNavigation';

export default function ModelEvaluation({ systemStatus }) {
  const [loading, setLoading] = useState(true);
  const [evalData, setEvalData] = useState(null);
  const [selectedModelId, setSelectedModelId] = useState(null);
  const [modelDetails, setModelDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    fetchEvaluation();
  }, [systemStatus]);

  const fetchEvaluation = async () => {
    try {
      setLoading(true);
      const res = await getEvaluation();
      setEvalData(res);
      if (res.best_model?.id) {
        setSelectedModelId(res.best_model.id);
        fetchDetails(res.best_model.id);
      }
    } catch (err) {
      console.error(err);
      setEvalData(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchDetails = async (modelId) => {
    try {
      setLoadingDetails(true);
      const res = await getModelDetails(modelId);
      setModelDetails(res.model_details || res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleSelectModel = (modelId) => {
    setSelectedModelId(modelId);
    fetchDetails(modelId);
  };

  if (loading) {
    return <LoadingSpinner message="Assembling model leaderboard, confusion matrices, and feature importances..." />;
  }

  if (!evalData || !evalData.has_results) {
    return (
      <EmptyState
        title="No Trained Models Available for Evaluation"
        description="Please train models in Step 07 before inspecting evaluation leaderboards, confusion matrices, and feature attributions."
      />
    );
  }

  const leaderboard = evalData.leaderboard || [];
  const bestModel = evalData.best_model;
  const comparisonCharts = evalData.comparison_charts || {};

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Step 08: Model Evaluation & Benchmark Leaderboard</h1>
        <p className="text-sm text-slate-400 mt-1">
          Comparative multi-metric performance rankings, multi-class confusion matrices (Severity 1–4), feature importances, and Macro-F1 optimization.
        </p>
      </div>

      {/* Best Model Spotlight Banner */}
      {bestModel && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950/80 via-slate-900 to-cyan-950/60 border border-indigo-500/40 shadow-xl shadow-indigo-950/30 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-300 text-slate-950 flex items-center justify-center flex-shrink-0 shadow-lg shadow-amber-500/20 font-bold">
              <Award className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 uppercase tracking-wide">
                  Top Recommended Classifier (Rank #1)
                </span>
              </div>
              <h2 className="text-xl font-bold text-white mt-1 font-mono tracking-tight">{bestModel.name}</h2>
              <p className="text-xs text-slate-300 mt-1 max-w-xl">
                Demonstrates highest harmonic balance across severe accident class imbalances (<span className="text-cyan-300 font-bold font-mono">Macro F1: {(bestModel.f1_macro * 100).toFixed(1)}%</span>).
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800 font-mono text-xs">
            <div className="text-center px-3 border-r border-slate-800">
              <div className="text-[10px] text-slate-400">Macro F1</div>
              <div className="text-base font-bold text-emerald-400 mt-0.5">{(bestModel.f1_macro * 100).toFixed(1)}%</div>
            </div>
            <div className="text-center px-3 border-r border-slate-800">
              <div className="text-[10px] text-slate-400">Accuracy</div>
              <div className="text-base font-bold text-white mt-0.5">{(bestModel.accuracy * 100).toFixed(1)}%</div>
            </div>
            <div className="text-center px-3">
              <div className="text-[10px] text-slate-400">Train Time</div>
              <div className="text-base font-bold text-cyan-400 mt-0.5">{bestModel.training_time}s</div>
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard Table */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-cyan-400" />
              <span>Multi-Class Evaluation Benchmark Leaderboard</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Ranked dynamically by Macro F1 to handle severe accident dataset class imbalance.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">{leaderboard.length} Algorithms Evaluated</span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60">
          <table className="w-full text-left text-xs border-collapse font-mono">
            <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 text-[11px]">
              <tr>
                <th className="p-3.5">Rank</th>
                <th className="p-3.5">Algorithm</th>
                <th className="p-3.5 text-right font-bold text-emerald-400">Macro F1 ★</th>
                <th className="p-3.5 text-right">Weighted F1</th>
                <th className="p-3.5 text-right">Accuracy</th>
                <th className="p-3.5 text-right">Precision (M)</th>
                <th className="p-3.5 text-right">Recall (M)</th>
                <th className="p-3.5 text-right">Time (s)</th>
                <th className="p-3.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {leaderboard.map((m) => {
                const isSelected = selectedModelId === m.id;
                return (
                  <tr
                    key={m.id}
                    onClick={() => handleSelectModel(m.id)}
                    className={`transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-950/40 border-l-4 border-indigo-500'
                        : 'hover:bg-slate-900/60'
                    }`}
                  >
                    <td className="p-3.5 font-bold">
                      {m.rank === 1 ? (
                        <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">#1 Top</span>
                      ) : (
                        `#${m.rank}`
                      )}
                    </td>
                    <td className="p-3.5 font-semibold text-white flex items-center space-x-2">
                      <span>{m.name}</span>
                      {m.is_best && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-sans">
                          Best
                        </span>
                      )}
                    </td>
                    <td className="p-3.5 text-right font-bold text-emerald-400">
                      {(m.f1_macro * 100).toFixed(1)}%
                    </td>
                    <td className="p-3.5 text-right text-slate-300">
                      {(m.f1_weighted * 100).toFixed(1)}%
                    </td>
                    <td className="p-3.5 text-right text-cyan-300">
                      {(m.accuracy * 100).toFixed(1)}%
                    </td>
                    <td className="p-3.5 text-right text-slate-400">
                      {(m.precision_macro * 100).toFixed(1)}%
                    </td>
                    <td className="p-3.5 text-right text-slate-400">
                      {(m.recall_macro * 100).toFixed(1)}%
                    </td>
                    <td className="p-3.5 text-right text-slate-400">
                      {m.training_time}s
                    </td>
                    <td className="p-3.5 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectModel(m.id);
                        }}
                        className={`px-2.5 py-1 rounded text-[11px] font-sans font-medium transition-all ${
                          isSelected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Metric Comparison Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Macro vs Weighted F1 Bar Chart */}
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-400" />
            <span>F1 Score Comparison across Models (%)</span>
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonCharts.f1_comparison || []} margin={{ top: 10, right: 20, left: 0, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" angle={-25} textAnchor="end" interval={0} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <YAxis unit="%" domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="macro_f1" name="Macro F1 (%)" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="weighted_f1" name="Weighted F1 (%)" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Training Time Comparison */}
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>Computational Training Latency (Seconds)</span>
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonCharts.time_comparison || []} margin={{ top: 10, right: 20, left: 0, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" angle={-25} textAnchor="end" interval={0} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <YAxis unit="s" tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }} />
                <Tooltip />
                <Bar dataKey="training_time_sec" name="Training Duration (s)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Model Deep-Dive (Confusion Matrix & Feature Importance) */}
      {modelDetails && (
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div>
              <div className="text-xs font-mono text-indigo-400 font-semibold uppercase tracking-wide">Deep Dive Inspection</div>
              <h3 className="text-lg font-bold text-white font-mono mt-0.5">{modelDetails.name}</h3>
            </div>
            <div className="flex items-center space-x-3 text-xs font-mono">
              <span className="text-slate-400">Accuracy: <strong className="text-white">{(modelDetails.accuracy * 100).toFixed(1)}%</strong></span>
              <span className="text-slate-400">Macro F1: <strong className="text-emerald-400">{(modelDetails.f1_macro * 100).toFixed(1)}%</strong></span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 4x4 Confusion Matrix */}
            <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <h4 className="text-xs font-semibold text-white flex items-center gap-2">
                <Grid className="w-4 h-4 text-indigo-400" />
                <span>Confusion Matrix (Actual vs Predicted Severity)</span>
              </h4>
              <p className="text-[11px] text-slate-400">
                Evaluation counts across test samples for Severity classes 1, 2, 3, and 4.
              </p>

              {modelDetails.confusion_matrix?.length > 0 ? (
                <div className="overflow-x-auto pt-2">
                  <table className="w-full text-center text-xs border-collapse font-mono">
                    <thead>
                      <tr>
                        <th className="p-2 text-left text-slate-500 text-[10px]">Actual \ Pred</th>
                        {[1, 2, 3, 4].map((c) => (
                          <th key={c} className="p-2 text-cyan-300 text-[11px]">Pred Sev {c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {modelDetails.confusion_matrix.map((row, rIdx) => (
                        <tr key={row.actual}>
                          <td className="p-2.5 text-left font-bold text-slate-300">{row.actual}</td>
                          {[1, 2, 3, 4].map((c, cIdx) => {
                            const val = row[`pred_sev_${c}`] || 0;
                            const isDiagonal = rIdx === cIdx;
                            return (
                              <td
                                key={c}
                                className={`p-2.5 font-bold ${
                                  isDiagonal
                                    ? 'bg-indigo-600/30 text-emerald-300 border border-indigo-500/40'
                                    : val > 0 ? 'bg-slate-900 text-slate-300' : 'text-slate-600'
                                }`}
                              >
                                {val.toLocaleString()}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-xs text-slate-500 p-4">No confusion matrix available.</div>
              )}
            </div>

            {/* Feature Importance Ranking Chart */}
            <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <h4 className="text-xs font-semibold text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-amber-400" />
                <span>Feature Importance Attribution (Top 10 Drivers)</span>
              </h4>
              <p className="text-[11px] text-slate-400">
                Most influential predictive variables driving severity classification decisions.
              </p>

              {modelDetails.feature_importances?.length > 0 ? (
                <div className="h-64 w-full pt-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={modelDetails.feature_importances.slice(0, 10)} layout="vertical" margin={{ top: 5, right: 20, left: 35, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }} />
                      <YAxis dataKey="feature" type="category" tick={{ fill: '#e2e8f0', fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="importance" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="text-xs text-slate-500 p-4">
                  Feature importances are not directly available for this model architecture.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Step Navigation */}
      <StepNavigation
        prevPath="/model-training"
        prevLabel="Back to 07 Model Training"
        nextPath="/prediction"
        nextLabel="Continue to 09 Severity Prediction"
      />
    </div>
  );
}
