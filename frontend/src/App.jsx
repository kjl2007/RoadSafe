import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import { getStatus } from './services/api';

// 9 Architecture Pages
import DatasetUpload from './pages/DatasetUpload';
import AccidentAnalysis from './pages/AccidentAnalysis';
import DescriptiveStats from './pages/DescriptiveStats';
import MissingValues from './pages/MissingValues';
import EDA from './pages/EDA';
import DataCleaning from './pages/DataCleaning';
import ModelTraining from './pages/ModelTraining';
import ModelEvaluation from './pages/ModelEvaluation';
import Prediction from './pages/Prediction';

export default function App() {
  const [systemStatus, setSystemStatus] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refreshSystemStatus = async () => {
    try {
      const status = await getStatus();
      setSystemStatus(status);
    } catch (err) {
      console.error('Failed to fetch system status:', err);
    }
  };

  useEffect(() => {
    refreshSystemStatus();
  }, [refreshKey]);

  return (
    <Router>
      <div className="flex h-screen bg-[#0b0f19] text-slate-100 overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar systemStatus={systemStatus} />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top Header */}
          <Header
            systemStatus={systemStatus}
            onRefreshStatus={refreshSystemStatus}
          />

          {/* Page Routing Container */}
          <main className="flex-1 overflow-y-auto p-8 lg:px-12 bg-gradient-to-b from-[#0b0f19] via-[#0e1628] to-[#0b0f19]">
            <Routes>
              <Route
                path="/"
                element={
                  <DatasetUpload
                    systemStatus={systemStatus}
                    onDatasetLoaded={refreshSystemStatus}
                  />
                }
              />
              <Route
                path="/accident-analysis"
                element={
                  <AccidentAnalysis
                    systemStatus={systemStatus}
                    onRefreshStatus={refreshSystemStatus}
                  />
                }
              />
              <Route
                path="/descriptive-stats"
                element={<DescriptiveStats systemStatus={systemStatus} />}
              />
              <Route
                path="/missing-values"
                element={<MissingValues systemStatus={systemStatus} />}
              />
              <Route
                path="/eda"
                element={<EDA systemStatus={systemStatus} />}
              />
              <Route
                path="/preprocessing"
                element={
                  <DataCleaning
                    systemStatus={systemStatus}
                    onPipelineRun={refreshSystemStatus}
                  />
                }
              />
              <Route
                path="/model-training"
                element={
                  <ModelTraining
                    systemStatus={systemStatus}
                    onTrainingComplete={refreshSystemStatus}
                  />
                }
              />
              <Route
                path="/model-evaluation"
                element={<ModelEvaluation systemStatus={systemStatus} />}
              />
              <Route
                path="/prediction"
                element={<Prediction systemStatus={systemStatus} />}
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}
