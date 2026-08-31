import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Search, 
  ArrowUpDown, 
  Filter, 
  Hash, 
  FileText, 
  ChevronLeft, 
  ChevronRight,
  TrendingUp,
  Layers,
  Sparkles
} from 'lucide-react';
import { getDescriptiveStats } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StepNavigation from '../components/StepNavigation';

export default function DescriptiveStats({ systemStatus }) {
  const [loading, setLoading] = useState(true);
  const [statsData, setStatsData] = useState(null);
  const [activeTab, setActiveTab] = useState('numerical'); // 'numerical' | 'categorical'
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState('column');
  const [sortAsc, setSortAsc] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  useEffect(() => {
    fetchStats();
  }, [systemStatus]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await getDescriptiveStats();
      setStatsData(res);
    } catch (err) {
      console.error(err);
      setStatsData(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Calculating descriptive statistical metrics (mean, std, quantiles)..." />;
  }

  if (!statsData || !systemStatus?.has_data) {
    return (
      <EmptyState
        title="Dataset Required for Statistical Profiling"
        description="Please upload a CSV or load the sample US Accidents dataset to compute descriptive statistics."
        onLoaded={fetchStats}
      />
    );
  }

  const numStats = statsData.numerical_stats || [];
  const catStats = statsData.categorical_stats || [];
  const summary = statsData.summary || {};

  // Filter based on active tab & search query
  const rawList = activeTab === 'numerical' ? numStats : catStats;
  const filteredList = rawList.filter((item) =>
    item.column.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Sorting
  const sortedList = [...filteredList].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];
    if (typeof aVal === 'string') {
      return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    return sortAsc ? (aVal - bVal) : (bVal - aVal);
  });

  // Pagination
  const totalPages = Math.ceil(sortedList.length / rowsPerPage) || 1;
  const paginatedList = sortedList.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Step 03: Descriptive Statistics</h1>
        <p className="text-sm text-slate-400 mt-1">
          Parametric and non-parametric distributions: central tendency, variance, percentiles (Q1, Median, Q3), and cardinal frequencies.
        </p>
      </div>

      {/* Summary Chips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center border border-cyan-500/20">
            <Hash className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Numerical Features</div>
            <div className="text-lg font-bold font-mono text-white">{summary.num_numerical || 0}</div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Categorical Features</div>
            <div className="text-lg font-bold font-mono text-white">{summary.num_categorical || 0}</div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Boolean Flags</div>
            <div className="text-lg font-bold font-mono text-white">{summary.num_boolean || 0}</div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Target Classes</div>
            <div className="text-lg font-bold font-mono text-amber-400">{summary.target_classes_count || 4} Levels</div>
          </div>
        </div>
      </div>

      {/* Interactive Controls & Tabs */}
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Numerical vs Categorical Toggle */}
          <div className="flex items-center space-x-2 p-1 rounded-xl bg-slate-950 border border-slate-800 w-fit">
            <button
              onClick={() => {
                setActiveTab('numerical');
                setSortField('column');
                setCurrentPage(1);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'numerical'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Numerical Distribution ({numStats.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('categorical');
                setSortField('column');
                setCurrentPage(1);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'categorical'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Categorical Overview ({catStats.length})
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search column name..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-indigo-500 placeholder-slate-600"
            />
          </div>
        </div>

        {/* Statistical Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800/80 bg-slate-950/40 shadow-inner">
          {activeTab === 'numerical' ? (
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                <tr>
                  <th onClick={() => handleSort('column')} className="p-3.5 cursor-pointer hover:text-white">
                    <div className="flex items-center space-x-1">
                      <span>Column</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th onClick={() => handleSort('count')} className="p-3.5 cursor-pointer hover:text-white text-right">Count</th>
                  <th onClick={() => handleSort('mean')} className="p-3.5 cursor-pointer hover:text-white text-right">Mean (μ)</th>
                  <th onClick={() => handleSort('std')} className="p-3.5 cursor-pointer hover:text-white text-right">Std Dev (σ)</th>
                  <th onClick={() => handleSort('min')} className="p-3.5 cursor-pointer hover:text-white text-right">Min</th>
                  <th onClick={() => handleSort('q25')} className="p-3.5 cursor-pointer hover:text-white text-right">25% (Q1)</th>
                  <th onClick={() => handleSort('median')} className="p-3.5 cursor-pointer hover:text-white text-right">Median (50%)</th>
                  <th onClick={() => handleSort('q75')} className="p-3.5 cursor-pointer hover:text-white text-right">75% (Q3)</th>
                  <th onClick={() => handleSort('max')} className="p-3.5 cursor-pointer hover:text-white text-right">Max</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300 text-xs">
                {paginatedList.map((row) => (
                  <tr key={row.column} className="hover:bg-slate-900/60 transition-colors">
                    <td className="p-3.5 font-semibold text-cyan-300">{row.column}</td>
                    <td className="p-3.5 text-right text-slate-400">{row.count.toLocaleString()}</td>
                    <td className="p-3.5 text-right text-white font-medium">{row.mean}</td>
                    <td className="p-3.5 text-right text-slate-400">{row.std}</td>
                    <td className="p-3.5 text-right text-emerald-400">{row.min}</td>
                    <td className="p-3.5 text-right text-slate-300">{row.q25}</td>
                    <td className="p-3.5 text-right text-amber-300 font-bold">{row.median}</td>
                    <td className="p-3.5 text-right text-slate-300">{row.q75}</td>
                    <td className="p-3.5 text-right text-rose-400">{row.max}</td>
                  </tr>
                ))}
                {paginatedList.length === 0 && (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-slate-500 font-sans">
                      No numerical features found matching '{searchQuery}'
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                <tr>
                  <th onClick={() => handleSort('column')} className="p-3.5 cursor-pointer hover:text-white">
                    <div className="flex items-center space-x-1">
                      <span>Column</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th onClick={() => handleSort('count')} className="p-3.5 cursor-pointer hover:text-white text-right">Non-Null Count</th>
                  <th onClick={() => handleSort('unique')} className="p-3.5 cursor-pointer hover:text-white text-right">Unique Values</th>
                  <th onClick={() => handleSort('top')} className="p-3.5 cursor-pointer hover:text-white">Top Mode</th>
                  <th onClick={() => handleSort('freq')} className="p-3.5 cursor-pointer hover:text-white text-right">Top Frequency</th>
                  <th onClick={() => handleSort('missing')} className="p-3.5 cursor-pointer hover:text-white text-right">Missing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300 text-xs">
                {paginatedList.map((row) => (
                  <tr key={row.column} className="hover:bg-slate-900/60 transition-colors">
                    <td className="p-3.5 font-semibold text-indigo-300">{row.column}</td>
                    <td className="p-3.5 text-right text-slate-400">{row.count.toLocaleString()}</td>
                    <td className="p-3.5 text-right text-amber-300 font-bold">{row.unique.toLocaleString()}</td>
                    <td className="p-3.5 text-white font-medium truncate max-w-[200px]" title={row.top}>{row.top}</td>
                    <td className="p-3.5 text-right text-cyan-300">{row.freq.toLocaleString()}</td>
                    <td className="p-3.5 text-right text-rose-400">{row.missing.toLocaleString()}</td>
                  </tr>
                ))}
                {paginatedList.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500 font-sans">
                      No categorical features found matching '{searchQuery}'
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="flex items-center justify-between text-xs text-slate-400 pt-2 font-mono">
          <span>
            Showing {(currentPage - 1) * rowsPerPage + 1} to {Math.min(currentPage * rowsPerPage, sortedList.length)} of {sortedList.length} features
          </span>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 py-1 rounded bg-slate-950 border border-slate-800 text-slate-300">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Step Navigation */}
      <StepNavigation
        prevPath="/accident-analysis"
        prevLabel="Back to 02 Accident Analysis"
        nextPath="/missing-values"
        nextLabel="Continue to 04 Missing Values"
      />
    </div>
  );
}
