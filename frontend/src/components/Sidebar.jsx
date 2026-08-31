import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  UploadCloud,
  Activity,
  BarChart3,
  SearchCode,
  PieChart,
  Cpu,
  BrainCircuit,
  Award,
  Compass,
  ShieldAlert,
  ChevronRight
} from 'lucide-react';

const STEPS = [
  { id: 1, path: '/', name: '01 Upload Dataset', short: 'Upload', icon: UploadCloud, desc: 'CSV & Target Config' },
  { id: 2, path: '/accident-analysis', name: '02 Accident Analysis', short: 'Analysis', icon: Activity, desc: 'Dataset Overview' },
  { id: 3, path: '/descriptive-stats', name: '03 Descriptive Stats', short: 'Stats', icon: BarChart3, desc: 'Numerical & Categorical' },
  { id: 4, path: '/missing-values', name: '04 Missing Values', short: 'Missing', icon: SearchCode, desc: 'Missing & Treatments' },
  { id: 5, path: '/eda', name: '05 Accident EDA', short: 'EDA', icon: PieChart, desc: 'Interactive Visuals' },
  { id: 6, path: '/preprocessing', name: '06 Preprocessing', short: 'Pipeline', icon: Cpu, desc: 'Cleaning & Split' },
  { id: 7, path: '/model-training', name: '07 Model Training', short: 'Training', icon: BrainCircuit, desc: '10 ML Algorithms' },
  { id: 8, path: '/model-evaluation', name: '08 Model Evaluation', short: 'Evaluation', icon: Award, desc: 'Leaderboard & Metrics' },
  { id: 9, path: '/prediction', name: '09 Predict Severity', short: 'Predict', icon: Compass, desc: 'Interactive Simulator' },
];

export default function Sidebar({ systemStatus }) {
  const location = useLocation();

  const getCurrentStepIndex = () => {
    const found = STEPS.find(s => s.path === location.pathname);
    return found ? found.id : 1;
  };

  const currentStep = getCurrentStepIndex();

  return (
    <aside className="w-72 bg-[#0d1322] border-r border-slate-800 flex flex-col h-screen sticky top-0 select-none z-30">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80 flex items-center space-x-3 bg-gradient-to-r from-indigo-950/40 via-transparent to-transparent">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/25 border border-indigo-400/30">
          <ShieldAlert className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold text-white tracking-wide flex items-center gap-1.5">
            US ACCIDENTS <span className="text-xs px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 font-mono">AI</span>
          </h1>
          <p className="text-[11px] text-slate-400">Severity Analytics & ML Platform</p>
        </div>
      </div>

      {/* Progress Bar Header */}
      <div className="px-5 py-3.5 bg-slate-900/60 border-b border-slate-800/60">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-slate-400 font-medium">9-Step ML Pipeline</span>
          <span className="text-indigo-400 font-semibold font-mono">{currentStep} / 9</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-1.5 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${(currentStep / 9) * 100}%` }}
          />
        </div>
      </div>

      {/* Step Navigation Menu */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {STEPS.map((step) => {
          const Icon = step.icon;
          const isActive = location.pathname === step.path;
          const isPassed = step.id < currentStep;

          return (
            <NavLink
              key={step.id}
              to={step.path}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600/90 to-indigo-700/80 text-white shadow-md shadow-indigo-900/30 border border-indigo-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`
              }
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : isPassed
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-slate-800 text-slate-400 group-hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <div className={`truncate ${isActive ? 'text-white font-semibold' : 'text-slate-300'}`}>
                    {step.name}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate group-hover:text-slate-400">
                    {step.desc}
                  </div>
                </div>
              </div>
              <ChevronRight
                className={`w-3.5 h-3.5 flex-shrink-0 transition-transform ${
                  isActive ? 'text-white translate-x-0.5' : 'text-slate-600 group-hover:text-slate-400'
                }`}
              />
            </NavLink>
          );
        })}
      </nav>

      {/* Dataset State Pill */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-900/40">
        <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800 text-[11px] space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Active Dataset:</span>
            <span className={`font-mono font-semibold px-1.5 py-0.5 rounded text-[10px] ${systemStatus?.has_data ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
              {systemStatus?.has_data ? 'Loaded' : 'No Data'}
            </span>
          </div>
          {systemStatus?.has_data && (
            <>
              <div className="text-slate-300 font-medium truncate" title={systemStatus?.filename}>
                📁 {systemStatus?.filename}
              </div>
              <div className="flex items-center justify-between text-slate-400 pt-0.5 text-[10px]">
                <span>{systemStatus?.rows?.toLocaleString()} rows</span>
                <span className="text-indigo-400 font-semibold">{systemStatus?.target_col || 'Severity'}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
