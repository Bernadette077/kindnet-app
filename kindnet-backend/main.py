import torch
import torch.nn as nn
from transformers import AutoTokenizer, AutoModel
from fastapi import FastAPI
from pydantic import BaseModel
import huggingface_hub

# --- STEP 1: INITIALIZE FASTAPI ---
app = FastAPI()

class TextRequest(BaseModel):
    text: str

# --- STEP 2: DEFINE THE BRAIN (ARCHITECTURES) ---
class KindNetModel(nn.Module):
    def __init__(self, model_name, num_classes):
        super(KindNetModel, self).__init__()
        self.bert = AutoModel.from_pretrained(model_name)
        self.lstm = nn.LSTM(768, 256, batch_first=True, bidirectional=True)
        self.dropout = nn.Dropout(0.3)
        self.classifier = nn.Linear(256 * 2, num_classes)

    def forward(self, input_ids, attention_mask):
        outputs = self.bert(input_ids=input_ids, attention_mask=attention_mask)
        sequence_output = outputs.last_hidden_state
        _, (hidden, _) = self.lstm(sequence_output)
        hidden = torch.cat((hidden[-2,:,:], hidden[-1,:,:]), dim=1)
        x = self.dropout(hidden)
        return self.classifier(x)

# --- STEP 3: LOAD THE WEIGHTS ---
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model_name = "StevenLimcorn/MelayuBERT" 
model_path = "Wolford123/KindNet-Malay-Classifier-V2-Balanced"

print("🚀 Initializing KindNet Custom Brain...")
tokenizer = AutoTokenizer.from_pretrained(model_path)
model = KindNetModel(model_name, num_classes=8)

# Download and load the actual intelligence
weights_path = huggingface_hub.hf_hub_download(repo_id=model_path, filename="pytorch_model.bin")
model.load_state_dict(torch.load(weights_path, map_location=device))
model.to(device)
model.eval()
print("✅ Custom KindNet Model Loaded Successfully!")

# --- STEP 4: THE ANALYZE ROUTE (THE DOOR) ---
@app.post("/analyze")
async def analyze_text(request: TextRequest):
    inputs = tokenizer(request.text, return_tensors="pt", truncation=True, padding=True, max_length=128).to(device)
    
    with torch.no_grad():
        logits = model(inputs['input_ids'], inputs['attention_mask'])
        probs = torch.softmax(logits, dim=1).cpu().numpy()[0]

    labels = ["NEUTRAL", "THREAT", "INSULT", "CURSE", "EXCLUSION", "DEFAMATION", "SEXUAL", "RACIST"]
    results = [{"label": labels[i], "score": float(probs[i])} for i in range(len(labels))]
    results.sort(key=lambda x: x['score'], reverse=True)
    
    return results