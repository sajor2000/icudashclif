# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Medical ICU Dashboard implementing the Common Longitudinal ICU data Format (CLIF) standard with dual interfaces for ICU Physicians and Patient Families. Built with React 18, TypeScript, Tailwind CSS v4, and DuckDB WASM for Parquet file processing.

## Key Commands

```bash
npm run dev          # Start development server on port 3000
npm run build        # Build for production
npm run lint         # Run ESLint with max-warnings 0
npm run lint:fix     # Auto-fix ESLint issues
npm run type-check   # TypeScript type checking (tsc --noEmit)
npm run format       # Format code with Prettier
npm run format:check # Check code formatting
```

## Architecture

### Core Technologies
- **Frontend**: React 18 + TypeScript (strict mode)
- **Data Processing**: DuckDB WASM for Parquet files
- **Charts**: Recharts (MUST use `type="linear"` not `type="monotone"`)
- **State**: React Context API (`contexts/PatientContext.tsx`)
- **Styling**: Tailwind CSS v4 with medical color standards

### Path Aliases
All imports use path aliases configured in `tsconfig.json`:
- `@/components/*` → `./src/components/*`
- `@/contexts/*` → `./src/contexts/*`
- `@/types/*` → `./src/types/*`
- `@/services/*` → `./src/services/*`
- `@/utils/*` → `./src/utils/*`

### Data Flow
1. **CLIF Data Loading**: `services/clifDataService.ts` handles Parquet file processing via DuckDB
2. **State Management**: `contexts/PatientContext.tsx` manages global patient data
3. **Type Definitions**: `types/PatientData.ts` defines CLIF-compatible structures
4. **Validation**: `utils/clifValidation.ts` validates incoming data

## Medical Interface Standards

### Critical Requirements
- **Chart Lines**: ALWAYS use `type="linear"` for medical accuracy (never "monotone")
- **No Animations**: Static visualizations only for medical safety
- **Color Standards**: Use CSS variables for medical data states:
  - `--medical-success`: Normal/improving values
  - `--medical-warning`: Borderline/caution values
  - `--medical-error`: Critical/dangerous values
- **Time Ranges**: Support 6/12/24 hour views
- **Viewing Distance**: Typography optimized for 3-6 feet

### Component Structure
- `components/PhysicianDashboard.tsx`: Full clinical data interface
- `components/FamilyDashboard.tsx`: Simplified family-friendly interface
- `components/DataLoader.tsx`: Parquet file upload handling
- Individual feature components for labs, vitals, medications, respiratory support

## CLIF 2.0 Tables

The application implements the following CLIF 2.0 beta tables:

### 1. ADT (Admission, Discharge, Transfer)
- **Purpose**: Tracks patient movement within the hospital
- **Key Fields**: `hospitalization_id`, `hospital_id`, `in_dttm`, `out_dttm`, `location_name`, `location_category`
- **File**: `adt.parquet`

### 2. Hospitalization
- **Purpose**: Contains information about each hospitalization event
- **Key Fields**: `patient_id`, `hospitalization_id`, `admission_dttm`, `discharge_dttm`, `admission_type_category`, `discharge_category`
- **File**: `hospitalization.parquet`

### 3. Labs
- **Purpose**: Laboratory test results in long format
- **Key Fields**: `hospitalization_id`, `lab_order_dttm`, `lab_collect_dttm`, `lab_result_dttm`, `lab_name`, `lab_category`, `lab_value`
- **File**: `labs.parquet`

### 4. Medication Admin - Continuous
- **Purpose**: Continuous medication infusions (e.g., vasopressors, sedatives)
- **Key Fields**: `hospitalization_id`, `admin_dttm`, `med_name`, `med_category`, `med_group`, `med_dose`, `med_dose_unit`
- **File**: `medication_admin_continuous.parquet`

### 5. Patient Assessments
- **Purpose**: Various clinical assessments (e.g., GCS, pain scores)
- **Key Fields**: `hospitalization_id`, `recorded_dttm`, `assessment_name`, `assessment_category`
- **File**: `patient_assessments.parquet`

### 6. Respiratory Support
- **Purpose**: Ventilator and respiratory support data
- **Key Fields**: `hospitalization_id`, `resp_dttm`, `device_name`, `device_category`, `mode_name`, `mode_category`
- **File**: `respiratory_support.parquet`

