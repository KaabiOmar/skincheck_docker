from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="SkinCheck AI Service")

class AnalyzeRequest(BaseModel):
    image_url: str

@app.get("/health")
def health():
    return {"status": "AI service OK"}

@app.post("/analyze")
def analyze(req: AnalyzeRequest):
    # MOCK IA (temporaire)
    return {
        "label": "consult",
        "confidence": 0.97,
        "advice": "Risque détecté. Consultez un professionnel."
    }
