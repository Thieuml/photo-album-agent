"""
Python ML/CV Service for Photo Analysis
FastAPI service that handles photo analysis tasks
"""

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
import os
from dotenv import load_dotenv

from backend.services.photo_analyzer import PhotoAnalyzer
from backend.services.face_detector import FaceDetector
from backend.services.location_extractor import LocationExtractor

load_dotenv()

app = FastAPI(title="Photo Album Agent - ML Service", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
photo_analyzer = PhotoAnalyzer()
face_detector = FaceDetector()
location_extractor = LocationExtractor()


class PhotoAnalysisRequest(BaseModel):
    photo_id: str
    photo_path: str


class PhotoAnalysisResponse(BaseModel):
    photo_id: str
    analysis: dict


class BatchAnalysisRequest(BaseModel):
    photos: List[PhotoAnalysisRequest]


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "ok", "service": "photo-analysis"}


@app.post("/analyze", response_model=PhotoAnalysisResponse)
async def analyze_photo(request: PhotoAnalysisRequest):
    """
    Analyze a single photo
    Returns content classification, quality scores, and other analysis
    """
    try:
        if not os.path.exists(request.photo_path):
            raise HTTPException(status_code=404, detail="Photo file not found")

        # Perform analysis
        analysis = await photo_analyzer.analyze(request.photo_path)

        return PhotoAnalysisResponse(
            photo_id=request.photo_id,
            analysis=analysis
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@app.post("/analyze/batch", response_model=List[PhotoAnalysisResponse])
async def analyze_photos_batch(request: BatchAnalysisRequest):
    """
    Analyze multiple photos in batch
    """
    results = []
    for photo_request in request.photos:
        try:
            analysis = await photo_analyzer.analyze(photo_request.photo_path)
            results.append(PhotoAnalysisResponse(
                photo_id=photo_request.photo_id,
                analysis=analysis
            ))
        except Exception as e:
            # Continue processing other photos even if one fails
            print(f"Error analyzing photo {photo_request.photo_id}: {e}")
            continue

    return results


@app.post("/detect-faces")
async def detect_faces(request: PhotoAnalysisRequest):
    """
    Detect faces in a photo
    """
    try:
        if not os.path.exists(request.photo_path):
            raise HTTPException(status_code=404, detail="Photo file not found")

        faces = await face_detector.detect(request.photo_path)

        return {
            "photo_id": request.photo_id,
            "faces": faces
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Face detection failed: {str(e)}")


@app.post("/extract-location")
async def extract_location(request: PhotoAnalysisRequest):
    """
    Extract location information from photo metadata
    """
    try:
        if not os.path.exists(request.photo_path):
            raise HTTPException(status_code=404, detail="Photo file not found")

        location = await location_extractor.extract(request.photo_path)

        return {
            "photo_id": request.photo_id,
            "location": location
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Location extraction failed: {str(e)}")


if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)

