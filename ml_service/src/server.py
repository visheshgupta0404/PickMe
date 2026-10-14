from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse
import os
import hmac
from pathlib import Path
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
import uvicorn

from .feature_extractor import extract_features
from .model import get_classifier

app = FastAPI(
    title="PickMe Detective ML Service",
    description="Real-time linguistic feature extraction & suspicion classification for social deduction",
    version="1.0.0"
)

def load_service_token_file(path):
    token = Path(path).read_text(encoding="utf-8").strip()
    if len(token) < 32 or len(token) > 4096:
        raise RuntimeError("ML token file must contain a strong service token")
    return token

_file_token = load_service_token_file(os.environ["ML_API_TOKEN_FILE"]) if os.environ.get("ML_API_TOKEN_FILE") else None

@app.middleware("http")
async def protect_inference(request, call_next):
    token = os.environ.get("ML_API_TOKEN") or _file_token
    if token and request.url.path != "/health":
        supplied = request.headers.get("authorization", "")
        if not hmac.compare_digest(supplied.encode("utf-8"), f"Bearer {token}".encode("utf-8")):
            return JSONResponse(status_code=403, content={"detail": "Service authentication required"})
    return await call_next(request)

# Enable CORS for local Node backend & frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

class EvaluationRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000, description="Statement text to analyze")
    sender_id: Optional[str] = Field("unknown", description="Player or bot ID")
    sender_name: Optional[str] = Field("Agent", description="Player or bot display name")
    response_time_sec: Optional[float] = Field(2.0, ge=0.4, le=300, description="Reported response duration; not verified keystroke speed")
    is_bot: Optional[bool] = Field(False, description="Whether sender is an AI persona")
    topic_tier: Optional[int] = Field(1, description="Current CSP topic tier (1, 2, or 3)")
    question_text: Optional[str] = Field(None, description="Active question text being answered")

class EvaluationResponse(BaseModel):
    sender_id: str
    sender_name: str
    suspicion_score: int
    probability: float
    is_suspicious: bool
    confidence: float
    flag_reasons: List[str]
    features: Dict[str, Any]

@app.get("/health")
def health_check():
    classifier = get_classifier()
    return {
        "status": "OK",
        "service": "PickMe Detective ML Engine",
        "classifier_ready": True,
        "model_mode": "TRAINED_CURATED_BASELINE" if classifier.trained else "HAND_AUTHORED_FALLBACK",
        "evaluation": (classifier.metrics or {}).get("evaluation", "not_evaluated"),
        "version": "1.0.0"
    }

@app.post("/evaluate", response_model=EvaluationResponse)
def evaluate_statement(req: EvaluationRequest):
    try:
        classifier = get_classifier()
        feature_dict, feature_vector = extract_features(
            text=req.message,
            response_time_sec=req.response_time_sec or 2.0,
            is_bot=req.is_bot or False
        )

        result = classifier.predict(feature_dict, feature_vector)

        return EvaluationResponse(
            sender_id=req.sender_id or "unknown",
            sender_name=req.sender_name or "Agent",
            suspicion_score=result["suspicion_score"],
            probability=result["probability"],
            is_suspicious=result["is_suspicious"],
            confidence=result["confidence"],
            flag_reasons=result["flag_reasons"],
            features=feature_dict
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"ML evaluation error: {str(e)}")

if __name__ == "__main__":
    uvicorn.run("ml_service.src.server:app", host="0.0.0.0", port=8000, reload=False)
