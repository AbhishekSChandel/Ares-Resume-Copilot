from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from mangum import Mangum
from app.routes import analyze, cv

app = FastAPI(
    title="Ares Resume Co-pilot API",
    description="AI-powered resume analysis and tailoring API",
    version="1.0.0"
)

# CORS configuration for Chrome Extension
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(analyze.router, prefix="/api", tags=["analyze"])
app.include_router(cv.router, prefix="/api", tags=["cv"])

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "ares-resume-co-pilot"}

# Lambda handler
handler = Mangum(app, lifespan="off")