### 7. Demographics
- **Purpose**: Patient demographic information
- **Key Fields**: `patient_id`, `race_name`, `race_category`, `ethnicity_name`, `ethnicity_category`, `sex`
- **File**: `demographics.parquet`

## DuckDB Integration

The app expects CLIF 2.0 formatted Parquet files as described above. The data loading and processing is handled by `services/clifDataService.ts` which uses DuckDB WASM for efficient querying of the Parquet files.

Implementation in `services/clifDataService.ts` requires:
1. DuckDB WASM initialization
2. Parquet file query execution
3. Data transformation to `PatientData` type

## Development Proxy Configuration

Vite proxy configured for backend services:
- `/api` → `http://localhost:8000`
- `/crewai` → `http://localhost:8001`

## Build Configuration

Production build creates optimized chunks:
- `vendor`: React core libraries
- `charts`: Recharts library
- `ui`: UI libraries (lucide-react, motion)
- `data`: Data processing (duckdb-wasm, apache-arrow)

## TypeScript Requirements

- Strict mode enabled
- No unused locals/parameters
- No implicit any
- All CLIF data must use proper type definitions from `types/PatientData.ts`

## Testing Approach

Check README.md and DEVELOPMENT.md for specific testing requirements. No test framework is currently configured - ask user for testing approach if needed.

## MCP Tools for Development

**IMPORTANT**: When working on this project, actively use these MCP tools:

### Essential MCP Tools
- **mcp__Ref**: Use for searching up-to-date documentation on libraries (React, TypeScript, Vite, DuckDB, CrewAI)
- **mcp__brave-search**: Use for finding latest deployment strategies, best practices, and solutions
- **mcp__context7**: Use for retrieving library-specific documentation and code examples
- **mcp__supabase**: If integrating with Supabase for data persistence or real-time features

### When to Use MCP Tools
1. **Before implementing features**: Search for latest best practices and patterns
2. **For deployment planning**: Research current deployment strategies for medical dashboards
3. **For library updates**: Check latest versions and migration guides
4. **For CrewAI integration**: Look up current CrewAI patterns and medical use cases

## CrewAI Integration Architecture (Planned)

### Backend Architecture
The project is pre-configured for CrewAI integration via proxy:
- `/crewai` → `http://localhost:8001` (FastAPI backend for CrewAI agents)

### Planned Agent Framework
Based on CrewAI's multi-agent collaboration model, the following medical agents are planned:

1. **Clinical Insights Agent**
   - Analyzes patient trends and generates AI insights
   - Identifies critical patterns in vital signs and labs
   - Provides evidence-based recommendations

2. **Risk Assessment Agent**
   - Evaluates patient deterioration risk
   - Monitors for sepsis, ARDS, and other ICU complications
   - Generates early warning scores

3. **Medication Optimization Agent**
   - Reviews medication interactions
   - Suggests dose adjustments based on renal/hepatic function
   - Monitors for adverse drug events

4. **Family Communication Agent**
   - Translates medical data into family-friendly language
   - Generates progress summaries
   - Provides educational context

### CrewAI Implementation Guidelines
When implementing CrewAI agents:
1. Use FastAPI backend at port 8001
2. Implement agents as Python classes with specific roles
3. Use task delegation for complex medical analysis
4. Ensure HIPAA compliance in all agent communications
5. Implement rate limiting for API calls
6. Use CrewAI's memory feature for patient context retention

### Example CrewAI Backend Structure
```
crewai-backend/
├── agents/
│   ├── clinical_insights.py
│   ├── risk_assessment.py
│   ├── medication_optimizer.py
│   └── family_communicator.py
├── crews/
│   └── icu_analysis_crew.py
├── api/
│   └── endpoints.py
└── main.py  # FastAPI app
```

### Integration Points
- Frontend calls CrewAI endpoints via `/crewai/` proxy
- Agents process CLIF data from DuckDB queries
- Results stored in `PatientData.aiInsights` array
- Real-time updates via WebSocket (future)

## Deployment Guidelines

### Environment Variables
Create `.env` file from `.env.example` with:
```bash
VITE_CLIF_DATA_PATH=/path/to/clif/data
VITE_API_URL=http://localhost:8000
VITE_CREWAI_URL=http://localhost:8001
VITE_ENABLE_AI_INSIGHTS=true
```

