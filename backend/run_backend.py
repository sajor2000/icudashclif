#!/usr/bin/env python3
"""
Startup script for the secure ICU Dashboard backend.
Runs the production-ready FastAPI server with security features.
"""

import uvicorn
import os
import sys

if __name__ == "__main__":
    # Ensure we're in the right directory
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    print("🚀 Starting ICU Dashboard Secure Backend...")
    print("📊 API will be available at: http://localhost:8000")
    print("📋 Health check: http://localhost:8000/health")
    print("🔒 Using secure implementations with:")
    print("   - SQL injection prevention")
    print("   - Input validation")
    print("   - TTL caching")
    print("   - Request tracking")
    print("   - Memory management")
    print()
    
    try:
        uvicorn.run(
            "main:app",
            host="0.0.0.0",
            port=8000,
            reload=True,
            log_level="info",
            access_log=True
        )
    except KeyboardInterrupt:
        print("\n👋 Shutting down ICU Dashboard Backend...")
    except Exception as e:
        print(f"❌ Failed to start backend: {e}")
        sys.exit(1)