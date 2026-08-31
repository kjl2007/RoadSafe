import React from 'react';
import { Link } from 'react-router-dom';
import { Database, ArrowRight, Sparkles } from 'lucide-react';
import { loadSampleDataset } from '../services/api';

export default function EmptyState({ title = 'No Dataset Loaded', description = 'Please upload a CSV dataset or load the built-in US Accidents sample dataset to view this analysis.', onLoaded }) {
  const [loading, setLoading] = React.useState(false);

  const handleLoadSample = async () => {
    try {
      setLoading(true);
      await loadSampleDataset(12000);
      if (onLoaded) onLoaded();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center rounded-3xl border border-dashed border-slate-800 bg-slate-900/30 max-w-xl mx-auto my-12">
      <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 shadow-lg shadow-indigo-500/10">
        <Database className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
      <p className="text-xs text-slate-400 mb-6 leading-relaxed">{description}</p>
      
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={handleLoadSample}
          disabled={loading}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-cyan-900/20 transition-all border border-cyan-400/30"
        >
          <Sparkles className="w-4 h-4 text-cyan-200" />
          <span>{loading ? 'Generating Sample...' : 'Quick Load US Accidents Sample (12k)'}</span>
        </button>

        <Link
          to="/"
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 transition-all"
        >
          <span>Go to Step 01: Upload</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
