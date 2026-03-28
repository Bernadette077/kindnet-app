import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { text } = await request.json();

    const response = await fetch("http://127.0.0.1:8000/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text }), 
    });

    if (!response.ok) {
      throw new Error("Python Server is not responding");
    }

    const data = await response.json();
    
    // Check your VS Code terminal for this log!
    console.log("1. RAW AI DATA:", JSON.stringify(data));

    const labelMap: Record<string, string> = {
      "LABEL_0": "NEUTRAL", 
      "LABEL_1": "THREAT", 
      "LABEL_2": "INSULT",
      "LABEL_3": "CURSE", 
      "LABEL_4": "EXCLUSION", 
      "LABEL_5": "DEFAMATION",
      "LABEL_6": "SEXUAL", 
      "LABEL_7": "RACIST"
    };

    // 1. Unpack the "Box" (Handles [[{...}]] or [{...}])
    let finalPredictions = Array.isArray(data[0]) ? data[0] : (Array.isArray(data) ? data : []);

    // 2. Find the Winner (Sort by score so the highest is at index [0])
    if (finalPredictions.length > 0) {
      finalPredictions.sort((a: any, b: any) => b.score - a.score);
    }

    // 3. Map the labels and prepare for the Gauge
    const mappedData = finalPredictions.map((item: any) => ({
      label: labelMap[item.label] || item.label,
      // We send the raw score (0.85) - your Gauge component 
      // usually handles the conversion to percentage.
      score: item.score 
    }));

    console.log("2. MAPPED DATA TO FRONTEND:", JSON.stringify(mappedData));

    return NextResponse.json(mappedData);

  } catch (error: any) {
    console.error("Bridge Error:", error.message);
    // This uses the import from line 1
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}