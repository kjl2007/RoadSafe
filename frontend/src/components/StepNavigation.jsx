import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export default function StepNavigation({ prevPath, prevLabel, nextPath, nextLabel, onNextCheck }) {
  const navigate = useNavigate();

  const handleNext = () => {
    if (onNextCheck && !onNextCheck()) {
      return;
    }
    if (nextPath) {
      navigate(nextPath);
    }
  };

  return (
    <div className="flex items-center justify-between pt-8 pb-12 mt-8 border-t border-slate-800/80">
      {prevPath ? (
        <button
          onClick={() => navigate(prevPath)}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold border border-slate-800 hover:border-slate-700 transition-all shadow-sm"
        >
          <ArrowLeft className="w-4 h-4 text-slate-400" />
          <span>{prevLabel || 'Previous Step'}</span>
        </button>
      ) : <div />}

      {nextPath && (
        <button
          onClick={handleNext}
          className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-semibold shadow-lg shadow-indigo-900/30 border border-indigo-400/30 transition-all hover:translate-x-0.5"
        >
          <span>{nextLabel || 'Continue to Next Step'}</span>
          <ArrowRight className="w-4 h-4 text-white" />
        </button>
      )}
    </div>
  );
}
