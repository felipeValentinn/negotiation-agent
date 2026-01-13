import React from 'react';
import { CheckCircle, TrendingUp, Award, AlertCircle } from 'lucide-react';

const WinnerView = ({ winner, suppliers, onReset }) => {
  const winningSupplier = suppliers.find(s => s.id === winner.winner);

  // Verificar se pontuação faz sentido
  const checkScores = () => {
    if (!winner.scoreBreakdown) return null;
    
    const scores = [
      { id: 1, total: winner.scoreBreakdown.supplier1.total },
      { id: 2, total: winner.scoreBreakdown.supplier2.total },
      { id: 3, total: winner.scoreBreakdown.supplier3.total }
    ];
    
    const highest = Math.max(...scores.map(s => s.total));
    const shouldWin = scores.find(s => s.total === highest);
    
    if (shouldWin.id !== winner.winner) {
      return (
        <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-4 mb-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="text-yellow-600" size={20} />
            <span className="text-yellow-800 font-semibold">
              Note: Supplier {shouldWin.id} has highest score ({highest} pts) but system selected Supplier {winner.winner}
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg shadow-xl p-8 border-2 border-green-300">
      {checkScores()}
      
      <div className="flex items-center gap-3 mb-6">
        <CheckCircle className="text-green-600" size={36} />
        <h2 className="text-3xl font-bold text-gray-800">Winner Selected by AI</h2>
      </div>

      <div className="bg-white rounded-xl p-6 mb-6 border border-green-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Award className="text-yellow-500" size={28} />
              {winningSupplier?.name}
            </h3>
            <p className="text-gray-600 mt-1">{winningSupplier?.description}</p>
          </div>
          <TrendingUp className="text-green-500" size={40} />
        </div>
        
        <div className="grid grid-cols-3 gap-4 mt-4">
          <div className="bg-gray-50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-gray-800">{winningSupplier?.quality}</div>
            <div className="text-sm text-gray-600">Quality Rating</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-gray-800">{winningSupplier?.leadTime}d</div>
            <div className="text-sm text-gray-600">Lead Time</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-gray-800">{winningSupplier?.paymentTerms}</div>
            <div className="text-sm text-gray-600">Payment Terms</div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 mb-6 border border-green-200">
        <h4 className="text-xl font-bold text-gray-800 mb-3 flex items-center gap-2">
          📊 Decision Reasoning
        </h4>
        <p className="text-gray-700 leading-relaxed">{winner.reasoning}</p>
      </div>

      {winner.keyFactors && winner.keyFactors.length > 0 && (
        <div className="bg-white rounded-xl p-6 mb-6 border border-green-200">
          <h4 className="text-xl font-bold text-gray-800 mb-3">🎯 Key Decision Factors</h4>
          <ul className="space-y-2">
            {winner.keyFactors.map((factor, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-green-600 font-bold mt-1">•</span>
                <span className="text-gray-700">{factor}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {winner.scoreBreakdown && (
        <div className="bg-white rounded-xl p-6 mb-6 border border-green-200">
          <h4 className="text-xl font-bold text-gray-800 mb-4">📈 Detailed Score Breakdown</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(winner.scoreBreakdown).map(([key, scores]) => {
              const supplierId = parseInt(key.replace('supplier', ''));
              const isWinner = supplierId === winner.winner;
              const isHighest = winner.scoreBreakdown && 
                scores.total >= Math.max(
                  winner.scoreBreakdown.supplier1.total,
                  winner.scoreBreakdown.supplier2.total,
                  winner.scoreBreakdown.supplier3.total
                );
              
              return (
                <div 
                  key={key} 
                  className={`rounded-lg p-5 border-2 ${
                    isWinner 
                      ? 'bg-green-50 border-green-400' 
                      : isHighest
                      ? 'bg-yellow-50 border-yellow-400'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <h5 className={`font-bold text-lg mb-3 flex items-center gap-2 ${
                    isWinner ? 'text-green-700' : isHighest ? 'text-yellow-700' : 'text-gray-700'
                  }`}>
                    {isWinner && <Award size={20} className="text-yellow-500" />}
                    {isHighest && !isWinner && <AlertCircle size={20} className="text-yellow-500" />}
                    Supplier {supplierId}
                  </h5>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 text-sm">Price:</span>
                      <span className="font-bold text-gray-800">{scores.price}/10</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 text-sm">Quality:</span>
                      <span className="font-bold text-gray-800">{scores.quality}/10</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 text-sm">Lead Time:</span>
                      <span className="font-bold text-gray-800">{scores.leadTime}/10</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 text-sm">Payment Terms:</span>
                      <span className="font-bold text-gray-800">{scores.terms}/10</span>
                    </div>
                    <div className="border-t-2 border-gray-300 pt-2 mt-2 flex justify-between items-center">
                      <span className="font-bold text-gray-700">Total Score:</span>
                      <span className={`font-bold text-lg ${
                        isWinner ? 'text-green-600' : isHighest ? 'text-yellow-600' : 'text-gray-700'
                      }`}>
                        {scores.total}/40
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <button
        onClick={onReset}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-lg transition-colors"
      >
        Start New Negotiation
      </button>
    </div>
  );
};

export default WinnerView;