# ICU Dashboard Backend

FastAPI backend for the CLIF ICU Dashboard that connects to real parquet files and provides patient data to the frontend.

## Quick Start

### Prerequisites
- Python 3.9+
- Node.js (for frontend)
- CLIF parquet files in `data/parquet/` directory

### Installation

1. **Create virtual environment**:
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. **Install dependencies**:
```bash
pip install -r requirements.txt
```

3. **Configure environment**:
```bash
# Edit .env file with your settings
cp .env.example .env
```

4. **Run the backend**:
```bash
# Using the run script
./run.sh

# Or manually
uvicorn main:app --reload --port 8000
```

The API will be available at http://localhost:8000

## Available Endpoints

### Patient Data
- `GET /api/v1/patients/{hospitalization_id}/dashboard` - Get complete dashboard data
- `GET /api/v1/patients/{hospitalization_id}/labs` - Get laboratory results
- `GET /api/v1/patients/{hospitalization_id}/medications` - Get medication administration
- `GET /api/v1/patients/{hospitalization_id}/respiratory` - Get respiratory support data
- `GET /api/v1/patients/{hospitalization_id}/family-update` - Get family-friendly update

### Analytics
- `GET /api/v1/analytics/patterns/{hospitalization_id}` - Get pattern analysis
- `GET /api/v1/analytics/summary/{hospitalization_id}` - Get analytics summary

### Health Check
- `GET /health` - Check backend health status
- `GET /` - Root endpoint with API info

## Testing with Sample Data

To find available hospitalization IDs in your parquet files:

```python
import duckdb

conn = duckdb.connect()
result = conn.execute("""
    SELECT DISTINCT hospitalization_id 
    FROM read_parquet('data/parquet/clif_hospitalization.parquet')
    LIMIT 10
""").fetchall()

print("Available hospitalization IDs:", result)
```

Then use one of these IDs to test the API:

```bash
# Test the dashboard endpoint
curl http://localhost:8000/api/v1/patients/{hospitalization_id}/dashboard

# Or open in browser
http://localhost:8000/api/v1/patients/{hospitalization_id}/dashboard
```

## Frontend Integration

The frontend is configured to proxy API requests to the backend:

1. **Start the backend** (port 8000):
```bash
cd backend
./run.sh
```

2. **Start the frontend** (port 3000):
```bash
cd ..  # Go to project root
npm run dev
```

3. **Access the dashboard**:
   - Open http://localhost:3000
   - Select role (Physician or Family)
   - Enter a valid hospitalization ID from your parquet files

## Data Flow

1. Frontend requests patient data using hospitalization_id
2. Backend queries CLIF parquet files using DuckDB:
   - `clif_patient.parquet` - Demographics
   - `clif_labs.parquet` - Laboratory results
   - `clif_medication_admin_continuous.parquet` - Continuous medications
   - `clif_respiratory_support.parquet` - Ventilator data
3. Data is transformed to match frontend TypeScript interfaces
4. Trends and patterns are calculated
5. JSON response sent to frontend

## Architecture

```
backend/
├── main.py                 # FastAPI application
├── config/
│   └── settings.py        # Configuration
├── database/
│   └── duckdb_service.py  # DuckDB queries
├── models/
│   └── frontend/          # Pydantic models
├── transformers/
│   └── clif_transformer.py # Data transformation
└── api/
    └── v1/
        ├── patient.py     # Patient endpoints
        └── analytics.py   # Analytics endpoints
```

## Troubleshooting

### "Hospitalization not found" error
- Verify the hospitalization_id exists in your parquet files
- Check that parquet files are in the correct location (`data/parquet/`)

### Connection refused
- Ensure backend is running on port 8000
- Check CORS settings in main.py
- Verify frontend proxy configuration in vite.config.ts

### Empty data responses
- Some CLIF tables may not have data for all patients
- Vitals are currently mocked as they're not in available tables
- Check backend logs for query errors

## Next Steps

1. **Add CrewAI agents** for intelligent pattern detection
2. **Implement family communication agents** for simplified explanations
3. **Add real-time data updates** via WebSocket
4. **Enhance error handling** and validation
5. **Add authentication** for production use