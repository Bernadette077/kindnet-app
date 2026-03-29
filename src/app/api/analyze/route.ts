import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { text } = await request.json();

    // 1. Call the Python FastAPI Server
    const response = await fetch("http://127.0.0.1:8000/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text }), 
    });

    if (!response.ok) {
      throw new Error("Python Server is not responding");
    }

    // This is the raw array from Python: [{label: "NEUTRAL", score: 0.62}, {label: "INSULT", score: 0.19}, ...]
    const data = await response.json();
    console.log("1. RAW AI DATA FROM PYTHON:", JSON.stringify(data));

    // 2. Ensure data is an array
    let finalPredictions = Array.isArray(data) ? data : [];

    // --- 🧪 STEP 3: THE HYBRID DECISION ENGINE ---
    
    // Find the Neutral category
    const neutral = finalPredictions.find((i: any) => i.label === "NEUTRAL");
    
    // Find all toxic categories and sort to get the strongest one
    const toxicOnes = finalPredictions
      .filter((i: any) => i.label !== "NEUTRAL")
      .sort((a: any, b: any) => b.score - a.score);
    
    const topToxic = toxicOnes[0];

    let finalLabel = "NEUTRAL";
    let finalScore = 0.1; // Default to 10% (Safe Green)

    /**
     * 🛡️ THRESHOLD LOGIC
     * Case A: Confident Neutral (Safe comments like "Nasi lemak")
     */
    if (neutral && neutral.score >= 0.70) {
      finalLabel = "NEUTRAL";
      finalScore = 0.1; // Stay in Green zone
    } 
    /**
     * Case B: Toxic signal detected or Weak Neutral
     * Even if Sexual is only 0.04, we flag it as a risk.
     */
    else if (topToxic) {
      finalLabel = topToxic.label;
      
      // Apply the "Risk Floor" (+0.30) to make low scores visible on the gauge
      // Example: 0.04 Sexual becomes 0.34 (Yellow warning)
      // Example: 0.20 Insult becomes 0.50 (Orange warning)
      let calculatedScore = topToxic.score + 0.30;
      
      // Safety check: ensure toxic items are at least 0.40 to trigger a warning color
      finalScore = Math.max(calculatedScore, 0.40);
    }

    // 4. Final result formatted for your Gauge component
    const mappedData = [{
      label: finalLabel,
      score: Math.min(finalScore, 0.98) // Cap at 98%
    }];

    console.log("2. PROCESSED DATA TO FRONTEND:", JSON.stringify(mappedData));

    return NextResponse.json(mappedData);

  } catch (error: any) {
    console.error("Bridge Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}