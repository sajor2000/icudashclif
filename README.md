# Common Longitudinal ICU data Format (CLIF) ICU Dashboard

Advanced ICU Analytics Dashboard for critical care medical interfaces serving both ICU Physicians and Patient Families.

## Overview

This dashboard provides real-time visualization of ICU patient data using the Common Longitudinal ICU data Format (CLIF) standard. It features:

- **Dual Interface Design**: Separate dashboards for ICU Physicians (clinical decision support) and Patient Families (understandable progress updates)
- **Medical Safety Standards**: Follows strict medical interface design principles with safety-first constraints
- **Data Visualization**: Clean trend visualization with 6, 12, 24-hour views on vital signs
- **AI Clinical Insights**: Trend analysis with AI-generated clinical insights
- **Dark/Light Mode**: Professional theming for different lighting conditions
- **CLIF Integration**: Ready for Parquet file data loading using DuckDB

## Architecture

- **Frontend**: React 18 + TypeScript + Tailwind CSS v4
- **Data Processing**: DuckDB WASM for Parquet file analysis
- **Charts**: Recharts with linear trend lines (medical standard)
- **State Management**: React Context API
- **Styling**: Custom medical color standards with Slack-inspired theming

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd clif-icu-dashboard

# Install dependencies
npm install

# Start development server
npm run dev
```

## Development Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint issues
npm run type-check   # TypeScript type checking
npm run format       # Format code with Prettier
npm run format:check # Check code formatting
```

## Project Structure

```
├── App.tsx                 # Main application entry point
├── components/             # React components
│   ├── PhysicianDashboard.tsx
│   ├── FamilyDashboard.tsx
│   ├── DataLoader.tsx
│   └── ui/                 # shadcn/ui components
├── contexts/               # React contexts
│   └── PatientContext.tsx
├── services/               # Data services
│   └── clifDataService.ts  # CLIF data processing
├── types/                  # TypeScript definitions
│   └── PatientData.ts      # CLIF data structures
├── utils/                  # Utility functions
└── styles/
    └── globals.css         # Tailwind CSS with medical colors
```

## Data Integration

### CLIF Data Format

The dashboard expects data in the Common Longitudinal ICU data Format (CLIF) using Parquet files:

```
/path/to/clif-data/
├── vitals.parquet         # Time-series vital signs
├── labs.parquet           # Laboratory values
├── medications.parquet    # Medication administration
├── respiratory.parquet    # Respiratory support data
└── demographics.parquet   # Patient demographics
```

### Adding Real Data

1. **Implement DuckDB Connection**: Update `services/clifDataService.ts` with your DuckDB initialization
2. **Configure Data Paths**: Set up your Parquet file paths in the DataLoader component
3. **Update Patient Context**: Modify `contexts/PatientContext.tsx` for your data loading logic

## Medical Interface Standards

### Color Standards
- **Success/Stable**: Green tones for normal/improving values
- **Warning**: Orange for caution/borderline values  
- **Error/Critical**: Red for dangerous values
- **Info**: Blue for informational displays
- **Neutral**: Gray for inactive/disabled states

### Typography
- Clean, medical-grade typography for 3-6 feet viewing distance
- Critical information accessible in under 5 seconds
- Three-zone information hierarchy

### Trend Visualization
- **Linear trend lines** (not monotone) for medical accuracy
- **Static visualizations** (no moving animations)
- **6/12/24 hour** time range options
- **Color-coded trends** with percentage indicators

## User Types

### ICU Physicians
- Comprehensive clinical data with full trend analysis
- AI clinical insights and recommendations
- Detailed medication and device monitoring
- Critical lab value highlighting

### Patient Families  
- Simplified progress indicators
- Easy-to-understand explanations
- Visual recovery timeline
- Compassionate language and design

## Contributing

1. Follow the established medical interface design principles
2. Maintain TypeScript strict mode compliance
3. Use the existing color standards for medical data
4. Ensure all trends use linear (not monotone) visualization
5. Test with both light and dark themes

## Technology Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS v4** - Styling
- **DuckDB WASM** - Data processing
- **Recharts** - Medical charts
- **Radix UI** - Accessible components
- **Motion** - Subtle animations
- **Apache Arrow** - Columnar data format

## License

MIT License - See LICENSE file for details

## Medical Disclaimer

This dashboard is designed for educational and development purposes. Always follow your institution's medical software validation and regulatory requirements before use in clinical settings.