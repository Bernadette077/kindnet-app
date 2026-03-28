// src/components/ui/(SocialApp)/utils/toxicity.ts

export const analyzeComment = async (text: string) => {
  try {
    // Talk to OUR local API route, not Hugging Face
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) throw new Error("Server Error");

    const result = await response.json();
    
    // Check for "Model Loading" error from HF
    if (result.error && result.estimated_time) {
       throw new Error("MODEL_LOADING");
    }

    return result; 
  } catch (error) {
    console.error("Fetch Error:", error);
    throw error;
  }
};