### Production Deployment Options

#### 1. Vercel (Recommended for Frontend)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy with environment variables
vercel --prod
```
- Add environment variables in Vercel dashboard
- Use `VITE_` prefix for all client-side variables
- Configure build command: `npm run build`
- Output directory: `dist`

#### 2. Netlify
```bash
# Create netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "18"
```

#### 3. Railway (Full Stack)
- Supports both frontend and backend services
- Auto-deploys from GitHub
- Configure environment variables in dashboard
- Set build command: `npm run build`
- Set start command: `npm run preview`

#### 4. AWS/Azure/GCP (HIPAA Compliant)
- Use for production medical data
- Requires BAA (Business Associate Agreement)
- Configure encryption at rest and in transit
- Enable audit logging
- Use managed services for compliance

### HIPAA Compliance Requirements

#### Technical Safeguards
1. **Encryption**: TLS 1.2+ for all data transmission
2. **Access Control**: Implement role-based access (Physician vs Family)
3. **Audit Logs**: Track all data access and modifications
4. **Data Integrity**: Validate all CLIF data before display
5. **Session Management**: Auto-logout after inactivity

#### Deployment Checklist
- [ ] Environment variables secured
- [ ] HTTPS enforced
- [ ] CORS properly configured
- [ ] Rate limiting implemented
- [ ] Error boundaries in place
- [ ] No PHI in logs or error messages
- [ ] Data encryption configured
- [ ] Backup strategy defined
- [ ] Monitoring and alerting setup
- [ ] Load testing completed

### Performance Optimization

#### Build Optimizations
```javascript
// vite.config.ts optimizations
{
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    },
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          charts: ['recharts'],
          ui: ['lucide-react', 'motion'],
          data: ['duckdb-wasm', 'apache-arrow']
        }
      }
    }
  }
}
```

#### Runtime Optimizations
- Lazy load dashboard components
- Implement virtual scrolling for large datasets
- Use React.memo for expensive components
- Cache DuckDB queries
- Implement progressive data loading

### Monitoring & Observability

#### Essential Metrics
- Page load time < 3 seconds
- Time to first byte (TTFB) < 200ms
- Chart render time < 500ms
- DuckDB query time < 1 second
- Error rate < 0.1%

#### Recommended Tools
- **Sentry**: Error tracking and performance monitoring
- **DataDog**: Full-stack observability
- **LogRocket**: Session replay for debugging
- **Grafana**: Custom medical dashboards

### Security Best Practices

1. **Never commit**:
   - `.env` files
   - API keys or tokens
   - Patient data files
   - SSL certificates

2. **Always implement**:
   - Content Security Policy (CSP)
   - Input sanitization
   - SQL injection prevention (parameterized queries)
   - XSS protection
   - CSRF tokens for state-changing operations

3. **Regular updates**:
   - Run `npm audit` weekly
   - Update dependencies monthly
   - Security patches immediately

### Troubleshooting Common Issues

#### Vite Build Issues
```bash
# Clear cache and rebuild
rm -rf node_modules dist
npm install
npm run build
```

#### DuckDB WASM Loading
- Ensure proper CORS headers for Parquet files
- Check browser console for WASM errors
- Verify file paths are correct
- Test with smaller datasets first

#### Environment Variables Not Loading
- Restart dev server after .env changes
- Verify `VITE_` prefix for client variables
- Check build logs for variable injection
- Use `import.meta.env` not `process.env`

### Quick Reference

#### File Structure That Cannot Change
- `types/PatientData.ts` - Core CLIF data structure
- `services/clifDataService.ts` - DuckDB integration point
- `contexts/PatientContext.tsx` - Global state management
- `vite.config.ts` - Proxy and build configuration

#### Critical Medical UI Rules
1. Linear charts only (no monotone curves)
2. No animated transitions
3. 3-6 feet viewing distance optimization
4. 5-second critical information access
5. Color-coded medical states (success/warning/error)

#### API Endpoints Structure
```
/api/           → Backend API (port 8000)
/crewai/        → CrewAI agents (port 8001)
/api/patients   → Patient data endpoints
/api/clif       → CLIF data processing
/crewai/analyze → AI analysis endpoints
/crewai/insights → Clinical insights
```