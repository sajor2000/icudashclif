// Common Longitudinal ICU data Format (CLIF) Compatible Data Structure
export interface PatientData {
  // Patient Demographics - Common Longitudinal ICU data Format (CLIF) Compatible
  patientId: string;
  admissionId: string;
  age?: number;
  sex?: 'M' | 'F';
  admissionTimestamp: Date;
  dischargeTimestamp?: Date;
  
  // Vital Signs - Time Series Data
  vitals: {
    heartRate?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    bloodPressureSystolic?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    bloodPressureDiastolic?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    meanArterialPressure?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    respiratoryRate?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    oxygenSaturation?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    temperature?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
  };
  
  // Respiratory Support - Time Series Data
  respiratorySupport: {
    currentDevice: 'invasive_ventilator' | 'high_flow_nasal_cannula' | 'nasal_cannula' | 'room_air' | 'non_invasive_ventilation';
    currentMode?: string;
    
    // Time Series Parameters
    fiO2?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    peep?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    tidalVolume?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    peakPressure?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    plateauPressure?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    minuteVentilation?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    flowRate?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    oxygenFlow?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
  };
  
  // Laboratory Values - Time Series Data
  labs: {
    // Complete Blood Count
    hemoglobin?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    hematocrit?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    whiteBloodCells?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    platelets?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    
    // Basic Metabolic Panel
    creatinine?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    potassium?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    sodium?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    glucose?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    bun?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    
    // Liver Function Tests
    alt?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    ast?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    bilirubin?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    albumin?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    
    // Critical Markers
    lactate?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    troponin?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    procalcitonin?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    bnp?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    
    // Blood Gas
    ph?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    pco2?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    po2?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
    bicarbonate?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
  };
  
  // Medications - Time Series Data
  medications: {
    continuousDrips?: Array<{
      name: string;
      category: 'vasopressor' | 'inotrope' | 'sedative' | 'analgesic' | 'antiarrhythmic' | 'anticoagulant' | 'metabolic' | 'other';
      doseHistory: Array<{ timestamp: Date; dose: number; unit: string; trend?: 'up' | 'down' | 'stable'; percentage?: number }>;
      indication: string;
      startTime: Date;
      stopTime?: Date;
    }>;
    intermittent?: Array<{
      name: string;
      administration: Array<{ timestamp: Date; dose?: number; unit?: string }>;
      frequency: string;
      indication: string;
    }>;
  };
  
  // Patient Status Timeline
  status: {
    consciousness?: Array<{ timestamp: Date; value: 'sedated' | 'responsive' | 'awake' | 'confused' }>;
    mobility?: Array<{ timestamp: Date; value: 'bedbound' | 'limited' | 'mobile' }>;
  };
  
  // AI Clinical Insights - Generated from Data
  aiInsights?: Array<{
    timestamp: Date;
    category: 'hemodynamic' | 'respiratory' | 'renal' | 'metabolic' | 'medication' | 'general';
    priority: 'high' | 'medium' | 'low';
    insight: string;
    confidence: number;
    dataPoints: string[]; // References to supporting data
  }>;
}

// Data Loading Utilities for Common Longitudinal ICU data Format (CLIF) Integration
export interface CLIFDataConfig {
  parquetFilePath: string;
  patientId: string;
  timeRange?: {
    start: Date;
    end: Date;
  };
}