#!/usr/bin/env python3
"""
Startup script for the CrewAI service.
Runs the AI agents API on port 8001.
"""

import uvicorn
import os
import sys

if __name__ == "__main__":
    # Ensure we're in the right directory
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    print("🤖 Starting ICU Dashboard CrewAI Service...")
    print("🧠 AI Agents API will be available at: http://localhost:8001")
    print("🩺 Clinical Insights: http://localhost:8001/analyze/{patient_id}")
    print("👨‍👩‍👧‍👦 Family Updates: http://localhost:8001/family-update/{patient_id}")
    print("🔧 Health check: http://localhost:8001/health")
    print()
    
    try:
        # Check if CrewAI is available
        try:
            from crewai.api import crewai_app
            print("✅ CrewAI agents loaded successfully")
        except ImportError:
            print("⚠️  CrewAI not installed - install with: pip install crewai crewai-tools")
            sys.exit(1)
        
        uvicorn.run(
            "crewai.api:crewai_app",
            host="0.0.0.0",
            port=8001,
            reload=True,
            log_level="info",
            access_log=True
        )
    except KeyboardInterrupt:
        print("\n👋 Shutting down CrewAI Service...")
    except Exception as e:
        print(f"❌ Failed to start CrewAI service: {e}")
        sys.exit(1)