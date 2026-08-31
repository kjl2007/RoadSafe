import React, { useState, useEffect, useRef } from 'react';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  Database, 
  Target, 
  ArrowRight,
  Layers,
  HardDrive,
  Zap,
  Sliders
} from 'lucide-react';
import { uploadCSV, loadSampleDataset, setTargetColumn, getAccidentAnalysis } from '../services/api';
import StepNavigation from '../components/StepNavigation';

export default function DatasetUpload({ systemStatus, onDatasetLoaded }) {
  const [file, setFile] = useState(null);
  const [fileInfo, setFileInfo] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [loadingSample, setLoadingSample] = useState(false);
  const [summaryData, setSummaryData] = useState(null);
  const [selectedTarget, setSelectedTarget] = useState('Severity');
  const [rowLimit, setRowLimit] = useState('50000');
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    // If backend already has dataset loaded, fetch initial data
    if (systemStatus?.has_data) {
      fetchExistingDatasetInfo();
    }
  }, [systemStatus]);

  const fetchExistingDatasetInfo = async () => {
    try {
      const res = await getAccidentAnalysis();
      if (res.metadata) {
        setSelectedTarget(res.metadata.target_col || 'Severity');
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  };

  const handleFileSelected = (selectedFile) => {
    setError(null);
    setMessage(null);

    if (!selectedFile.name.endsWith('.csv')) {
      setError('Please upload a valid CSV (.csv) file.');
      return;
    }

    const sizeInMB = selectedFile.size / (1024 * 1024);
    const sizeFormatted = sizeInMB > 1024 
      ? (sizeInMB / 1024).toFixed(2) + ' GB' 
      : sizeInMB.toFixed(2) + ' MB';

    setFile(selectedFile);
    setFileInfo({
      name: selectedFile.name,
      size: sizeFormatted,
      isLarge: sizeInMB > 50,
    });
  };

  const handleUpload = async () => {
    if (!file) return;

    try {
      setUploading(true);
      setUploadProgress(10);
      setError(null);
      setMessage(null);

      const res = await uploadCSV(file, selectedTarget, rowLimit, (pct) => {
        setUploadProgress(pct);
      });

      setSummaryData(res.summary);
      setMessage(res.message || 'Dataset uploaded and processed successfully!');
      if (res.summary?.metadata?.target_col) {
        setSelectedTarget(res.summary.metadata.target_col);
      }
      if (onDatasetLoaded) await onDatasetLoaded();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to upload CSV. Please try again with Fast Mode (50k rows).');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleLoadSample = async () => {
    try {
      setLoadingSample(true);
      setError(null);
      setMessage(null);

      const res = await loadSampleDataset(12000);
      setSummaryData(res.summary);
      setMessage('Loaded 12,000 real US Accidents dataset records with full Kaggle feature schema.');
      if (res.summary?.metadata?.target_col) {
        setSelectedTarget(res.summary.metadata.target_col);
      }
      if (onDatasetLoaded) await onDatasetLoaded();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate sample dataset.');
    } finally {
      setLoadingSample(false);
    }
  };

  const handleTargetChange = async (newTarget) => {
    setSelectedTarget(newTarget);
    try {
      await setTargetColumn(newTarget);
      if (onDatasetLoaded) await onDatasetLoaded();
    } catch (err) {
      console.error(err);
    }
  };

  const metadata = summaryData?.metadata || (systemStatus?.has_data ? systemStatus : null);
  const previewRows = summaryData?.preview || [];
  const allColumns = metadata?.all_columns || [];
  const columnTypes = metadata?.column_types || {};

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Intro Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Step 01: Upload Dataset</h1>
          <p className="text-sm text-slate-400 mt-1">
            Upload the Kaggle US Accidents CSV dataset or instantly generate a 12k realistic sample adhering to the official 2016–2023 schema.
          </p>
        </div>

        <button
          onClick={handleLoadSample}
          disabled={loadingSample || uploading}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 via-indigo-600 to-indigo-700 hover:from-cyan-500 hover:to-indigo-600 text-white text-xs font-semibold shadow-lg shadow-indigo-900/30 border border-cyan-400/30 transition-all cursor-pointer flex-shrink-0"
        >
          <Sparkles className="w-4 h-4 text-cyan-200" />
          <span>{loadingSample ? 'Loading 12k Sample...' : 'Quick Load US Accidents Sample (12k)'}</span>
        </button>
      </div>

      {/* Notifications */}
      {message && (
        <div className="flex items-center space-x-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-400" />
          <span className="font-medium">{message}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center space-x-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 text-rose-400" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {/* Upload Drop Zone & Information */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Drop Zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`lg:col-span-2 rounded-2xl p-8 border-2 border-dashed flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
            isDragging
              ? 'border-indigo-400 bg-indigo-500/10 shadow-xl shadow-indigo-500/20'
              : 'border-slate-700 hover:border-slate-500 bg-slate-900/40 hover:bg-slate-900/60'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".csv"
            className="hidden"
          />

          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 group-hover:scale-110 transition-transform">
            <UploadCloud className="w-8 h-8" />
          </div>

          <h3 className="text-base font-semibold text-white mb-1">
            {file ? file.name : 'Drag & Drop your US Accidents CSV here'}
          </h3>
          <p className="text-xs text-slate-400 max-w-md mb-4">
            Supports official Kaggle <span className="text-indigo-300 font-mono">US_Accidents_March23.csv</span> or any compatible traffic collision CSV.
          </p>

          {fileInfo && (
            <div className="mb-4 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="px-3 py-1 rounded-lg bg-slate-800 text-slate-200 border border-slate-700 font-mono">
                Size: {fileInfo.size}
              </span>
              {fileInfo.isLarge && (
                <span className="px-3 py-1 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/20 font-mono flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>Large Dataset (Auto Fast-Mode Configured)</span>
                </span>
              )}
            </div>
          )}

          {/* Row limit selector for large files */}
          {file && (
            <div 
              onClick={(e) => e.stopPropagation()} 
              className="mb-5 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 max-w-md w-full text-left space-y-1.5"
            >
              <label className="text-[11px] font-medium text-slate-300 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                <span>Dataset Ingestion Limit (Recommended for 3GB Files):</span>
              </label>
              <select
                value={rowLimit}
                onChange={(e) => setRowLimit(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none focus:border-indigo-500"
              >
                <option value="50000">⚡ 50,000 Rows (Fast & Highly Accurate — Recommended for 3GB CSV)</option>
                <option value="100000">100,000 Rows (Extended Sample)</option>
                <option value="25000">25,000 Rows (Fastest)</option>
                <option value="full">Full File (Requires 8GB+ System RAM)</option>
              </select>
            </div>
          )}

          {/* Progress bar if uploading */}
          {uploading && (
            <div className="w-full max-w-md space-y-1.5 mb-4">
              <div className="flex justify-between text-xs font-mono text-cyan-400">
                <span>Uploading & Processing CSV...</span>
                <span>{uploadProgress > 0 ? `${uploadProgress}%` : 'Reading...'}</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(uploadProgress, 20)}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center space-x-3">
            <button
              type="button"
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 shadow-sm"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
            >
              Browse Files
            </button>

            {file && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleUpload();
                }}
                disabled={uploading}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs font-semibold shadow-md shadow-indigo-900/40 border border-indigo-500/40"
              >
                {uploading ? 'Processing CSV...' : 'Confirm & Upload CSV'}
              </button>
            )}
          </div>
        </div>

        {/* Upload Specs & Target Info */}
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
            <div className="flex items-center space-x-2.5 text-xs font-semibold text-slate-300">
              <Target className="w-4 h-4 text-indigo-400" />
              <span>Target Variable Configuration</span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              The primary target variable is automatically configured as <span className="text-emerald-400 font-mono font-semibold">Severity</span> (multi-class: 1, 2, 3, 4).
            </p>

            {allColumns.length > 0 && (
              <div className="space-y-1.5 pt-2">
                <label className="text-[11px] font-medium text-slate-400">Select Target Column:</label>
                <select
                  value={selectedTarget}
                  onChange={(e) => handleTargetChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none focus:border-indigo-500"
                >
                  {allColumns.map((col) => (
                    <option key={col} value={col}>
                      {col} {col === 'Severity' ? '★ (Recommended Target)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2.5 text-xs">
            <div className="flex items-center space-x-2 font-semibold text-slate-300">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Dataset Quick Facts</span>
            </div>
            <ul className="space-y-1.5 text-slate-400 text-[11px]">
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>Covers contiguous United States (49 States)</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                <span>Severity Scale: 1 (Lowest) to 4 (Severe)</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Includes Weather, Time & Road Infrastructure</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Dataset Summary Cards (if loaded) */}
      {metadata && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-slate-400 mb-1">Total Records</div>
            <div className="text-xl font-bold font-mono text-white">
              {metadata.total_rows?.toLocaleString() || systemStatus?.rows?.toLocaleString()}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-slate-400 mb-1">Total Columns</div>
            <div className="text-xl font-bold font-mono text-cyan-400">
              {metadata.total_columns || systemStatus?.cols}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-slate-400 mb-1">Target Variable</div>
            <div className="text-xl font-bold font-mono text-emerald-400">
              {metadata.target_col || selectedTarget}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] text-slate-400 mb-1">Memory Footprint</div>
            <div className="text-xl font-bold font-mono text-indigo-400">
              {metadata.memory_usage_mb ? `${metadata.memory_usage_mb} MB` : 'In Memory'}
            </div>
          </div>
        </div>
      )}

      {/* Responsive Preview Table */}
      {previewRows.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-400" />
              <span>Dataset Preview (First {previewRows.length} Records)</span>
            </h3>
            <span className="text-xs text-slate-500 font-mono">
              Displaying {previewRows.length} of {metadata?.total_rows?.toLocaleString()} rows
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/60 shadow-xl max-h-[400px]">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-900 sticky top-0 border-b border-slate-800 text-slate-300 font-mono z-10">
                <tr>
                  <th className="p-3 text-slate-500 border-r border-slate-800/80">#</th>
                  {allColumns.map((col) => (
                    <th key={col} className="p-3 whitespace-nowrap">
                      <div className="font-semibold text-slate-200">{col}</div>
                      <div className="text-[10px] text-slate-500 font-normal">
                        {columnTypes[col] || 'string'}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                {previewRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-900/50 transition-colors">
                    <td className="p-3 text-slate-600 border-r border-slate-800/80">{idx + 1}</td>
                    {allColumns.map((col) => (
                      <td key={col} className="p-3 whitespace-nowrap truncate max-w-xs">
                        {col === selectedTarget ? (
                          <span className="px-2 py-0.5 rounded font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                            {String(row[col])}
                          </span>
                        ) : (
                          String(row[col] !== undefined && row[col] !== null ? row[col] : '')
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Step Navigation */}
      <StepNavigation
        nextPath="/accident-analysis"
        nextLabel="Continue to 02 Accident Analysis"
        onNextCheck={() => {
          if (!systemStatus?.has_data && !metadata) {
            setError('Please upload a CSV or click "Quick Load US Accidents Sample" before proceeding.');
            return false;
          }
          return true;
        }}
      />
    </div>
  );
}
