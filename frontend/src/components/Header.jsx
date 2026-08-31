import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Database, Sparkles, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { loadSampleDataset } from '../services/api';

const STEP_TITLES = {
  '/': { title: 'Upload Dataset & Schema Detection', step: 'Step 01' },
  '/accident-analysis': { title: 'Accident Dataset High-Level Overview', step: 'Step 02' },
  '/descriptive-stats': { title: 'Descriptive & Distributional Statistics', step: 'Step 03' },
  '/missing-values': { title: 'Missing Values & Imputation Strategy', step: 'Step 04' },
  '/eda': { title: 'Exploratory Data Analysis & Spatial Trends', step: 'Step 05' },
  '/preprocessing': { title: 'ML Pipeline & Data Leakage Prevention', step: 'Step 06' },
  '/model-training': { title: 'Multi-Class Classifier Training Hub', step: 'Step 07' },
  '/model-evaluation': { title: 'Leaderboard & Multi-Class Metrics', step: 'Step 08' },
  '/prediction': { title: 'Interactive Severity Inference Simulator', step: 'Step 09' },
};

export default function Header({ systemStatus, onRefreshStatus }) {
  const location = useLocation();
  const [loadingSample, setLoadingSample] = React.useState(false);
  const currentInfo = STEP_TITLES[location.pathname] || { title: 'US Accidents ML Analytics', step: 'Pipeline' };

  const handleQuickLoadSample = async () => {
    try {
      setLoadingSample(true);
      await loadSampleDataset(12000);
      if (onRefreshStatus) await onRefreshStatus();
    } catch (err) {
      console.error('Failed to load sample:', err);
    } finally {
      setLoadingSample(false);
    }
  };

  return (
    <header className="h-16 bg-[#0e1626]/80 backdrop-blur-md border-b border-slate-800/80 px-8 flex items-center justify-between sticky top-0 z-20">
      {/* Title & Current Step */}
      <div className="flex items-center space-x-3">
        <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
          {currentInfo.step}
        </span>
        <h2 className="text-base font-semibold text-white tracking-tight">
          {currentInfo.title}
        </h2>
      </div>

      {/* Action Buttons & System State */}
      <div className="flex items-center space-x-4">
        {!systemStatus?.has_data && (
          <button
            onClick={handleQuickLoadSample}
            disabled={loadingSample}
            className="flex items-center space-x-2 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-cyan-900/20 transition-all border border-cyan-400/30"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-200" />
            <span>{loadingSample ? 'Loading 12k Sample...' : 'Quick Load Sample (12k)'}</span>
          </button>
        )}

        {systemStatus?.has_data && (
          <div className="hidden md:flex items-center space-x-3 text-xs bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
            <div className="flex items-center space-x-1.5 text-slate-300">
              <Database className="w-3.5 h-3.5 text-indigo-400" />
              <span className="font-mono text-slate-200">{systemStatus.rows?.toLocaleString()}</span>
              <span className="text-slate-500">rows</span>
            </div>
            <span className="text-slate-700">|</span>
            <div className="flex items-center space-x-1.5 text-slate-300">
              <span className="text-slate-500">Target:</span>
              <span className="font-semibold text-emerald-400 font-mono">{systemStatus.target_col}</span>
            </div>
            {systemStatus.has_models && (
              <>
                <span className="text-slate-700">|</span>
                <div className="flex items-center space-x-1.5 text-indigo-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{systemStatus.models_count} Models Ready</span>
                </div>
              </>
            )}
          </div>
        )}

        <button
          onClick={onRefreshStatus}
          title="Refresh System Status"
          className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors border border-slate-700/50"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
