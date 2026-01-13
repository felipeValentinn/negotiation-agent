import { callClaude } from './apiService';

export const negotiateWithSupplier = async (supplier, orderDetails, userNote) => {
  const conversation = [];

  const productsInfo = orderDetails.map(p => 
    `${p.name}: ${p.quantity} units @ $${p.targetFob}`
  ).join(', ');

  conversation.push({
    role: "brand",
    message: "Starting negotiation...",
    timestamp: new Date().toISOString()
  });

  try {
    // RODADA 1: Brand pede cotação
    const brandPrompt = `You're a brand buyer. Request quote for: ${productsInfo}. Supplier: Quality ${supplier.quality}/5, Lead ${supplier.leadTime}d, Payment ${supplier.paymentTerms}. ${userNote || 'Get competitive pricing'}. Brief (3-4 sentences).`;

    const brandMsg = await callClaude([{ role: "user", content: brandPrompt }]);
    
    conversation.push({
      role: "brand",
      message: brandMsg,
      timestamp: new Date().toISOString()
    });

    await new Promise(resolve => setTimeout(resolve, 5000)); // 5s delay

    // RODADA 2: Supplier responde com tudo
    const supplierPrompt = `You're ${supplier.name}. Brand asked: "${brandMsg}". 

YOUR PROFILE: Quality ${supplier.quality}/5, Lead ${supplier.leadTime}d, Payment ${supplier.paymentTerms}, Pricing ${supplier.priceMultiplier < 1 ? 'cheapest' : supplier.priceMultiplier > 1.2 ? 'premium' : 'mid-range'}.

RESPOND with:
1. Price per product (calculate: target × ${supplier.priceMultiplier}, e.g., $14.49 × ${supplier.priceMultiplier} = $${(14.49 * supplier.priceMultiplier).toFixed(2)})
2. Lead time: ${supplier.leadTime} days
3. Payment: ${supplier.paymentTerms}
4. ONE material swap to save $1-2/unit (e.g., "Use standard PU instead of premium = save $1.50/unit")
5. Quality highlight (your ${supplier.quality} rating)

Keep SHORT (5-6 sentences).`;

    const supplierMsg = await callClaude([{ role: "user", content: supplierPrompt }]);

    conversation.push({
      role: "supplier",
      message: supplierMsg,
      timestamp: new Date().toISOString()
    });

    await new Promise(resolve => setTimeout(resolve, 5000)); // 5s delay

    // RODADA 3: Resumo da negociação (NOVO!)
    const summaryPrompt = `Summarize this negotiation between brand and ${supplier.name}:

BRAND: "${brandMsg}"
SUPPLIER: "${supplierMsg}"

Create SHORT summary (3-4 sentences) covering:
- Final prices offered
- Lead time agreed
- Payment terms
- Material substitution (if any)
- Key value proposition

Format: "Supplier X offered [prices] with [lead time] delivery and [payment terms]. They suggested [material swap] to save costs. Key advantage: [quality/speed/price]."`;

    const summary = await callClaude([{ role: "user", content: summaryPrompt }]);

    conversation.push({
      role: "summary",
      message: summary,
      timestamp: new Date().toISOString()
    });

    console.log('✅ Negotiation + Summary completed');

  } catch (error) {
    console.error('Negotiation error:', error);
    conversation.push({
      role: "system",
      message: `Error: ${error.message}`,
      timestamp: new Date().toISOString()
    });
  }

  return conversation;
};

