"""
Firestore service for managing Master CV storage
"""
import os
import json
import base64
from typing import Optional
import firebase_admin
from firebase_admin import credentials, firestore

# Initialize Firebase Admin SDK
def initialize_firebase():
    """Initialize Firebase Admin SDK"""
    if not firebase_admin._apps:
        # Check if credentials are provided as environment variable (base64 encoded)
        creds_json = os.getenv("FIREBASE_CREDENTIALS")
        
        if creds_json:
            try:
                # Decode base64 if needed
                if creds_json.startswith('{'):
                    cred_dict = json.loads(creds_json)
                else:
                    cred_dict = json.loads(base64.b64decode(creds_json).decode('utf-8'))
                
                cred = credentials.Certificate(cred_dict)
                firebase_admin.initialize_app(cred)
            except Exception as e:
                print(f"Error initializing Firebase with env var: {e}")
                # Fallback to service account file
                cred_path = os.getenv("FIREBASE_CREDENTIALS_PATH", "serviceAccountKey.json")
                if os.path.exists(cred_path):
                    cred = credentials.Certificate(cred_path)
                    firebase_admin.initialize_app(cred)
        else:
            # Try to use default credentials (for local development)
            try:
                firebase_admin.initialize_app()
            except Exception as e:
                print(f"Error initializing Firebase: {e}")
                raise

# Initialize on import
try:
    initialize_firebase()
except Exception as e:
    print(f"Warning: Firebase initialization failed: {e}")

db = firestore.client()

APP_ID = os.getenv("APP_ID", "ares-resume-co-pilot")

def save_master_cv(user_id: str, master_cv: str) -> bool:
    """
    Save Master CV to Firestore
    
    Args:
        user_id: Firebase user ID
        master_cv: Master CV text content
        
    Returns:
        bool: True if successful
    """
    try:
        doc_ref = db.collection("artifacts").document(APP_ID).collection("users").document(user_id).collection("resumes").document("master")
        doc_ref.set({
            "master_cv": master_cv,
            "updated_at": firestore.SERVER_TIMESTAMP
        })
        return True
    except Exception as e:
        print(f"Error saving Master CV: {e}")
        return False

def get_master_cv(user_id: str) -> Optional[str]:
    """
    Retrieve Master CV from Firestore
    
    Args:
        user_id: Firebase user ID
        
    Returns:
        Optional[str]: Master CV text or None if not found
    """
    try:
        doc_ref = db.collection("artifacts").document(APP_ID).collection("users").document(user_id).collection("resumes").document("master")
        doc = doc_ref.get()
        
        if doc.exists:
            return doc.to_dict().get("master_cv")
        return None
    except Exception as e:
        print(f"Error retrieving Master CV: {e}")
        return None

def save_analysis_history(user_id: str, jd_text: str, analysis_result: dict) -> bool:
    """
    Save analysis history to Firestore
    
    Args:
        user_id: Firebase user ID
        jd_text: Job description text
        analysis_result: Analysis result dictionary
        
    Returns:
        bool: True if successful
    """
    try:
        history_ref = db.collection("artifacts").document(APP_ID).collection("users").document(user_id).collection("analysis_history")
        history_ref.add({
            "jd_text": jd_text,
            "analysis_result": analysis_result,
            "created_at": firestore.SERVER_TIMESTAMP
        })
        return True
    except Exception as e:
        print(f"Error saving analysis history: {e}")
        return False

