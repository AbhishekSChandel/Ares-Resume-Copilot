from pydantic import BaseModel, Field
from typing import Optional, List

class AnalyzeRequest(BaseModel):
    jd_text: str = Field(..., description="Job description text")
    master_cv: Optional[str] = Field(None, description="Master CV text (optional if stored in Firestore)")
    user_id: str = Field(..., description="User ID from Firebase Auth")
    api_key: Optional[str] = Field(None, description="User's API key for LLM provider")
    model_provider: str = Field("free", description="LLM provider: 'openai', 'gemini', or 'free'")

class AnalyzeResponse(BaseModel):
    match_score: int = Field(..., ge=0, le=100, description="Match score (0-100)")
    keyword_gaps: List[str] = Field(..., description="List of missing keywords")
    tailored_resume: str = Field(..., description="Tailored resume content")
    suggestions: List[str] = Field(..., description="List of improvement suggestions")

class SaveCVRequest(BaseModel):
    user_id: str = Field(..., description="User ID from Firebase Auth")
    master_cv: str = Field(..., description="Master CV text to save")

class SaveCVResponse(BaseModel):
    success: bool
    message: str

class GetCVResponse(BaseModel):
    user_id: str
    master_cv: Optional[str] = None

