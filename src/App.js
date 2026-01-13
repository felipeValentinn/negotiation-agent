import React, { useState } from 'react';
import productsData from './data/products.json';
import { suppliers } from './config/suppliers';
import { negotiateWithSupplier, selectWinner } from './services/negotiationService';
import QuoteForm from './components/QuoteForm';
import ProgressTracker from './components/ProgressTracker';
import NegotiationView from './components/NegotiationView';
import WinnerView from './components/WinnerView';
import { ShoppingCart } from 'lucide-react';

function App() {
  const products = productsData.products.map(p => ({
    code: p.code,
    name: p.name,
    description: p.description,
    targetFob: p.targetFob,
    components: p.components,
    defaultQty: p.code === "FSH013" ? 10000 : 5000
  }));

  const [quantities, setQuantities] = useState(
    products.reduce((acc, p) => ({ ...acc, [p.code]: p.defaultQty }), {})
  );
  const [userNote, setUserNote] = useState("");
  const [isNegotiating, setIsNegotiating] = useState(false);
  const [negotiations, setNegotiations] = useState([]);
  const [winner, setWinner] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);

  const startNegotiation = async () => {
    setIsNegotiating(true);
    setNegotiations([]);
    setWinner(null);
    setCurrentStep(0);

    const orderDetails = products.map(p => ({
      ...p,
      quantity: quantities[p.code]
    }));

    const newNegotiations = [];

    // Negotiate with each supplier
    for (let i = 0; i < suppliers.length; i++) {
      setCurrentStep(i + 1);
      
      try {
        const conversation = await negotiateWithSupplier(
          suppliers[i], 
          orderDetails, 
          userNote
        );
        
        const negotiation = {
          supplier: suppliers[i],
          conversation,
          completed: true
        };
        
        newNegotiations.push(negotiation);
        setNegotiations([...newNegotiations]);
        
        // Small delay between negotiations for better UX
        await new Promise(resolve => setTimeout(resolve, 20000));
      } catch (error) {
        console.error(`Error negotiating with ${suppliers[i].name}:`, error);
        
        const errorNegotiation = {
          supplier: suppliers[i],
          conversation: [{
            role: "system",
            message: `Failed to negotiate with ${suppliers[i].name}: ${error.message}`,
            timestamp: new Date().toISOString()
          }],
          completed: false
        };
        
        newNegotiations.push(errorNegotiation);
        setNegotiations([...newNegotiations]);
      }
    }

    // Select winner
    setCurrentStep(suppliers.length + 1);
    try {
      const winnerResult = await selectWinner(newNegotiations, userNote);
      setWinner(winnerResult);
    } catch (error) {
      console.error('Error selecting winner:', error);
      setWinner({
        winner: 2,
        reasoning: "Error occurred during winner selection. Please check the API configuration.",
        scoreBreakdown: null,
        keyFactors: ["Technical error occurred"]
      });
    }

    setIsNegotiating(false);
  };

  const resetNegotiation = () => {
    setNegotiations([]);
    setWinner(null);
    setCurrentStep(0);
    setUserNote("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <div className="flex items-center gap-4">
            <ShoppingCart className="text-blue-600" size={48} />
            <div>
              <h1 className="text-4xl font-bold text-gray-800">
                AI Negotiation Agent
              </h1>
              <p className="text-gray-600 mt-2">
                Multi-supplier sourcing with intelligent AI-driven negotiation
              </p>
            </div>
          </div>
        </div>

        {/* Quote Form */}
        {!isNegotiating && negotiations.length === 0 && (
          <QuoteForm
            products={products}
            quantities={quantities}
            setQuantities={setQuantities}
            userNote={userNote}
            setUserNote={setUserNote}
            onSubmit={startNegotiation}
            isNegotiating={isNegotiating}
          />
        )}

        {/* Progress Tracker */}
        {isNegotiating && (
          <ProgressTracker
            currentStep={currentStep}
            totalSteps={suppliers.length + 1}
            suppliers={suppliers}
          />
        )}

        {/* Negotiations Display */}
        {negotiations.map((neg, idx) => (
          <NegotiationView key={idx} negotiation={neg} />
        ))}

        {/* Winner Display */}
        {winner && (
          <WinnerView
            winner={winner}
            suppliers={suppliers}
            onReset={resetNegotiation}
          />
        )}
      </div>
    </div>
  );
}

export default App;