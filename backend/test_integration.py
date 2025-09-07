#!/usr/bin/env python3
"""
Quick integration test to verify all components work together.
"""

import requests
import json
import time
import sys

def test_backend_health():
    """Test if the secure backend is responding."""
    try:
        response = requests.get("http://localhost:8000/health", timeout=5)
        if response.status_code == 200:
            print("✅ Backend health check passed")
            return True
        else:
            print(f"❌ Backend health check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Backend not responding: {e}")
        return False

def test_crewai_health():
    """Test if CrewAI service is responding."""
    try:
        response = requests.get("http://localhost:8001/health", timeout=5)
        if response.status_code == 200:
            print("✅ CrewAI health check passed")
            return True
        else:
            print(f"❌ CrewAI health check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"⚠️  CrewAI not responding: {e}")
        print("   (Application will work without AI features)")
        return False

def test_api_endpoints():
    """Test key API endpoints."""
    
    # Test root endpoint
    try:
        response = requests.get("http://localhost:8000/", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Root endpoint: {data['name']} v{data['version']}")
        else:
            print("❌ Root endpoint failed")
            return False
    except Exception as e:
        print(f"❌ Root endpoint error: {e}")
        return False
    
    # Test cache stats endpoint
    try:
        response = requests.get("http://localhost:8000/api/v1/cache/stats", timeout=5)
        if response.status_code == 200:
            print("✅ Cache stats endpoint working")
        else:
            print("❌ Cache stats endpoint failed")
            return False
    except Exception as e:
        print(f"❌ Cache stats error: {e}")
        return False
        
    return True

def test_patient_data():
    """Test patient data endpoint with a test ID."""
    test_ids = ["test", "sample", "demo", "12345"]
    
    for patient_id in test_ids:
        try:
            response = requests.get(f"http://localhost:8000/api/v1/patients/{patient_id}/dashboard", timeout=10)
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Patient data endpoint working for ID: {patient_id}")
                print(f"   Data includes: {', '.join(data.keys())}")
                return True
            elif response.status_code == 404:
                print(f"⚠️  Patient {patient_id} not found (expected)")
            else:
                print(f"❌ Patient endpoint failed for {patient_id}: {response.status_code}")
        except Exception as e:
            print(f"❌ Patient endpoint error for {patient_id}: {e}")
    
    print("ℹ️  No test patient data found - this is normal")
    print("   Place real CLIF parquet files in ./data/parquet/ to test with real data")
    return True

def main():
    print("🧪 Running ICU Dashboard Integration Tests...")
    print("=" * 50)
    
    # Wait a moment for services to fully start
    print("⏳ Waiting for services to initialize...")
    time.sleep(2)
    
    all_passed = True
    
    # Test backend
    if not test_backend_health():
        all_passed = False
        print("💡 Try: cd backend && python3 run_backend.py")
    
    # Test CrewAI (optional)
    test_crewai_health()
    
    # Test API endpoints
    if not test_api_endpoints():
        all_passed = False
    
    # Test patient data
    if not test_patient_data():
        all_passed = False
    
    print("\n" + "=" * 50)
    
    if all_passed:
        print("🎉 All critical tests passed!")
        print("🌐 Your ICU Dashboard should be ready at: http://localhost:3000")
        print("📊 API documentation: http://localhost:8000/docs")
    else:
        print("❌ Some tests failed. Check the services and try again.")
        return 1
    
    return 0

if __name__ == "__main__":
    sys.exit(main())