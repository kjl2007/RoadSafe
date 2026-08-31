import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Hash, 
  MapPin, 
  Calendar, 
  Layers, 
  FileSpreadsheet, 
  HardDrive, 
  Tag, 
  Thermometer, 
  Compass, 
  Navigation,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import { getAccidentAnalysis } from '../services/api';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StepNavigation from '../components/StepNavigation';

export default function AccidentAnalysis({ systemStatus, onRefreshStatus }) {
  const [loading, setLoading] = useState(true);
  const [metadata, setMetadata] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAnalysis();
  }, [systemStatus]);

  const fetchAnalysis = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getAccidentAnalysis();
      setMetadata(res.metadata);
    } catch (err) {
      if (err.response?.status === 400) {
        setMetadata(null);
      } else {
        setError('Failed to fetch dataset analysis.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Scanning dataset features and computing schema metrics..." />;
  }

  if (!metadata || !systemStatus?.has_data) {
    return (
      <EmptyState
        title="No Dataset Loaded for Analysis"
        description="Please upload a CSV file or load the sample US Accidents dataset in Step 01 to view comprehensive feature analysis."
        onLoaded={fetchAnalysis}
      />
    );
  }

  const numCols = metadata.numerical_columns || [];
  const catCols = metadata.categorical_columns || [];
  const boolCols = metadata.boolean_columns || [];
  const dtCols = metadata.datetime_columns || [];
  const targetDistribution = metadata.target_distribution || {};

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Step 02: Accident Dataset Analysis</h1>
        <p className="text-sm text-slate-400 mt-1">
          High-level structural breakdown, feature type categorization, memory footprint, and geographic/temporal span of the active dataset.
        </p>
      </div>

      {/* Key Metric Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Accident Records"
          value={metadata.total_rows?.toLocaleString()}
          subtitle="Rows indexed in memory"
          icon={Hash}
          color="indigo"
          badge="Dataset Size"
        />
        <StatCard
          title="Total Features"
          value={metadata.total_columns}
          subtitle={`${numCols.length} num, ${catCols.length} cat, ${boolCols.length} bool`}
          icon={Layers}
          color="cyan"
          badge="Columns"
        />
        <StatCard
          title="Geographic Scope"
          value={`${metadata.unique_states} States`}
          subtitle={`${metadata.unique_cities?.toLocaleString()} unique US cities`}
          icon={MapPin}
          color="emerald"
          badge="Coverage"
        />
        <StatCard
          title="Temporal Span"
          value={metadata.date_range?.split(' to ')[0] || '2016-2023'}
          subtitle={metadata.date_range ? `To ${metadata.date_range?.split(' to ')[1] || 'Present'}` : 'Start_Time Range'}
          icon={Calendar}
          color="amber"
          badge="Date Range"
        />
      </div>

      {/* Secondary Meta Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <HardDrive className="w-5 h-5 text-indigo-400" />
            <div>
              <div className="text-xs text-slate-400">RAM Allocation</div>
              <div className="text-sm font-semibold font-mono text-white">{metadata.memory_usage_mb} MB</div>
            </div>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">Optimized</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Tag className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="text-xs text-slate-400">Target Variable</div>
              <div className="text-sm font-semibold font-mono text-emerald-400">{metadata.target_col}</div>
            </div>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">Multi-Class (1-4)</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <FileSpreadsheet className="w-5 h-5 text-cyan-400" />
            <div>
              <div className="text-xs text-slate-400">Active Source File</div>
              <div className="text-sm font-semibold font-mono text-white truncate max-w-[160px]">{metadata.filename}</div>
            </div>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">CSV</span>
        </div>
      </div>

      {/* Target Distribution Breakdown */}
      {Object.keys(targetDistribution).length > 0 && (
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-indigo-400" />
                <span>Target Class Distribution ({metadata.target_col})</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Severity rating assigned to accidents based on traffic impact and delay magnitude.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">{metadata.total_rows?.toLocaleString()} Total Cases</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
            {[1, 2, 3, 4].map((sev) => {
              const count = targetDistribution[String(sev)] || 0;
              const pct = metadata.total_rows > 0 ? ((count / metadata.total_rows) * 100).toFixed(1) : 0;
              const colors = {
                1: { border: 'border-emerald-500/30', bg: 'bg-emerald-500/10', text: 'text-emerald-400', bar: 'bg-emerald-500', name: 'Minor (Level 1)' },
                2: { border: 'border-blue-500/30', bg: 'bg-blue-500/10', text: 'text-blue-400', bar: 'bg-blue-500', name: 'Moderate (Level 2)' },
                3: { border: 'border-amber-500/30', bg: 'bg-amber-500/10', text: 'text-amber-400', bar: 'bg-amber-500', name: 'Significant (Level 3)' },
                4: { border: 'border-rose-500/30', bg: 'bg-rose-500/10', text: 'text-rose-400', bar: 'bg-rose-500', name: 'Severe Hazard (Level 4)' },
              }[sev];

              return (
                <div key={sev} className={`p-4 rounded-xl border ${colors.border} ${colors.bg} space-y-2`}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{colors.name}</span>
                    <span className={`font-mono font-bold ${colors.text}`}>{pct}%</span>
                  </div>
                  <div className="text-lg font-bold font-mono text-white">{count.toLocaleString()}</div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div className={`${colors.bar} h-1.5 rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Feature Categorization Sections */}
      <div className="space-y-6">
        <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span>Feature Type Taxonomy & Column Categorization</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Numerical Features */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Thermometer className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">Numerical Features</h3>
              </div>
              <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                {numCols.length} Columns
              </span>
            </div>

            <p className="text-xs text-slate-400">
              Continuous and discrete numeric metrics describing atmospheric conditions, distance, and coordinates.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {numCols.map((col) => (
                <span
                  key={col}
                  className="px-2.5 py-1 rounded-lg bg-slate-800/80 text-cyan-300 text-[11px] font-mono border border-slate-700/60 shadow-sm"
                >
                  {col}
                </span>
              ))}
              {numCols.length === 0 && <span className="text-xs text-slate-500">None detected</span>}
            </div>
          </div>

          {/* Categorical Features */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Navigation className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-semibold text-white">Categorical Features</h3>
              </div>
              <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                {catCols.length} Columns
              </span>
            </div>

            <p className="text-xs text-slate-400">
              Discrete labels representing locations, weather text descriptions, twilight phases, and spatial zones.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {catCols.map((col) => (
                <span
                  key={col}
                  className="px-2.5 py-1 rounded-lg bg-slate-800/80 text-indigo-300 text-[11px] font-mono border border-slate-700/60 shadow-sm"
                >
                  {col}
                </span>
              ))}
              {catCols.length === 0 && <span className="text-xs text-slate-500">None detected</span>}
            </div>
          </div>

          {/* Road / Boolean Features */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Compass className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-semibold text-white">Road & Boolean Features</h3>
              </div>
              <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {boolCols.length} Columns
              </span>
            </div>

            <p className="text-xs text-slate-400">
              Binary road infrastructure indicators (traffic signals, junctions, railway crossings, stop signs).
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {boolCols.map((col) => (
                <span
                  key={col}
                  className="px-2.5 py-1 rounded-lg bg-slate-800/80 text-emerald-300 text-[11px] font-mono border border-slate-700/60 shadow-sm"
                >
                  {col}
                </span>
              ))}
              {boolCols.length === 0 && <span className="text-xs text-slate-500">None detected</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Step Navigation */}
      <StepNavigation
        prevPath="/"
        prevLabel="Back to 01 Upload"
        nextPath="/descriptive-stats"
        nextLabel="Continue to 03 Descriptive Stats"
      />
    </div>
  );
}
