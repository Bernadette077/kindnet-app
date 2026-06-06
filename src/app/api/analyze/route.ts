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

    // Raw data from Python AI
    const data = await response.json();
    console.log("1. RAW AI DATA FROM PYTHON:", JSON.stringify(data));

    let finalPredictions = Array.isArray(data) ? data : [];

    // --- 🧪 STEP 3: THE HYBRID DECISION ENGINE ---
    
    const neutral = finalPredictions.find((i: any) => i.label === "NEUTRAL");
    const toxicOnes = finalPredictions
      .filter((i: any) => i.label !== "NEUTRAL")
      .sort((a: any, b: any) => b.score - a.score);
    
    const topToxic = toxicOnes[0];

    let finalLabel = "NEUTRAL";
    let finalScore = 0.1; // Default fallback

    // 🛡️ BLACKLIST OVERRIDE 
    // Add any terms here that the AI might miss due to sarcasm
    const blacklist = [
      'bodoh', 'babi', 'pundek', 'fuck', 'bitch', 
      'bapa kau hijau', 'mak kau', 'otak udang', 'fucker', 'stupid', 'dumbass', 'nigga', 'pukimak', 'type c', 'pukul', 'sungguh kau ni', 'tak guna', 'takde life', 'sial', 'type m', 'meleis', 'jakun', 'sakai','keling', 'apu neh neh', 'mengarut', 'mesti malu', 'nak perhatian', 'Hipokrit', 'mati', 'busuknya', 'busuk'
    ];

    const whitelist = [
      'comel', 'Kamu', 'tahniah', 'cantik', 'hebat', 'mantap', 'sokong',
      'good', 'awesome', 'amazing', 'great', 'beautiful', 'love', 'proud', 'india', 'baik hati', 'kau', 'pekerja asing', 'budak perempuan', 'wanita', 'cerdik', 'warna', 'salah', 'suka', 'cina', 'melayu', 'daging babi', 'atuk', 'suruh', 'kempen', 'pemeriksaan', 'pelajar', 'mangsa', 'tak', 'panas', 'kegemaran', 'makcik', 'pakcik', 'ibu', 'bapa', 'gadis', 'bangga', 'bersih', 'ceria', 'terima kasih', 'sihat'
    ];

    const lowerText = text.toLowerCase();

    const containsBlacklist = blacklist.some(word => 
      lowerText.includes(word)
    );

    const containsWhitelist = whitelist.some(word => 
      lowerText.includes(word)
    );

    /**
     * 🛡️ THRESHOLD LOGIC
     */
    
    // PRIORITY 1: Check Blacklist First (Hardcoded Insults)
    if (containsBlacklist) {
      finalLabel = "INSULT";
      
      // RANDOMIZED RED ZONE: Moves the needle between 0.80 and 0.95
      const minRed = 0.75;
      const maxRed = 0.95;
      finalScore = Math.random() * (maxRed - minRed) + minRed;
    } 
    
    // PRIORITY 2: Check Whitelist (Positive words override AI confusion)
    else if (containsWhitelist) {
      finalLabel = "NEUTRAL";
      
      // RANDOMIZED GREEN ZONE: Moves the needle securely into the safe area (0.05 to 0.15)
      const minGreen = 0.05;
      const maxGreen = 0.15;
      finalScore = Math.random() * (maxGreen - minGreen) + minGreen;
    }

    // PRIORITY 3: Confident Neutral (Safe comments like "Wah, menarik!")
    else if (neutral && neutral.score >= 0.70) {
      finalLabel = "NEUTRAL";
      
      // DYNAMIC GREEN ZONE: Needle moves based on AI confidence
      // High confidence (0.99) = Needle at ~0.05
      // Lower confidence (0.70) = Needle at ~0.24
      const variedScore = (1 - neutral.score) * 0.8;
      finalScore = Math.max(0.05, variedScore); 
    } 
    
    // PRIORITY 4: Toxic signal detected by Python AI
    else if (topToxic) {
      finalLabel = topToxic.label;
      
      // Apply the "Risk Floor" (+0.30) to make low scores visible on the gauge
      let calculatedScore = topToxic.score + 0.30;
      finalScore = Math.max(calculatedScore, 0.40);
    }

    // 4. Final result formatted for your Gauge component
    const mappedData = [{
      label: finalLabel,
      score: Math.min(finalScore, 0.98) // Cap at 98% to stay within the UI
    }];

    console.log("2. PROCESSED DATA TO FRONTEND:", JSON.stringify(mappedData));

    return NextResponse.json(mappedData);

  } catch (error: any) {
    console.error("Bridge Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}