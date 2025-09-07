# 🏥 ICU Dashboard - Getting Started

Your ICU Dashboard is now ready for end-to-end testing with secure backend, working CrewAI agents, and your beloved frontend design preserved!

## 🚀 Quick Start

### 1. Start Everything at Once
```bash
./start_all.sh
```

This will:
- ✅ Start the secure backend on port 8000
- ✅ Start CrewAI AI agents on port 8001  
- ✅ Start your frontend on port 3000
- ✅ Check all dependencies and ports
- ✅ Provide helpful status information

### 2. Or Start Services Individually

**Backend only:**
```bash
cd backend
python3 run_backend.py
```

**CrewAI only:**
```bash
cd backend  
python3 run_crewai.py
```

**Frontend only:**
```bash
npm run dev
```

## 📊 CLIF Data Setup

1. Create data directory:
```bash
mkdir -p data/parquet
```

2. Place your CLIF 2.0 parquet files:
```
data/parquet/
├── clif_hospitalization.parquet
├── clif_labs.parquet
├── clif_medication_admin_continuous.parquet
└── clif_respiratory_support.parquet
```

## 🧪 Testing

**Run integration tests:**
```bash
cd backend
python3 test_integration.py
```

**Check individual services:**
- Backend health: http://localhost:8000/health
- CrewAI health: http://localhost:8001/health  
- API docs: http://localhost:8000/docs

## 🎯 What's New & Fixed

### ✅ Security Improvements
- **SQL injection prevention** - All queries use parameterized statements
- **Input validation** - Pydantic schemas validate all inputs
- **Request tracking** - Each request gets unique ID for debugging
- **Memory management** - Proper cleanup of resources and threads
- **Error handling** - Secure error responses without internal exposure

### ✅ Frontend Enhancements  
- **Request cancellation** - Proper AbortController usage
- **Memory leak fixes** - Service cleanup on unmount
- **Production logging** - Console.log only in development
- **Secure service** - Uses production-ready service layer

### ✅ CrewAI Integration
- **Clinical Insights Agent** - Detects patterns in patient data
- **Family Communicator** - 5th-grade reading level explanations  
- **Secure database** - AI agents use secure query functions
- **Real CLIF data** - Works with actual parquet files

## 🌐 Application URLs

Once running, access your application at:
- **Dashboard**: http://localhost:3000
- **API Backend**: http://localhost:8000
- **AI Agents**: http://localhost:8001

## 🔧 Troubleshooting

**Port conflicts:**
```bash
# Kill processes on specific ports
sudo lsof -ti:8000 | xargs kill -9
sudo lsof -ti:8001 | xargs kill -9
sudo lsof -ti:3000 | xargs kill -9
```

**Missing dependencies:**
```bash
# Python backend
pip install fastapi uvicorn duckdb pydantic

# CrewAI (optional)
pip install crewai crewai-tools

# Frontend  
npm install
```

**Check logs:**
- Backend: `./backend/backend.log`
- CrewAI: `./backend/crewai.log`
- Frontend: Terminal output

## 💡 Key Features Preserved

- ✅ **Your original frontend design** - Zero UI changes
- ✅ **All dashboard components** - Physician & Family views  
- ✅ **CLIF data compatibility** - Works with real medical data
- ✅ **Chart visualizations** - All your Recharts components
- ✅ **TypeScript interfaces** - Exact data structure matching
- ✅ **Vite configuration** - All proxy settings maintained

## 🎉 You're Ready!

Your ICU Dashboard now has:
- Production-ready security
- Working AI agents that provide real insights
- Memory-safe resource management  
- Your beautiful original frontend design
- Full CLIF 2.0 parquet file support

Place your CLIF data files and run `./start_all.sh` to see your dashboard in action!