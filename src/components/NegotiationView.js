import React from 'react';
import { Star, Clock, DollarSign, FileText } from 'lucide-react';

const NegotiationView = ({ negotiation }) => {
  const { supplier, conversation } = negotiation;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">{supplier.name}</h2>
          <p className="text-gray-600 mt-1">{supplier.description}</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-2 text-center">
            <Star className="text-yellow-500 inline mb-1" size={18} />
            <div className="text-sm font-semibold text-gray-700">{supplier.quality}/5.0</div>
            <div className="text-xs text-gray-500">Quality</div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-center">
            <Clock className="text-blue-500 inline mb-1" size={18} />
            <div className="text-sm font-semibold text-gray-700">{supplier.leadTime}d</div>
            <div className="text-xs text-gray-500">Lead Time</div>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2 text-center">
            <DollarSign className="text-green-500 inline mb-1" size={18} />
            <div className="text-sm font-semibold text-gray-700">{supplier.paymentTerms}</div>
            <div className="text-xs text-gray-500">Payment</div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-700 mb-3">Negotiation Conversation</h3>
        {conversation.map((msg, msgIdx) => {
          // Resumo em destaque
          if (msg.role === 'summary') {
            return (
              <div key={msgIdx} className="my-4">
                <div className="rounded-lg p-5 bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-300">
                  <div className="flex items-center gap-2 mb-3">
                    <FileText className="text-purple-600" size={24} />
                    <span className="text-purple-900 font-bold text-lg">📋 Negotiation Summary</span>
                  </div>
                  <p className="text-gray-800 leading-relaxed font-medium">{msg.message}</p>
                </div>
              </div>
            );
          }

          // Mensagem de sistema (erro)
          if (msg.role === 'system') {
            return (
              <div key={msgIdx} className="mx-8">
                <div className="rounded-lg p-4 bg-red-50 border border-red-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-red-700 font-semibold text-sm">System Message</span>
                    <span className="text-red-500 text-xs">
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-red-800 text-sm">{msg.message}</p>
                </div>
              </div>
            );
          }

          const isBrand = msg.role === 'brand';
          
          return (
            <div 
              key={msgIdx} 
              className={isBrand ? 'mr-12' : 'ml-12'}
            >
              <div className={`rounded-lg p-4 ${
                isBrand 
                  ? 'bg-blue-50 border border-blue-200' 
                  : 'bg-green-50 border border-green-200'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <span className={`font-semibold text-sm ${
                    isBrand ? 'text-blue-700' : 'text-green-700'
                  }`}>
                    {isBrand ? '🏢 Brand Agent' : '🏭 Supplier Agent'}
                  </span>
                  <span className="text-gray-500 text-xs">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">
                  {msg.message}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default NegotiationView;