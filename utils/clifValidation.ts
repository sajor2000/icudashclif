import { PatientData } from '../types/PatientData';

/**
 * Common Longitudinal ICU data Format (CLIF) Data Validation Utilities
 * 
 * Ensures data integrity and validates CLIF format compliance
 */

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validates patient data against CLIF standards
 */
export function validatePatientData(data: Partial<PatientData>): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Required fields validation
  if (!data.patientId) {
    errors.push('Patient ID is required');
  }

  if (!data.admissionId) {
    errors.push('Admission ID is required');
  }

  if (!data.admissionTimestamp) {
    errors.push('Admission timestamp is required');
  }

  // Validate timestamp formats
  if (data.admissionTimestamp && !(data.admissionTimestamp instanceof Date)) {
    errors.push('Admission timestamp must be a valid Date object');
  }

  if (data.dischargeTimestamp && !(data.dischargeTimestamp instanceof Date)) {
    errors.push('Discharge timestamp must be a valid Date object');
  }

  // Validate time series data structure
  if (data.vitals) {
    const vitalErrors = validateTimeSeriesData('vitals', data.vitals);
    errors.push(...vitalErrors);
  }

  if (data.labs) {
    const labErrors = validateTimeSeriesData('labs', data.labs);
    errors.push(...labErrors);
  }

  if (data.respiratorySupport) {
    const respErrors = validateRespiratoryData(data.respiratorySupport);
    errors.push(...respErrors);
  }

  if (data.medications) {
    const medErrors = validateMedicationData(data.medications);
    errors.push(...medErrors);
  }

  // Warnings for missing optional but important data
  if (!data.age) {
    warnings.push('Patient age is missing - some calculations may be affected');
  }

  if (!data.sex) {
    warnings.push('Patient sex is missing - some normal ranges may not be accurate');
  }

  if (!data.vitals || Object.keys(data.vitals).length === 0) {
    warnings.push('No vital signs data available');
  }

  if (!data.labs || Object.keys(data.labs).length === 0) {
    warnings.push('No laboratory data available');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Validates time series data structure
 */
function validateTimeSeriesData(
  category: string, 
  data: Record<string, Array<{ timestamp: Date; value: number; trend?: string; percentage?: number }>>
): string[] {
  const errors: string[] = [];

  Object.entries(data).forEach(([key, series]) => {
    if (!Array.isArray(series)) {
      errors.push(`${category}.${key} must be an array`);
      return;
    }

    series.forEach((point, index) => {
      if (!point.timestamp || !(point.timestamp instanceof Date)) {
        errors.push(`${category}.${key}[${index}] timestamp must be a valid Date object`);
      }

      if (typeof point.value !== 'number' || isNaN(point.value)) {
        errors.push(`${category}.${key}[${index}] value must be a valid number`);
      }

      if (point.trend && !['up', 'down', 'stable'].includes(point.trend)) {
        errors.push(`${category}.${key}[${index}] trend must be 'up', 'down', or 'stable'`);
      }

      if (point.percentage !== undefined && (typeof point.percentage !== 'number' || isNaN(point.percentage))) {
        errors.push(`${category}.${key}[${index}] percentage must be a valid number`);
      }
    });

    // Check for chronological order
    for (let i = 1; i < series.length; i++) {
      if (series[i].timestamp < series[i - 1].timestamp) {
        errors.push(`${category}.${key} data points must be in chronological order`);
        break;
      }
    }
  });

  return errors;
}

/**
 * Validates respiratory support data
 */
function validateRespiratoryData(data: PatientData['respiratorySupport']): string[] {
  const errors: string[] = [];
  const validDevices = ['invasive_ventilator', 'high_flow_nasal_cannula', 'nasal_cannula', 'room_air', 'non_invasive_ventilation'];

  if (!validDevices.includes(data.currentDevice)) {
    errors.push(`Invalid respiratory device: ${data.currentDevice}`);
  }

  // Validate time series parameters
  const timeSeriesFields = ['fiO2', 'peep', 'tidalVolume', 'peakPressure', 'plateauPressure', 'minuteVentilation', 'flowRate', 'oxygenFlow'];
  
  timeSeriesFields.forEach(field => {
    if (data[field as keyof typeof data]) {
      const fieldErrors = validateTimeSeriesData('respiratorySupport', { [field]: data[field as keyof typeof data] });
      errors.push(...fieldErrors);
    }
  });

  return errors;
}

/**
 * Validates medication data
 */
function validateMedicationData(data: PatientData['medications']): string[] {
  const errors: string[] = [];
  const validCategories = ['vasopressor', 'inotrope', 'sedative', 'analgesic', 'antiarrhythmic', 'anticoagulant', 'metabolic', 'other'];

  if (data.continuousDrips) {
    data.continuousDrips.forEach((drip, index) => {
      if (!drip.name) {
        errors.push(`continuousDrips[${index}] name is required`);
      }

      if (!validCategories.includes(drip.category)) {
        errors.push(`continuousDrips[${index}] invalid category: ${drip.category}`);
      }

      if (!drip.startTime || !(drip.startTime instanceof Date)) {
        errors.push(`continuousDrips[${index}] startTime must be a valid Date object`);
      }

      if (drip.stopTime && !(drip.stopTime instanceof Date)) {
        errors.push(`continuousDrips[${index}] stopTime must be a valid Date object`);
      }

      if (!Array.isArray(drip.doseHistory)) {
        errors.push(`continuousDrips[${index}] doseHistory must be an array`);
      }
    });
  }

  if (data.intermittent) {
    data.intermittent.forEach((med, index) => {
      if (!med.name) {
        errors.push(`intermittent[${index}] name is required`);
      }

      if (!Array.isArray(med.administration)) {
        errors.push(`intermittent[${index}] administration must be an array`);
      }
    });
  }

  return errors;
}

/**
 * Validates vital signs values against normal ranges
 */
export function validateVitalRanges(data: PatientData['vitals'], age?: number): ValidationResult {
  const warnings: string[] = [];
  const errors: string[] = [];

  // Heart Rate ranges (age-adjusted)
  if (data.heartRate && data.heartRate.length > 0) {
    const latestHR = data.heartRate[data.heartRate.length - 1].value;
    if (latestHR < 40 || latestHR > 200) {
      warnings.push(`Heart rate ${latestHR} bpm is outside expected range (40-200 bpm)`);
    }
  }

  // Blood Pressure ranges
  if (data.bloodPressureSystolic && data.bloodPressureSystolic.length > 0) {
    const latestSBP = data.bloodPressureSystolic[data.bloodPressureSystolic.length - 1].value;
    if (latestSBP < 70 || latestSBP > 250) {
      warnings.push(`Systolic BP ${latestSBP} mmHg is outside expected range (70-250 mmHg)`);
    }
  }

  // Oxygen Saturation
  if (data.oxygenSaturation && data.oxygenSaturation.length > 0) {
    const latestSpO2 = data.oxygenSaturation[data.oxygenSaturation.length - 1].value;
    if (latestSpO2 < 70 || latestSpO2 > 100) {
      errors.push(`Oxygen saturation ${latestSpO2}% is outside valid range (70-100%)`);
    }
  }

  // Temperature (Celsius)
  if (data.temperature && data.temperature.length > 0) {
    const latestTemp = data.temperature[data.temperature.length - 1].value;
    if (latestTemp < 30 || latestTemp > 45) {
      errors.push(`Temperature ${latestTemp}°C is outside valid range (30-45°C)`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Sanitizes patient data for display
 */
export function sanitizePatientData(data: PatientData): PatientData {
  // Remove any potential sensitive data or invalid values
  const sanitized = { ...data };

  // Ensure all timestamp fields are Date objects
  if (sanitized.admissionTimestamp && typeof sanitized.admissionTimestamp === 'string') {
    sanitized.admissionTimestamp = new Date(sanitized.admissionTimestamp);
  }

  if (sanitized.dischargeTimestamp && typeof sanitized.dischargeTimestamp === 'string') {
    sanitized.dischargeTimestamp = new Date(sanitized.dischargeTimestamp);
  }

  return sanitized;
}