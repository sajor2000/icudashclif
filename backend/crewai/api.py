"""FastAPI endpoints for CrewAI analysis."""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import Dict, Any, Optional
import logging
from datetime import datetime
import asyncio
import functools

from .crews.icu_analysis_crew import ICUAnalysisCrew

logger = logging.getLogger(__name__)

# Response models
class AnalysisResponse(BaseModel):
    hospitalization_id: str
    clinical_insights: str
    type: str
    timestamp: datetime

class FamilyUpdateResponse(BaseModel):
    hospitalization_id: str
    family_update: str
    type: str
    reading_level: str
    timestamp: datetime

# Global crew instance
icu_crew = ICUAnalysisCrew()

# Create FastAPI app for CrewAI endpoints
crewai_app = FastAPI(
    title="ICU Dashboard CrewAI API",
    description="AI agents for clinical pattern detection and family communication",
    version="1.0.0"
)

def run_in_threadpool(func):
    """Run CPU-bound function in thread pool."""
    @functools.wraps(func)
    async def wrapper(*args, **kwargs):
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(None, func, *args, **kwargs)
    return wrapper

@crewai_app.get("/")
def root():
    """Root endpoint for CrewAI API."""
    return {
        "message": "ICU Dashboard CrewAI API",
        "version": "1.0.0",
        "agents": ["Clinical Insights", "Family Communicator"]
    }

@crewai_app.get("/health")
def health():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "timestamp": datetime.now(),
        "agents_loaded": True
    }

@crewai_app.post("/analyze/{hospitalization_id}", response_model=AnalysisResponse)
async def analyze_patient(hospitalization_id: str):
    """Run clinical pattern analysis for a patient."""
    try:
        logger.info(f"Starting clinical analysis for {hospitalization_id}")
        
        # Run analysis in thread pool to avoid blocking
        analysis_func = run_in_threadpool(icu_crew.analyze_patient)
        result = await analysis_func(hospitalization_id)
        
        response = AnalysisResponse(
            hospitalization_id=result["hospitalization_id"],
            clinical_insights=result["clinical_insights"],
            type=result["type"],
            timestamp=datetime.now()
        )
        
        logger.info(f"Clinical analysis completed for {hospitalization_id}")
        return response
        
    except Exception as e:
        logger.error(f"Analysis failed for {hospitalization_id}: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@crewai_app.post("/family-update/{hospitalization_id}", response_model=FamilyUpdateResponse)
async def create_family_update(hospitalization_id: str):
    """Create family-friendly update for a patient."""
    try:
        logger.info(f"Creating family update for {hospitalization_id}")
        
        # Run family update in thread pool
        update_func = run_in_threadpool(icu_crew.create_family_update)
        result = await update_func(hospitalization_id)
        
        response = FamilyUpdateResponse(
            hospitalization_id=result["hospitalization_id"],
            family_update=result["family_update"],
            type=result["type"],
            reading_level=result["reading_level"],
            timestamp=datetime.now()
        )
        
        logger.info(f"Family update completed for {hospitalization_id}")
        return response
        
    except Exception as e:
        logger.error(f"Family update failed for {hospitalization_id}: {e}")
        raise HTTPException(status_code=500, detail=f"Family update failed: {str(e)}")

@crewai_app.post("/analyze-async/{hospitalization_id}")
async def analyze_patient_async(hospitalization_id: str, background_tasks: BackgroundTasks):
    """Start asynchronous analysis (returns immediately)."""
    def run_analysis():
        try:
            result = icu_crew.analyze_patient(hospitalization_id)
            logger.info(f"Background analysis completed for {hospitalization_id}")
            # In production, you might store results in cache/database
        except Exception as e:
            logger.error(f"Background analysis failed for {hospitalization_id}: {e}")
    
    background_tasks.add_task(run_analysis)
    
    return {
        "message": f"Analysis started for {hospitalization_id}",
        "status": "processing",
        "timestamp": datetime.now()
    }