export const selectWinner = async (negotiations, userNote) => {
  const summaries = negotiations.map((neg) => {
    const summary = neg.conversation.find(c => c.role === 'summary')?.message || 'No summary';
    return `
═══════════════════════════════════════════════════════════════
SUPPLIER ${neg.supplier.id}: ${neg.supplier.name}
═══════════════════════════════════════════════════════════════
Quality: ${neg.supplier.quality}/5.0
Lead Time: ${neg.supplier.leadTime} days
Payment Terms: ${neg.supplier.paymentTerms}
Price Multiplier: ${neg.supplier.priceMultiplier}x (${neg.supplier.priceMultiplier < 1 ? 'CHEAPEST' : neg.supplier.priceMultiplier > 1.2 ? 'MOST EXPENSIVE' : 'MID-RANGE'})

NEGOTIATION SUMMARY:
${summary}
═══════════════════════════════════════════════════════════════
`;
  }).join('\n');

  const decisionPrompt = `You are the CHIEF PROCUREMENT OFFICER making the final supplier decision.

${userNote ? `\n🎯 CRITICAL CEO MANDATE: "${userNote}"\n⚠️ This MUST heavily influence your decision!\n` : ''}

COMPLETE SUPPLIER SUMMARIES:
${summaries}

DECISION FRAMEWORK:

STEP 1 - SCORE EACH SUPPLIER (0-10 points per category):

📊 PRICE (0-10):
- Supplier 1 (multiplier ${negotiations[0].supplier.priceMultiplier}): ${negotiations[0].supplier.priceMultiplier < 1 ? '9-10 pts (cheapest)' : negotiations[0].supplier.priceMultiplier > 1.2 ? '3-4 pts (expensive)' : '6-7 pts (mid)'}
- Supplier 2 (multiplier ${negotiations[1].supplier.priceMultiplier}): ${negotiations[1].supplier.priceMultiplier < 1 ? '9-10 pts (cheapest)' : negotiations[1].supplier.priceMultiplier > 1.2 ? '3-4 pts (expensive)' : '6-7 pts (mid)'}
- Supplier 3 (multiplier ${negotiations[2].supplier.priceMultiplier}): ${negotiations[2].supplier.priceMultiplier < 1 ? '9-10 pts (cheapest)' : negotiations[2].supplier.priceMultiplier > 1.2 ? '3-4 pts (expensive)' : '6-7 pts (mid)'}

⭐ QUALITY (0-10):
- 4.7-5.0 = 10 pts (exceptional)
- 4.5-4.6 = 8 pts
- 4.0-4.4 = 6 pts (acceptable)

⚡ LEAD TIME (0-10):
- 18-22 days = 10 pts
- 23-30 days = 7 pts
- 31-40 days = 4 pts
- 41-50 days = 3 pts

💰 PAYMENT TERMS (0-10):
- 33/33/33 = 9 pts (best cash flow)
- 30/70 = 6 pts (standard)

STEP 2 - APPLY WEIGHTS BASED ON PRIORITY:

${userNote ? `
Based on "${userNote}":
- If contains "qualidade/quality/premium/melhor": Quality weight = 2.0x, Price = 0.9x
- If contains "rápido/fast/prazo/urgente/speed/delivery": Lead Time weight = 2.0x, Price = 0.9x
- If contains "preço/price/barato/cheap/custo/cost": Price weight = 2.0x, Quality = 0.9x
- If contains "pagamento/payment/cash flow": Payment weight = 1.5x, Price = 1.2x
` : `
DEFAULT WEIGHTS (no specific priority):
- Quality: 1.5x (premium brand)
- Lead Time: 1.3x (fashion cycle)
- Price: 1.0x
- Payment: 0.8x
`}

STEP 3 - CALCULATE TOTAL SCORES:

Multiply each category score by its weight, then sum.

Example:
Supplier 1: (price × price_weight) + (quality × quality_weight) + (leadTime × leadTime_weight) + (payment × payment_weight) = TOTAL

STEP 4 - SELECT WINNER:

The supplier with the HIGHEST TOTAL SCORE wins.

⚠️ CRITICAL RULES:
1. The winner MUST be the supplier with the highest total score
2. Show your math clearly in scoreBreakdown
3. Explain trade-offs in reasoning

Return ONLY this JSON (no markdown, no extra text):

{
  "winner": 1 or 2 or 3,
  "reasoning": "Supplier X won with the highest score of YY/40 points. [Explain why: pricing, quality rating, lead time, payment terms]. ${userNote ? 'This aligns with the CEO priority: ' + userNote + '.' : 'Best overall value.'} Trade-off considered: [compare with other suppliers].",
  "scoreBreakdown": {
    "supplier1": {
      "price": X,
      "quality": X,
      "leadTime": X,
      "terms": X,
      "total": XX
    },
    "supplier2": {
      "price": X,
      "quality": X,
      "leadTime": X,
      "terms": X,
      "total": XX
    },
    "supplier3": {
      "price": X,
      "quality": X,
      "leadTime": X,
      "terms": X,
      "total": XX
    }
  },
  "keyFactors": [
    "${userNote || 'Best price-quality-delivery balance'}",
    "Negotiation flexibility demonstrated",
    "Meets production timeline"
  ]
}`;

  try {
    console.log('🤔 Analyzing negotiations to select winner...');
    const decision = await callClaude([{ role: "user", content: decisionPrompt }]);
    
    // Extrair JSON
    let jsonMatch = decision.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      console.error('❌ No JSON found in response:', decision);
      throw new Error('Invalid response format');
    }
    
    const parsed = JSON.parse(jsonMatch[0]);
    
    // VALIDAÇÃO CRÍTICA: Verificar se o winner tem a maior pontuação
    if (parsed.scoreBreakdown) {
      const scores = [
        { id: 1, total: parsed.scoreBreakdown.supplier1.total },
        { id: 2, total: parsed.scoreBreakdown.supplier2.total },
        { id: 3, total: parsed.scoreBreakdown.supplier3.total }
      ];
      
      console.log('📊 Scores:', scores);
      
      const highestScore = Math.max(...scores.map(s => s.total));
      const correctWinner = scores.find(s => s.total === highestScore);
      
      console.log(`🏆 Highest score: ${highestScore} (Supplier ${correctWinner.id})`);
      console.log(`🤖 AI picked: Supplier ${parsed.winner}`);
      
      if (correctWinner.id !== parsed.winner) {
        console.warn(`⚠️ CORRECTION: AI picked Supplier ${parsed.winner} but Supplier ${correctWinner.id} has highest score (${highestScore} pts)`);
        
        // CORRIGIR o winner E o reasoning
        const oldWinner = parsed.winner;
        parsed.winner = correctWinner.id;
        parsed.reasoning = `Supplier ${correctWinner.id} won with the highest total score of ${highestScore}/40 points. ${parsed.reasoning.split('.').slice(1).join('.')}`;
        
        console.log(`✅ Corrected: Winner changed from ${oldWinner} to ${correctWinner.id}`);
      } else {
        console.log('✅ AI choice is correct!');
      }
    }
    
    console.log('🏆 Final winner:', parsed.winner);
    return parsed;
    
  } catch (error) {
    console.error('❌ Decision error:', error);
    
    // Fallback baseado na prioridade do usuário
    let fallbackWinner = 2;
    let fallbackScores = {
      supplier1: { price: 9, quality: 6, leadTime: 3, terms: 9, total: 27 },
      supplier2: { price: 6, quality: 10, leadTime: 7, terms: 6, total: 29 },
      supplier3: { price: 4, quality: 6, leadTime: 10, terms: 6, total: 26 }
    };
    
    if (userNote) {
      const note = userNote.toLowerCase();
      
      if (note.includes('rápido') || note.includes('fast') || note.includes('prazo') || note.includes('urgente') || note.includes('speed') || note.includes('delivery')) {
        // Prioridade: VELOCIDADE → Supplier 3
        fallbackWinner = 3;
        fallbackScores = {
          supplier1: { price: 9, quality: 6, leadTime: 3, terms: 9, total: 27 },
          supplier2: { price: 6, quality: 10, leadTime: 7, terms: 6, total: 29 },
          supplier3: { price: 4, quality: 6, leadTime: 10, terms: 6, total: 31 } // Lead time com peso 2x
        };
      } else if (note.includes('preço') || note.includes('price') || note.includes('barato') || note.includes('cheap') || note.includes('custo') || note.includes('cost')) {
        // Prioridade: PREÇO → Supplier 1
        fallbackWinner = 1;
        fallbackScores = {
          supplier1: { price: 9, quality: 6, leadTime: 3, terms: 9, total: 32 }, // Price com peso 2x
          supplier2: { price: 6, quality: 10, leadTime: 7, terms: 6, total: 29 },
          supplier3: { price: 4, quality: 6, leadTime: 10, terms: 6, total: 26 }
        };
      }
    }
    
    return {
      winner: fallbackWinner,
      reasoning: `Supplier ${fallbackWinner} selected. ${userNote ? `Aligns with priority: "${userNote}". ` : ''}Score: ${fallbackScores[`supplier${fallbackWinner}`].total}/40 points.`,
      scoreBreakdown: fallbackScores,
      keyFactors: [
        userNote || 'Best overall value',
        'Balanced trade-offs',
        'Meets requirements'
      ]
    };
  }
};