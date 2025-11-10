"""
API routes for resume analysis
"""
from fastapi import APIRouter, HTTPException
from app.models.schemas import AnalyzeRequest, AnalyzeResponse
from app.services.llm_service import llm_service
from app.services.firestore_service import get_master_cv, save_analysis_history

router = APIRouter()

@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_resume(request: AnalyzeRequest):
    """
    Analyze resume against job description using OpenAI
    
    - **jd_text**: Job description text
    - **master_cv**: Master CV text (optional if stored in Firestore)
    - **user_id**: User ID from Firebase Auth
    """
    try:
        # Get master CV if not provided
        master_cv = request.master_cv
        if not master_cv:
            master_cv = get_master_cv(request.user_id)
            if not master_cv:
                raise HTTPException(
                    status_code=400,
                    detail="Master CV not found. Please provide master_cv or save it first."
                )
        
        # Always use OpenAI (provider and api_key parameters are ignored)
        analysis_result = await llm_service.analyze(
            jd_text=request.jd_text,
            master_cv=master_cv,
            provider="openai"  # Always OpenAI
        )
        
        # Validate response structure
        if not all(key in analysis_result for key in ["match_score", "keyword_gaps", "tailored_resume", "suggestions"]):
            raise HTTPException(
                status_code=500,
                detail="Invalid response from LLM service"
            )
        
        # Save analysis history (non-blocking)
        try:
            save_analysis_history(request.user_id, request.jd_text, analysis_result)
        except Exception as e:
            print(f"Warning: Failed to save analysis history: {e}")
        
        return AnalyzeResponse(
            match_score=analysis_result["match_score"],
            keyword_gaps=analysis_result["keyword_gaps"],
            tailored_resume=analysis_result["tailored_resume"],
            suggestions=analysis_result["suggestions"]
        )
    
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        print(f"Error in analyze endpoint: {e}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

