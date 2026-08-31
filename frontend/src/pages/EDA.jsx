import React, { useState, useEffect } from 'react';
import { 
  PieChart as PieChartIcon, 
  Clock, 
  MapPin, 
  CloudRain, 
  GitBranch, 
  Grid, 
  BarChart3, 
  Compass, 
  TrendingUp, 
  Activity,
  Layers
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ScatterChart,
  Scatter,
  ZAxis
} from 'recharts';
import { getEDAData } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StepNavigation from '../components/StepNavigation';

const TABS = [
  { id: 'severity', label: 'Accident Severity', icon: PieChartIcon },
  { id: 'time', label: 'Time & Temporal Trends', icon: Clock },
  { id: 'geographic', label: 'Geographic Analysis', icon: MapPin },
  { id: 'weather', label: 'Weather Impact', icon: CloudRain },
  { id: 'road', label: 'Road Infrastructure', icon: GitBranch },
  { id: 'correlation', label: 'Correlation Heatmap', icon: Grid },
];

const SEVERITY_COLORS = {
  1: '#10b981', // green
  2: '#3b82f6', // blue
  3: '#f59e0b', // amber
  4: '#ef4444', // red
};

export default function EDA({ systemStatus }) {
  const [loading, setLoading] = useState(true);
  const [edaData, setEdaData] = useState(null);
  const [activeTab, setActiveTab] = useState('severity');

  useEffect(() => {
    fetchEDA();
  }, [systemStatus]);

  const fetchEDA = async () => {
    try {
      setLoading(true);
      const res = await getEDAData();
      setEdaData(res);
    } catch (err) {
      console.error(err);
      setEdaData(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Generating interactive exploratory data analytics & distributions..." />;
  }

  if (!edaData || !systemStatus?.has_data) {
    return (
      <EmptyState
        title="Dataset Required for Visual EDA"
        description="Please upload or load the US Accidents sample dataset in Step 01 to generate exploratory charts."
        onLoaded={fetchEDA}
      />
    );
  }

  const {
    severity_distribution = [],
    time_analysis = {},
    geographic_analysis = {},
    weather_analysis = {},
    road_analysis = [],
    correlation_analysis = {}
  } = edaData;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Step 05: Exploratory Data Analysis (EDA)</h1>
        <p className="text-sm text-slate-400 mt-1">
          Interactive multi-dimensional visual analytics covering severity distribution, temporal peaks, spatial clusters, weather impacts, and roadway infrastructure.
        </p>
      </div>

      {/* Tabs Menu */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-slate-900/80 border border-slate-800">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-950/50 border border-indigo-500/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: SEVERITY ANALYSIS */}
      {activeTab === 'severity' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Severity Distribution Donut Chart */}
            <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <PieChartIcon className="w-4 h-4 text-indigo-400" />
                <span>Severity Class Proportion (%)</span>
              </h3>
              <div className="h-72 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={severity_distribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={100}
                      paddingAngle={4}
                      dataKey="count"
                    >
                      {severity_distribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color || '#6366f1'} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="p-3 bg-slate-900 border border-slate-700 rounded-xl shadow-xl text-xs space-y-1">
                              <p className="font-bold text-white">{data.name}</p>
                              <p className="text-cyan-300 font-mono">Count: {data.count.toLocaleString()} cases</p>
                              <p className="text-emerald-400 font-mono">Share: {data.percentage}%</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Severity Absolute Counts Bar Chart */}
            <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-cyan-400" />
                <span>Accident Volume by Severity Level</span>
              </h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={severity_distribution} margin={{ top: 20, right: 20, left: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="p-3 bg-slate-900 border border-slate-700 rounded-xl shadow-xl text-xs font-mono">
                              <p className="font-bold text-white">{data.name}</p>
                              <p className="text-indigo-400">Total: {data.count.toLocaleString()}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                      {severity_distribution.map((entry, index) => (
                        <Cell key={`bar-${index}`} fill={entry.color || '#6366f1'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Severity Class Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {severity_distribution.map((sev) => (
              <div
                key={sev.severity}
                className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between space-y-2"
                style={{ borderLeftColor: sev.color, borderLeftWidth: '4px' }}
              >
                <div>
                  <span className="text-[11px] font-mono text-slate-400">Severity {sev.severity}</span>
                  <h4 className="text-xl font-bold text-white font-mono mt-0.5">{sev.count.toLocaleString()}</h4>
                </div>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800/80">
                  <span className="text-slate-400">{sev.percentage}% of total</span>
                  <span className="font-mono text-[11px] font-bold" style={{ color: sev.color }}>Level {sev.severity}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: TIME ANALYSIS */}
      {activeTab === 'time' && (
        <div className="space-y-6">
          {/* Hourly Rush Hour Curve */}
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-400" />
                  <span>Diurnal Accident Frequency by Hour of Day (00:00 - 23:00)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Highlights distinct morning (07:00-09:00) and evening (16:00-18:00) peak rush hour collision spikes.
                </p>
              </div>
            </div>
            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={time_analysis.hourly || []} margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="hour" tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="p-3 bg-slate-900 border border-slate-700 rounded-xl shadow-xl text-xs font-mono">
                            <p className="font-bold text-white">{data.hour} Hours</p>
                            <p className="text-indigo-400 font-bold">{data.count.toLocaleString()} Accidents</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} dot={{ fill: '#818cf8', r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Day of Week */}
            <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-cyan-400" />
                <span>Accidents by Day of Week</span>
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={time_analysis.daily || []} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="day" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Monthly Trend */}
            <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span>Seasonal / Monthly Distribution</span>
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={time_analysis.monthly || []} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Weekday vs Weekend */}
            <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400" />
                <span>Weekday vs Weekend Volume</span>
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={time_analysis.weekend_comp || []} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="type" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: GEOGRAPHIC ANALYSIS */}
      {activeTab === 'geographic' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top 15 States */}
            <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-indigo-400" />
                <span>Top 15 States with Highest Accident Count</span>
              </h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={geographic_analysis.top_states || []} layout="vertical" margin={{ top: 10, right: 20, left: 20, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }} />
                    <YAxis dataKey="state" type="category" tick={{ fill: '#e2e8f0', fontSize: 11, fontWeight: 'bold' }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top 20 Cities */}
            <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-cyan-400" />
                <span>Top High-Density Accident Metro Areas</span>
              </h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={(geographic_analysis.top_cities || []).slice(0, 10)} layout="vertical" margin={{ top: 10, right: 20, left: 40, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }} />
                    <YAxis dataKey="city" type="category" tick={{ fill: '#e2e8f0', fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#06b6d4" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Spatial Scatter Plot (Latitude vs Longitude) */}
          {geographic_analysis.sample_points?.length > 0 && (
            <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Compass className="w-4 h-4 text-emerald-400" />
                    <span>Geographic Spatial Scatter (Latitude vs Longitude)</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Spatial cluster distribution across United States continental coordinates.
                  </p>
                </div>
                <span className="text-xs font-mono text-slate-400">{geographic_analysis.sample_points.length} Sample Points</span>
              </div>

              <div className="h-80 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis type="number" dataKey="lng" name="Longitude" unit="°" domain={[-125, -65]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis type="number" dataKey="lat" name="Latitude" unit="°" domain={[24, 50]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <Tooltip
                      cursor={{ strokeDasharray: '3 3' }}
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const pt = payload[0].payload;
                          return (
                            <div className="p-3 bg-slate-900 border border-slate-700 rounded-xl shadow-xl text-xs space-y-1 font-mono">
                              <p className="font-bold text-white">{pt.city}, {pt.state}</p>
                              <p className="text-cyan-300">Lat: {pt.lat}, Lng: {pt.lng}</p>
                              <p style={{ color: SEVERITY_COLORS[pt.severity] || '#6366f1' }}>Severity Level: {pt.severity}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Scatter data={geographic_analysis.sample_points} fill="#818cf8">
                      {geographic_analysis.sample_points.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={SEVERITY_COLORS[entry.severity] || '#818cf8'} fillOpacity={0.7} />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: WEATHER ANALYSIS */}
      {activeTab === 'weather' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Weather Conditions */}
            <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <CloudRain className="w-4 h-4 text-cyan-400" />
                <span>Accident Volume by Weather Condition</span>
              </h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weather_analysis.top_conditions || []} layout="vertical" margin={{ top: 10, right: 20, left: 40, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }} />
                    <YAxis dataKey="condition" type="category" tick={{ fill: '#e2e8f0', fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#06b6d4" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Weather Metrics vs Severity Average */}
            <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-amber-400" />
                <span>Mean Weather Indicators by Severity Level</span>
              </h3>
              <div className="space-y-3 pt-2">
                {(weather_analysis.metrics_vs_severity || []).map((metric) => (
                  <div key={metric.feature} className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                    <div className="text-xs font-semibold text-cyan-300 mb-2 font-mono">{metric.feature}</div>
                    <div className="grid grid-cols-4 gap-2">
                      {metric.values.map((v) => (
                        <div key={v.severity} className="text-center p-2 rounded-lg bg-slate-900 border border-slate-800">
                          <div className="text-[10px] text-slate-400 font-mono">Severity {v.severity}</div>
                          <div className="text-sm font-bold text-white font-mono mt-0.5">{v.avg_value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: ROAD INFRASTRUCTURE */}
      {activeTab === 'road' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-emerald-400" />
                <span>Roadway Infrastructure & Signage Presence Impact</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Comparison of accident prevalence and mean severity ratings across specific roadway infrastructure elements.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {road_analysis.map((item) => (
                <div key={item.feature} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold text-white">{item.feature}</h4>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      {item.present_percentage}% Present
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-center">
                      <div className="text-[10px] text-emerald-400">Present (Avg Sev)</div>
                      <div className="text-sm font-bold text-white mt-0.5">{item.avg_severity_present || 'N/A'}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-center">
                      <div className="text-[10px] text-slate-400">Absent (Avg Sev)</div>
                      <div className="text-sm font-bold text-slate-300 mt-0.5">{item.avg_severity_absent || 'N/A'}</div>
                    </div>
                  </div>

                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${item.present_percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: CORRELATION HEATMAP */}
      {activeTab === 'correlation' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Grid className="w-4 h-4 text-indigo-400" />
                <span>Numerical Feature Pearson Correlation Matrix</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Pairwise correlation coefficients across continuous accident metrics and severity.
              </p>
            </div>

            {correlation_analysis.features?.length > 0 ? (
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4">
                <table className="w-full text-center text-xs border-collapse">
                  <thead>
                    <tr>
                      <th className="p-2 text-left text-slate-400 font-mono text-[10px]">Feature</th>
                      {correlation_analysis.features.map((feat) => (
                        <th key={feat} className="p-2 text-slate-300 font-mono text-[10px] whitespace-nowrap">
                          {feat}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40">
                    {correlation_analysis.matrix.map((row) => (
                      <tr key={row.feature}>
                        <td className="p-2 text-left font-semibold text-cyan-300 font-mono text-[11px] whitespace-nowrap">
                          {row.feature}
                        </td>
                        {row.correlations.map((cell) => {
                          const val = cell.value;
                          const isPos = val > 0;
                          const intensity = Math.min(Math.abs(val), 1);
                          const bg = isPos
                            ? `rgba(99, 102, 241, ${intensity * 0.7})`
                            : `rgba(244, 63, 94, ${intensity * 0.7})`;

                          return (
                            <td
                              key={cell.x}
                              className="p-2 font-mono text-[10px] text-white"
                              style={{ backgroundColor: cell.x === row.feature ? 'rgba(255,255,255,0.05)' : bg }}
                              title={`${row.feature} vs ${cell.x}: ${val}`}
                            >
                              {val.toFixed(2)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-500 text-xs">
                Insufficient numerical features to construct correlation heatmap.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step Navigation */}
      <StepNavigation
        prevPath="/missing-values"
        prevLabel="Back to 04 Missing Values"
        nextPath="/preprocessing"
        nextLabel="Continue to 06 Preprocessing Pipeline"
      />
    </div>
  );
}
