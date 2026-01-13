import React from 'react';
import { Send } from 'lucide-react';

const QuoteForm = ({ products, quantities, setQuantities, userNote, setUserNote, onSubmit, isNegotiating }) => {
  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Configure Quote Request</h2>
      
      <div className="space-y-4 mb-6">
        {products.map(product => (
          <div key={product.code} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-800">{product.name}</h3>
                <p className="text-sm text-gray-600">
                  Code: {product.code} | Target FOB: ${product.targetFob}
                </p>
              </div>
              <div className="ml-4">
                <label className="block text-xs text-gray-600 mb-1">Quantity</label>
                <input
                  type="number"
                  value={quantities[product.code]}
                  onChange={(e) => setQuantities({
                    ...quantities, 
                    [product.code]: parseInt(e.target.value) || 0
                  })}
                  className="border border-gray-300 rounded-lg px-4 py-2 w-32 text-right font-semibold"
                  placeholder="Quantity"
                  min="0"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Additional Instructions for Negotiation Agent (Optional)
        </label>
        <textarea
          value={userNote}
          onChange={(e) => setUserNote(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="E.g., 'Prioritize fast delivery' or 'Quality is most important' or 'Need flexible payment terms'"
          rows="3"
        />
      </div>

      <button
        onClick={onSubmit}
        disabled={isNegotiating}
        className={`w-full ${
          isNegotiating 
            ? 'bg-gray-400 cursor-not-allowed' 
            : 'bg-blue-600 hover:bg-blue-700'
        } text-white font-bold py-4 px-6 rounded-lg flex items-center justify-center gap-3 transition-colors`}
      >
        <Send size={20} />
        {isNegotiating ? 'Negotiation in Progress...' : 'Start AI Negotiation with All Suppliers'}
      </button>
    </div>
  );
};

export default QuoteForm;