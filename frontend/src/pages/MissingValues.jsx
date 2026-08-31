import React, { useState, useEffect } from 'react';
import { 
  SearchCode, 
  CheckCircle2, 
  AlertCircle, 
  AlertTriangle, 
  Info, 
  ArrowUpDown, 
  Layers, 
  ShieldCheck,
  Wrench,
  BarChart2
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { getMissingValues } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StepNavigation from '../components/StepNavigation';

export default function MissingValues({ systemStatus }) {
  const [loading, setLoading] = useState(true);
  const [missingData, setMissingData] = useState(null);
  const [sortField, setSortField] = useState('missing_percentage');
  const [sortAsc, setSortAsc] = useState(false);
  const [filterSeverity, setFilterSeverity] = useState('all');

  useEffect(() => {
    fetchMissingData();
  }, [systemStatus]);

  const fetchMissingData = async () => {
    try {
      setLoading(true);
      const res = await getMissingValues();
      setMissingData(res);
    } catch (err) {
      console.error(err);
      setMissingData(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Scanning column nullability & evaluating imputation strategies..." />;
  }

  if (!missingData || !systemStatus?.has_data) {
    return (
      <EmptyState
        title="Dataset Required for Missing Value Analysis"
        description="Please upload or load the US Accidents sample dataset in Step 01 to inspect missing values and recommended imputation plans."
        onLoaded={fetchMissingData}
      />
    );
  }

  const tableData = missingData.missing_table || [];
  const summary = missingData.summary_counts || {};

  // Filter
  const filteredData = tableData.filter((item) => {
    if (filterSeverity === 'all') return true;
    if (filterSeverity === 'none') return item.severity_level === 'No Missing Values';
    if (filterSeverity === 'low') return item.severity_level === 'Low Missing Values';
    if (filterSeverity === 'medium') return item.severity_level === 'Medium Missing Values';
    if (filterSeverity === 'high') return item.severity_level === 'High Missing Values';
    return true;
  });

  // Sort
  const sortedData = [...filteredData].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];
    if (typeof aVal === 'string') {
      return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    return sortAsc ? aVal - bVal : bVal - aVal;
  });

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  // Prepare chart data for top columns with missing values
  const chartData = tableData
    .filter((col) => col.missing > 0)
    .slice(0, 15)
    .map((col) => ({
      name: col.column,
      pct: col.missing_percentage,
      missing: col.missing,
      treatment: col.recommended_treatment,
    }));

  const getSeverityBadge = (level) => {
    switch (level) {
      case 'No Missing Values':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">0% Clean</span>;
      case 'Low Missing Values':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20">&lt; 5% Low</span>;
      case 'Medium Missing Values':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20">5-20% Medium</span>;
      case 'High Missing Values':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-rose-500/10 text-rose-400 border border-rose-500/20">&gt; 20% High</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Step 04: Missing Values Analysis</h1>
        <p className="text-sm text-slate-400 mt-1">
          Nullability diagnosis, severity threshold categorization, and formal algorithmic imputation recommendations prior to ML preprocessing.
        </p>
      </div>

      {/* Severity Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div 
          onClick={() => setFilterSeverity('none')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            filterSeverity === 'none' ? 'bg-emerald-950/40 border-emerald-500' : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>No Missing (0%)</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">{summary.none || 0}</div>
          <p className="text-[10px] text-slate-500 mt-1">Complete attributes</p>
        </div>

        <div 
          onClick={() => setFilterSeverity('low')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            filterSeverity === 'low' ? 'bg-blue-950/40 border-blue-500' : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Low (&lt; 5%)</span>
            <CheckCircle2 className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-blue-400">{summary.low || 0}</div>
          <p className="text-[10px] text-slate-500 mt-1">Minor imputation required</p>
        </div>

        <div 
          onClick={() => setFilterSeverity('medium')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            filterSeverity === 'medium' ? 'bg-amber-950/40 border-amber-500' : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Medium (5-20%)</span>
            <AlertCircle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400">{summary.medium || 0}</div>
          <p className="text-[10px] text-slate-500 mt-1">Moderate imputation impact</p>
        </div>

        <div 
          onClick={() => setFilterSeverity('high')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            filterSeverity === 'high' ? 'bg-rose-950/40 border-rose-500' : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>High (&gt; 20%)</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400">{summary.high || 0}</div>
          <p className="text-[10px] text-slate-500 mt-1">High sparsity columns</p>
        </div>
      </div>

      {/* Visual Missing Value Chart */}
      {chartData.length > 0 && (
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-indigo-400" />
                <span>Missing Value Percentage by Column</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Top attributes requiring treatment during the data cleaning pipeline.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {missingData.columns_with_missing} of {missingData.total_columns} columns contain nulls
            </span>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 25 }}>
                <XAxis 
                  dataKey="name" 
                  angle={-30} 
                  textAnchor="end" 
                  interval={0} 
                  tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }} 
                />
                <YAxis 
                  tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }} 
                  unit="%" 
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="p-3 bg-slate-900 border border-slate-700 rounded-xl shadow-xl text-xs space-y-1">
                          <p className="font-bold text-white font-mono">{data.name}</p>
                          <p className="text-rose-400 font-mono">Missing: {data.pct}% ({data.missing.toLocaleString()} rows)</p>
                          <p className="text-cyan-300 text-[11px]">Recommended: {data.treatment}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="pct" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.pct > 20 ? '#ef4444' : entry.pct > 5 ? '#f59e0b' : '#3b82f6'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Missing Values Table & Treatment Recommendations */}
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Wrench className="w-4 h-4 text-emerald-400" />
            <span>Missing Data Audit & Imputation Strategy Table</span>
          </h3>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setFilterSeverity('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filterSeverity === 'all' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              All Columns ({tableData.length})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/50 shadow-inner">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 font-mono text-[11px]">
              <tr>
                <th onClick={() => handleSort('column')} className="p-3.5 cursor-pointer hover:text-white">
                  <div className="flex items-center space-x-1">
                    <span>Feature Column</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th onClick={() => handleSort('data_type')} className="p-3.5 cursor-pointer hover:text-white">Type</th>
                <th onClick={() => handleSort('total')} className="p-3.5 cursor-pointer hover:text-white text-right">Total Rows</th>
                <th onClick={() => handleSort('missing')} className="p-3.5 cursor-pointer hover:text-white text-right">Missing Count</th>
                <th onClick={() => handleSort('missing_percentage')} className="p-3.5 cursor-pointer hover:text-white text-right">Missing %</th>
                <th className="p-3.5">Severity Class</th>
                <th className="p-3.5">Recommended Treatment (Step 06)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
              {sortedData.map((row) => (
                <tr key={row.column} className="hover:bg-slate-900/50 transition-colors">
                  <td className="p-3.5 font-semibold text-slate-200">{row.column}</td>
                  <td className="p-3.5 text-slate-500">{row.data_type}</td>
                  <td className="p-3.5 text-right text-slate-400">{row.total.toLocaleString()}</td>
                  <td className="p-3.5 text-right font-bold text-rose-400">{row.missing.toLocaleString()}</td>
                  <td className="p-3.5 text-right font-bold text-white">{row.missing_percentage}%</td>
                  <td className="p-3.5">{getSeverityBadge(row.severity_level)}</td>
                  <td className="p-3.5 font-sans">
                    <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 text-cyan-300 border border-slate-700 text-xs">
                      <Wrench className="w-3 h-3 text-cyan-400 flex-shrink-0" />
                      <span>{row.recommended_treatment}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300 flex items-start space-x-2.5">
          <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-indigo-400" />
          <span>
            <strong>Note:</strong> Strategies displayed above reflect analytical recommendations. Imputation and transformations will be actively applied during <strong>Step 06: Data Preprocessing</strong> without manual parameter overrides.
          </span>
        </div>
      </div>

      {/* Step Navigation */}
      <StepNavigation
        prevPath="/descriptive-stats"
        prevLabel="Back to 03 Descriptive Stats"
        nextPath="/eda"
        nextLabel="Continue to 05 Accident EDA"
      />
    </div>
  );
}
