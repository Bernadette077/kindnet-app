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

    // This is now an array of objects: [{label: "NEUTRAL", score: 0.99}, ...]
    const data = await response.json();
    
    console.log("1. RAW AI DATA FROM PYTHON:", JSON.stringify(data));

    /* NOTE: We no longer need the labelMap! 
       Your Python code already sends "NEUTRAL", "THREAT", etc. 
    */

    // 2. Ensure data is in the correct format
    // Python sends a flat list [{}, {}], but sometimes wrappers add an extra array.
    let finalPredictions = Array.isArray(data) ? data : [];

    // 3. Map the data for the Frontend
    // We just pass through the labels since they are already human-readable strings
    const mappedData = finalPredictions.map((item: any) => ({
      label: item.label, // This will be "NEUTRAL", "CURSE", etc.
      score: item.score 
    }));

    console.log("2. CLEAN DATA TO FRONTEND:", JSON.stringify(mappedData));

    return NextResponse.json(mappedData);

  } catch (error: any) {
    console.error("Bridge Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}