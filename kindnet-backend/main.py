import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification
from huggingface_hub import login

# 1. Login to unlock the model
login(token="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")

# 2. Prevent background conversion threads that cause JSONDecodeErrors
os.environ["TRANSFORMERS_OFFLINE"] = "0" # Set to 0 to allow the very first download
os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

app = FastAPI()

# 3. CORS Settings: Allow your Next.js app to talk to this server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allows any local port to connect
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model_path = "Wolford123/KindNet-Category-Classifier"

print("🚀 Initializing KindNet AI Brain...")

try:
    # 4. Load Model & Tokenizer with Mismatch Handling
    # ignore_mismatched_sizes=True handles the 512 vs 768 BERT size issue automatically
    tokenizer = AutoTokenizer.from_pretrained(model_path)
    model = AutoModelForSequenceClassification.from_pretrained(
        model_path, 
        ignore_mismatched_sizes=True,
        cache_dir="./model_cache"
    )
    
    # 5. Create the Inference Pipeline
    # device=-1 forces CPU usage which is more stable for most laptops
    classifier = pipeline(
        "text-classification", 
        model=model, 
        tokenizer=tokenizer,
        device=-1 
    )
    print("✅ KindNet Model Loaded Successfully!")
except Exception as e:
    print(f"❌ Critical Error during loading: {e}")

class AnalysisRequest(BaseModel):
    text: str

@app.post("/analyze")
async def analyze_text(request: AnalysisRequest):
    # This is the endpoint Next.js calls
    try:
        prediction = classifier(request.text)
        return prediction
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)