#!/bin/bash

# ICU Dashboard Full Stack Startup Script
# This starts the complete application with all services

echo "🏥 Starting ICU Dashboard Full Stack..."
echo "=================================================="

# Function to check if port is in use
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null ; then
        echo "⚠️  Port $port is already in use. Please stop the existing service first."
        return 1
    fi
    return 0
}

# Function to cleanup background processes on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down all services..."
    
    # Kill background processes
    if [[ -n $BACKEND_PID ]]; then
        kill $BACKEND_PID 2>/dev/null
        echo "✅ Stopped backend (PID: $BACKEND_PID)"
    fi
    
    if [[ -n $CREWAI_PID ]]; then
        kill $CREWAI_PID 2>/dev/null
        echo "✅ Stopped CrewAI service (PID: $CREWAI_PID)"
    fi
    
    # Kill any remaining processes on our ports
    pkill -f "run_backend" 2>/dev/null
    pkill -f "run_crewai" 2>/dev/null
    pkill -f ":8000" 2>/dev/null
    pkill -f ":8001" 2>/dev/null
    
    echo "👋 All services stopped. Goodbye!"
    exit 0
}

# Set up trap for cleanup
trap cleanup SIGINT SIGTERM EXIT

# Check if ports are available
echo "🔍 Checking ports..."
check_port 8000 || exit 1
check_port 8001 || exit 1
check_port 3000 || exit 1

# Check if Python environment has required packages
echo "🔍 Checking Python dependencies..."
cd backend || exit 1

python3 -c "import fastapi, uvicorn, duckdb" 2>/dev/null || {
    echo "❌ Missing Python dependencies. Please install:"
    echo "pip install fastapi uvicorn duckdb pydantic"
    exit 1
}

echo "✅ Python dependencies OK"

# Check for CLIF data
if [ ! -d "../data/parquet" ]; then
    echo "⚠️  CLIF data directory not found at ../data/parquet"
    echo "   Please place your CLIF parquet files there:"
    echo "   - clif_hospitalization.parquet"
    echo "   - clif_labs.parquet"  
    echo "   - clif_medication_admin_continuous.parquet"
    echo "   - clif_respiratory_support.parquet"
    echo ""
    echo "   Creating directory for you..."
    mkdir -p "../data/parquet"
fi

# Start backend service (port 8000)
echo "🚀 Starting secure backend on port 8000..."
python3 run_backend.py > backend.log 2>&1 &
BACKEND_PID=$!
sleep 3

# Check if backend started successfully
if ps -p $BACKEND_PID > /dev/null; then
    echo "✅ Backend started (PID: $BACKEND_PID)"
else
    echo "❌ Backend failed to start. Check backend.log for errors."
    exit 1
fi

# Start CrewAI service (port 8001) - optional
echo "🤖 Starting CrewAI AI agents on port 8001..."
python3 run_crewai.py > crewai.log 2>&1 &
CREWAI_PID=$!
sleep 3

# Check if CrewAI started (non-fatal if it fails)
if ps -p $CREWAI_PID > /dev/null; then
    echo "✅ CrewAI service started (PID: $CREWAI_PID)"
else
    echo "⚠️  CrewAI service failed to start (check crewai.log)"
    echo "   Application will work without AI features"
    CREWAI_PID=""
fi

# Go back to frontend directory
cd ..

# Check if Node.js dependencies exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing Node.js dependencies..."
    npm install || {
        echo "❌ Failed to install Node.js dependencies"
        exit 1
    }
fi

echo ""
echo "🎉 All services started successfully!"
echo "=================================================="
echo "🌐 Frontend:     http://localhost:3000"
echo "📊 API Backend:  http://localhost:8000"
echo "🩺 Health Check: http://localhost:8000/health"
if [[ -n $CREWAI_PID ]]; then
    echo "🤖 AI Agents:    http://localhost:8001"
fi
echo "=================================================="
echo ""
echo "💡 Tips:"
echo "   - Place CLIF parquet files in ./data/parquet/"
echo "   - Backend logs: ./backend/backend.log"
echo "   - CrewAI logs: ./backend/crewai.log"
echo "   - Press Ctrl+C to stop all services"
echo ""

# Start frontend (this will run in foreground)
echo "🎨 Starting frontend on port 3000..."
npm run dev