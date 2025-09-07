# Development Guide - Common Longitudinal ICU data Format (CLIF) Dashboard

## Quick Start

1. **Clone and Setup**
   ```bash
   git clone <repository-url>
   cd clif-icu-dashboard
   npm install
   cp .env.example .env
   npm run dev
   ```

2. **Environment Configuration**
   - Copy `.env.example` to `.env`
   - Update `VITE_CLIF_DATA_PATH` with your Parquet file location
   - Configure DuckDB settings for your system

## Development Workflow

### Backend Integration Steps

1. **DuckDB Integration**
   ```typescript
   // In services/clifDataService.ts
   import * as duckdb from 'duckdb-wasm';
   
   // Initialize DuckDB connection
   const db = await duckdb.createDuckDb();
   const connection = await db.connect();
   ```

2. **Data Loading Pipeline**
   ```typescript
   // Load CLIF Parquet files
   const vitals = await connection.query(`
     SELECT * FROM read_parquet('${dataPath}/vitals.parquet')
     WHERE patient_id = ?
     ORDER BY timestamp
   `, [patientId]);
   ```

3. **Real-time Updates** (Future)
   - WebSocket integration for live data
   - Update `PatientContext` for real-time state management
   - Implement data refresh intervals

### Code Structure

```
services/clifDataService.ts  # Data loading and processing
contexts/PatientContext.tsx # Global state management  
types/PatientData.ts        # CLIF data type definitions
utils/clifValidation.ts     # Data validation utilities
```

### Medical Interface Standards

#### Color Usage
```css
/* Use these CSS variables for medical data */
--medical-success: Normal/improving values
--medical-warning: Borderline/caution values  
--medical-error: Critical/dangerous values
--medical-info: Informational displays
--medical-neutral: Inactive/disabled states
```

#### Chart Configuration
```typescript
// Always use linear type for medical trend lines
<LineChart>
  <Line 
    type="linear"  // NOT "monotone" 
    stroke="var(--chart-1)"
    strokeWidth={2}
  />
</LineChart>
```

#### Typography Hierarchy
- **H1**: Dashboard titles (3-6 feet viewing distance)
- **H2**: Section headers
- **H3**: Subsection headers  
- **Body**: Data values and descriptions
- **Mono**: Patient IDs, timestamps, critical values

### Data Integration Checklist

- [ ] DuckDB WASM initialization
- [ ] Parquet file path configuration
- [ ] Patient ID validation
- [ ] Time-series data parsing
- [ ] Trend calculation implementation
- [ ] AI insights integration
- [ ] Error handling for missing data
- [ ] Data validation pipeline
- [ ] Real-time update mechanism (optional)

### Testing Strategy

#### Manual Testing
1. **Role Selection**: Test both physician and family dashboards
2. **Data Loading**: Test with various Parquet file structures
3. **Theme Toggle**: Verify both light and dark modes
4. **Responsive Design**: Test on different screen sizes
5. **Error Handling**: Test with invalid/missing data

#### Data Validation Testing
```typescript
import { validatePatientData } from './utils/clifValidation';

const result = validatePatientData(patientData);
if (!result.isValid) {
  console.error('Data validation errors:', result.errors);
}
```

### Common Integration Issues

#### DuckDB WASM Setup
```typescript
// Ensure proper WASM initialization
const DUCKDB_BUNDLES = await duckdb.selectBundle();
const worker = new Worker(DUCKDB_BUNDLES.mainWorker);
const logger = new duckdb.ConsoleLogger();
const db = new duckdb.AsyncDuckDB(logger, worker);
await db.instantiate(DUCKDB_BUNDLES.mainModule);
```

#### Parquet File Access
- Ensure proper CORS headers for file access
- Handle file path resolution correctly
- Implement proper error handling for missing files

#### Time Zone Handling
```typescript
// Always use UTC timestamps for consistency
const timestamp = new Date(utcString);
const localTime = timestamp.toLocaleString();
```

### Performance Optimization

#### Data Loading
- Implement data caching for frequently accessed patients
- Use pagination for large time-series datasets
- Consider data aggregation for performance

#### Chart Rendering
- Limit data points for chart performance (sample if needed)
- Use memo for expensive calculations
- Implement lazy loading for non-visible charts

### Deployment Considerations

#### Production Build
```bash
npm run build
npm run preview  # Test production build locally
```

#### Environment Variables
- Never commit real API keys or database credentials
- Use different configurations for dev/staging/production
- Validate required environment variables on startup

#### Medical Compliance
- Ensure HIPAA compliance for any patient data handling
- Implement proper data encryption for transmission
- Follow institution-specific medical software guidelines
- Add appropriate medical disclaimers

### Debugging Tools

#### React DevTools
- Install React Developer Tools browser extension
- Monitor PatientContext state changes
- Profile component re-renders

#### Network Debugging
- Monitor DuckDB query performance
- Track Parquet file loading times
- Debug WebSocket connections (if using real-time data)

#### Console Commands
```javascript
// Access patient data in console
window.__CLIF_DEBUG__ = {
  currentPatient: getCurrentPatient(),
  validateData: (data) => validatePatientData(data),
  reloadData: () => loadPatientData(config)
};
```

### Code Quality Standards

#### TypeScript
- Maintain strict mode compliance
- Use proper type definitions for all CLIF data
- Avoid `any` types - use proper interfaces

#### Code Formatting
```bash
npm run format      # Format with Prettier
npm run lint:fix    # Fix ESLint issues
npm run type-check  # Validate TypeScript
```

#### Medical Safety
- Always validate data before display
- Implement proper error boundaries
- Handle edge cases gracefully
- Use defensive programming for critical calculations

### Next Steps for Production

1. **Real-time Data Integration**
2. **Advanced AI Clinical Insights**  
3. **Multi-patient Dashboard Views**
4. **Historical Data Analysis Tools**
5. **Integration with Hospital Information Systems**
6. **Mobile-responsive Enhancements**
7. **Accessibility Compliance (WCAG)**
8. **Performance Monitoring and Analytics**