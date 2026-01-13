import React from 'react';
import { Clock, CheckCircle } from 'lucide-react';

const ProgressTracker = ({ currentStep, totalSteps, suppliers }) => {
  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <div className="flex items-center gap-3 mb-4">
        <Clock className="text-blue-600 animate-pulse" size={28} />
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Negotiation in Progress</h2>
          <p className="text-gray-600">AI agents are negotiating with suppliers...</p>
        </div>
      </div>
      
      <div className="mb-4">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Progress</span>
          <span>Step {currentStep} of {totalSteps}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div 
            className="bg-blue-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-6">
        {suppliers.map((supplier, idx) => (
          <div 
            key={supplier.id}
            className={`p-4 rounded-lg border-2 ${
              idx < currentStep - 1
                ? 'bg-green-50 border-green-300'
                : idx === currentStep - 1
                ? 'bg-blue-50 border-blue-300 animate-pulse'
                : 'bg-gray-50 border-gray-200'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              {idx < currentStep - 1 ? (
                <CheckCircle size={20} className="text-green-600" />
              ) : idx === currentStep - 1 ? (
                <Clock size={20} className="text-blue-600" />
              ) : (
                <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
              )}
              <span className="font-semibold text-gray-800">{supplier.name}</span>
            </div>
            <p className="text-xs text-gray-600">
              {idx < currentStep - 1
                ? '✓ Completed'
                : idx === currentStep - 1
                ? 'Negotiating...'
                : 'Pending'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProgressTracker;