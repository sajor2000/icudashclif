"""Secure, production-ready FastAPI backend for ICU Dashboard."""

from fastapi import FastAPI, HTTPException, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import logging
import time
from datetime import datetime
from typing import Dict, Any
import asyncio
from concurrent.futures import ThreadPoolExecutor

from validation import HospitalizationIdParams, TimeRangeParams
from cache import ttl_cached, hospitalization_cache, labs_cache, medications_cache, respiratory_cache
from db import execute_secure_query, initialize_data_dir
from transform import to_patient_data_compatible

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Global thread pool executor
executor: ThreadPoolExecutor = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage application lifecycle with proper cleanup."""
    global executor
    
    # Startup
    logger.info("Starting ICU Dashboard Secure Backend v4.0.0")
    executor = ThreadPoolExecutor(max_workers=4, thread_name_prefix="icu-worker")
    
    try:
        initialize_data_dir()
        logger.info("Data directory initialized successfully")
    except Exception as e:
        logger.error(f"Failed to initialize data directory: {e}")
        raise
    
    yield
    
    # Shutdown
    logger.info("Shutting down ICU Dashboard Backend...")
    if executor:
        executor.shutdown(wait=True, timeout=10)

app = FastAPI(
    title="ICU Dashboard Secure API",
    description="Production-ready secure API for CLIF ICU data visualization",
    version="4.0.0",
    lifespan=lifespan
)

# Middleware stack
app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://localhost:3000"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
    max_age=3600,
)

# Request ID middleware for tracking
@app.middleware("http")
async def add_request_id(request: Request, call_next):
    """Add unique request ID for tracking."""
    request_id = f"req_{int(time.time() * 1000)}"
    request.state.request_id = request_id
    
    # Add to logging context
    old_factory = logging.getLogRecordFactory()
    def record_factory(*args, **kwargs):
        record = old_factory(*args, **kwargs)
        record.request_id = request_id
        return record
    
    logging.setLogRecordFactory(record_factory)
    
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    
    response.headers["X-Request-ID"] = request_id
    response.headers["X-Process-Time"] = str(process_time)
    
    # Reset logging factory
    logging.setLogRecordFactory(old_factory)
    
    logger.info(f"Request completed in {process_time:.3f}s")
    return response

# Exception handlers
@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    """Handle HTTP exceptions securely."""
    logger.warning(f"HTTP exception: {exc.status_code} - {exc.detail}")
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": exc.detail,
            "request_id": getattr(request.state, 'request_id', 'unknown')
        }
    )

@app.exception_handler(ValueError)
async def value_error_handler(request: Request, exc: ValueError):
    """Handle validation errors."""
    logger.warning(f"Validation error: {exc}")
    return JSONResponse(
        status_code=400,
        content={
            "error": "Invalid input parameter",
            "request_id": getattr(request.state, 'request_id', 'unknown')
        }
    )

@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Handle unexpected exceptions without exposing internals."""
    request_id = getattr(request.state, 'request_id', 'unknown')
    logger.error(f"Unexpected error: {exc}", exc_info=True)
    
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "request_id": request_id
        }
    )

# Secure cached query functions
@ttl_cached(hospitalization_cache, ttl=300)
def get_hospitalization_secure(hospitalization_id: str) -> Dict[str, Any]:
    """Get hospitalization data with secure caching."""
    results = execute_secure_query("get_hospitalization", hospitalization_id, "hospitalization")
    return results[0] if results else None

@ttl_cached(labs_cache, ttl=300)
def get_labs_secure(hospitalization_id: str) -> list:
    """Get lab results with secure caching."""
    return execute_secure_query("get_labs_with_trends", hospitalization_id, "labs")

@ttl_cached(medications_cache, ttl=300)
def get_medications_secure(hospitalization_id: str) -> list:
    """Get medications with secure caching."""
    return execute_secure_query("get_medications", hospitalization_id, "medication_admin_continuous")

@ttl_cached(respiratory_cache, ttl=300)
def get_respiratory_secure(hospitalization_id: str) -> list:
    """Get respiratory data with secure caching."""
    return execute_secure_query("get_respiratory", hospitalization_id, "respiratory_support")

# API Routes
@app.get("/")
async def root():
    """Root endpoint with API information."""
    return {
        "name": "ICU Dashboard Secure API",
        "version": "4.0.0",
        "status": "operational",
        "features": ["secure_queries", "ttl_caching", "request_tracking", "gzip_compression"],
        "timestamp": datetime.now().isoformat()
    }

@app.get("/health")
async def health_check():
    """Comprehensive health check."""
    try:
        # Test database connectivity
        test_result = execute_secure_query("get_hospitalization", "test", "hospitalization")
        db_status = "connected"
    except Exception as e:
        logger.error(f"Health check database error: {e}")
        db_status = "error"
    
    return {
        "status": "healthy" if db_status == "connected" else "unhealthy",
        "database": db_status,
        "cache_stats": {
            "hospitalization": hospitalization_cache.get_stats(),
            "labs": labs_cache.get_stats(),
            "medications": medications_cache.get_stats(),
            "respiratory": respiratory_cache.get_stats()
        },
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/v1/patients/{hospitalization_id}/dashboard")
async def get_dashboard(
    hospitalization_id: str,
    hours: int = 24,
    request: Request = None
) -> Dict[str, Any]:
    """Get patient dashboard data with security and performance optimizations."""
    
    # Input validation
    try:
        HospitalizationIdParams(hospitalization_id=hospitalization_id)
        TimeRangeParams(hours=hours)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid parameters: {e}")
    
    logger.info(f"Loading dashboard for hospitalization: {hospitalization_id}")
    
    try:
        # Execute all queries concurrently in thread pool
        loop = asyncio.get_event_loop()
        
        hosp_task = loop.run_in_executor(executor, get_hospitalization_secure, hospitalization_id)
        labs_task = loop.run_in_executor(executor, get_labs_secure, hospitalization_id)
        meds_task = loop.run_in_executor(executor, get_medications_secure, hospitalization_id)
        resp_task = loop.run_in_executor(executor, get_respiratory_secure, hospitalization_id)
        
        # Wait for all queries with timeout
        hosp, labs, meds, resp = await asyncio.wait_for(
            asyncio.gather(hosp_task, labs_task, meds_task, resp_task),
            timeout=30.0
        )
        
        if not hosp:
            raise HTTPException(status_code=404, detail="Patient not found")
        
        # Transform data
        patient_data = to_patient_data_compatible(hosp, labs, meds, resp)
        
        logger.info(f"Dashboard loaded successfully for {hospitalization_id}")
        return patient_data
        
    except asyncio.TimeoutError:
        logger.error(f"Timeout loading dashboard for {hospitalization_id}")
        raise HTTPException(status_code=504, detail="Request timeout")
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error loading dashboard for {hospitalization_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to load patient data")

@app.get("/api/v1/cache/stats")
async def get_cache_stats():
    """Get detailed cache statistics."""
    return {
        "hospitalization": hospitalization_cache.get_stats(),
        "labs": labs_cache.get_stats(), 
        "medications": medications_cache.get_stats(),
        "respiratory": respiratory_cache.get_stats(),
        "timestamp": datetime.now().isoformat()
    }

@app.post("/api/v1/cache/clear")
async def clear_all_caches():
    """Clear all caches (admin endpoint)."""
    hospitalization_cache.clear()
    labs_cache.clear()
    medications_cache.clear()
    respiratory_cache.clear()
    
    logger.info("All caches cleared by admin request")
    return {
        "message": "All caches cleared successfully",
        "timestamp": datetime.now().isoformat()
    }

# CrewAI integration (secure)
try:
    from crewai.api import crewai_app
    app.mount("/crewai", crewai_app)
    logger.info("CrewAI endpoints mounted securely")
except ImportError:
    logger.info("CrewAI not available - continuing without AI features")