"""
API routes for Master CV management
"""
from fastapi import APIRouter, HTTPException
from app.models.schemas import SaveCVRequest, SaveCVResponse, GetCVResponse
from app.services.firestore_service import save_master_cv, get_master_cv

router = APIRouter()

@router.post("/save-cv", response_model=SaveCVResponse)
async def save_cv(request: SaveCVRequest):
    """
    Save Master CV to Firestore
    
    - **user_id**: User ID from Firebase Auth
    - **master_cv**: Master CV text to save
    """
    try:
        success = save_master_cv(request.user_id, request.master_cv)
        
        if success:
            return SaveCVResponse(
                success=True,
                message="Master CV saved successfully"
            )
        else:
            raise HTTPException(
                status_code=500,
                detail="Failed to save Master CV"
            )
    except Exception as e:
        print(f"Error in save-cv endpoint: {e}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/cv/{user_id}", response_model=GetCVResponse)
async def get_cv(user_id: str):
    """
    Retrieve Master CV from Firestore
    
    - **user_id**: User ID from Firebase Auth
    """
    try:
        master_cv = get_master_cv(user_id)
        
        return GetCVResponse(
            user_id=user_id,
            master_cv=master_cv
        )
    except Exception as e:
        print(f"Error in get-cv endpoint: {e}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

