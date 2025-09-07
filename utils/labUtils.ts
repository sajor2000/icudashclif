import { PatientData } from '../types/PatientData';

export interface LabTileConfig {
  title: string;
  subtitle: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  percentage: number;
  normalRange?: { min: number; max: number };
  status: 'normal' | 'caution' | 'critical';
  color: string;
  clinicalNote: string;
  familyNote: string;
  timestamp: Date;
}

/**
 * Generate lab tiles from CLIF patient data
 * Gets the most recent values from time-series lab data
 */
export function generateLabTiles(patient: PatientData): {
  cbc: LabTileConfig[];
  bmp: LabTileConfig[];
  lfts: LabTileConfig[];
  critical: LabTileConfig[];
  bloodGas: LabTileConfig[];
} {
  const result = {
    cbc: [] as LabTileConfig[],
    bmp: [] as LabTileConfig[],
    lfts: [] as LabTileConfig[],
    critical: [] as LabTileConfig[],
    bloodGas: [] as LabTileConfig[]
  };

  // Helper function to get latest value from time series
  const getLatestValue = (timeSeries?: Array<{ timestamp: Date; value: number; trend?: 'up' | 'down' | 'stable'; percentage?: number }>) => {
    if (!timeSeries || timeSeries.length === 0) return null;
    const sorted = [...timeSeries].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    return sorted[0];
  };

  // CBC Panel
  const hemoglobin = getLatestValue(patient.labs.hemoglobin);
  if (hemoglobin) {
    result.cbc.push({
      title: 'Hemoglobin',
      subtitle: 'Red blood cell oxygen carrier',
      value: hemoglobin.value,
      unit: 'g/dL',
      trend: hemoglobin.trend || 'stable',
      percentage: hemoglobin.percentage || 0,
      normalRange: { min: 12, max: 17 },
      status: hemoglobin.value < 10 ? 'caution' : hemoglobin.value < 8 ? 'critical' : 'normal',
      color: 'var(--medical-error)',
      clinicalNote: (hemoglobin.trend === 'up') ? 'Improving post-surgery' : 'Monitor for transfusion needs',
      familyNote: (hemoglobin.trend === 'up') ? 'Blood levels improving! 🩸' : 'Blood strength getting better 💪',
      timestamp: hemoglobin.timestamp
    });
  }

  if (patient.labs.cbc?.hematocrit) {
    const hct = patient.labs.cbc.hematocrit;
    result.cbc.push({
      title: 'Hematocrit',
      subtitle: 'Percentage of red blood cells',
      value: hct.value,
      unit: '%',
      trend: hct.trend,
      percentage: hct.percentage,
      normalRange: { min: 36, max: 51 },
      status: hct.value < 30 ? 'caution' : hct.value < 24 ? 'critical' : 'normal',
      color: 'var(--medical-error)',
      clinicalNote: 'Consistent with hemoglobin levels',
      familyNote: 'Blood thickness getting better! 💪'
    });
  }

  if (patient.labs.cbc?.whiteBloodCells) {
    const wbc = patient.labs.cbc.whiteBloodCells;
    result.cbc.push({
      title: 'White Blood Cells',
      subtitle: 'Infection fighting cells',
      value: wbc.value,
      unit: 'K/μL',
      trend: wbc.trend,
      percentage: wbc.percentage,
      normalRange: { min: 4.5, max: 11.0 },
      status: wbc.value > 15 ? 'caution' : wbc.value > 20 ? 'critical' : 'normal',
      color: wbc.value > 12 ? 'var(--medical-warning)' : 'var(--medical-success)',
      clinicalNote: wbc.trend === 'down' ? 'Post-operative elevation resolving' : 'Monitor for infection',
      familyNote: wbc.trend === 'down' ? 'Infection fighters working well! 🛡️' : 'Body fighting strong! 💪'
    });
  }

  if (patient.labs.cbc?.platelets) {
    const plt = patient.labs.cbc.platelets;
    result.cbc.push({
      title: 'Platelets',
      subtitle: 'Blood clotting cells',
      value: plt.value,
      unit: 'K/μL',
      trend: plt.trend,
      percentage: plt.percentage,
      normalRange: { min: 150, max: 450 },
      status: plt.value < 100 ? 'critical' : plt.value < 150 ? 'caution' : 'normal',
      color: plt.value < 150 ? 'var(--medical-error)' : 'var(--medical-success)',
      clinicalNote: plt.value >= 150 ? 'Normal platelet count' : 'Monitor for bleeding risk',
      familyNote: plt.value >= 150 ? 'Perfect blood clotting! ✅' : 'Clotting helpers improving 🩹'
    });
  }

  // BMP Panel
  if (patient.labs.bmp?.creatinine) {
    const cr = patient.labs.bmp.creatinine;
    result.bmp.push({
      title: 'Creatinine',
      subtitle: 'Kidney function marker',
      value: cr.value,
      unit: 'mg/dL',
      trend: cr.trend,
      percentage: cr.percentage,
      normalRange: { min: 0.6, max: 1.2 },
      status: cr.value > 1.5 ? 'caution' : cr.value > 2.0 ? 'critical' : 'normal',
      color: cr.value > 1.3 ? 'var(--medical-warning)' : 'var(--medical-success)',
      clinicalNote: cr.trend === 'down' ? 'Improving kidney function' : 'Monitor renal status',
      familyNote: cr.trend === 'down' ? 'Kidneys getting stronger! 💪' : 'Kidney health improving! 🫘'
    });
  }

  if (patient.labs.bmp?.potassium) {
    const k = patient.labs.bmp.potassium;
    result.bmp.push({
      title: 'Potassium',
      subtitle: 'Electrolyte balance',
      value: k.value,
      unit: 'mmol/L',
      trend: k.trend,
      percentage: k.percentage,
      normalRange: { min: 3.5, max: 5.0 },
      status: k.value < 3.0 || k.value > 5.5 ? 'critical' : k.value < 3.5 || k.value > 5.0 ? 'caution' : 'normal',
      color: k.value >= 3.5 && k.value <= 5.0 ? 'var(--medical-success)' : 'var(--medical-warning)',
      clinicalNote: 'Well-controlled electrolyte levels',
      familyNote: 'Perfect body salt balance! ⚖️'
    });
  }

  if (patient.labs.bmp?.sodium) {
    const na = patient.labs.bmp.sodium;
    result.bmp.push({
      title: 'Sodium',
      subtitle: 'Primary electrolyte',
      value: na.value,
      unit: 'mmol/L',
      trend: na.trend,
      percentage: na.percentage,
      normalRange: { min: 136, max: 145 },
      status: na.value < 130 || na.value > 150 ? 'critical' : na.value < 135 || na.value > 145 ? 'caution' : 'normal',
      color: 'var(--medical-info)',
      clinicalNote: 'Normal sodium balance',
      familyNote: 'Body salts perfectly balanced! 🧂'
    });
  }

  if (patient.labs.bmp?.glucose) {
    const gluc = patient.labs.bmp.glucose;
    result.bmp.push({
      title: 'Glucose',
      subtitle: 'Blood sugar level',
      value: gluc.value,
      unit: 'mg/dL',
      trend: gluc.trend,
      percentage: gluc.percentage,
      normalRange: { min: 70, max: 140 },
      status: gluc.value > 180 ? 'caution' : gluc.value > 250 ? 'critical' : 'normal',
      color: gluc.value > 160 ? 'var(--medical-warning)' : 'var(--medical-success)',
      clinicalNote: gluc.trend === 'down' ? 'Stress hyperglycemia improving' : 'Monitor glucose control',
      familyNote: gluc.trend === 'down' ? 'Blood sugar getting better! 🍯' : 'Energy levels improving! ⚡'
    });
  }

  // LFTs Panel
  if (patient.labs.lfts?.alt) {
    const alt = patient.labs.lfts.alt;
    result.lfts.push({
      title: 'ALT',
      subtitle: 'Liver enzyme',
      value: alt.value,
      unit: 'U/L',
      trend: alt.trend,
      percentage: alt.percentage,
      normalRange: { min: 7, max: 35 },
      status: alt.value > 100 ? 'caution' : alt.value > 200 ? 'critical' : 'normal',
      color: alt.value > 35 ? 'var(--medical-warning)' : 'var(--medical-success)',
      clinicalNote: alt.trend === 'down' ? 'Liver function improving' : 'Monitor hepatic status',
      familyNote: alt.trend === 'down' ? 'Liver working better! 🫀' : 'Liver health good! ✨'
    });
  }

  if (patient.labs.lfts?.ast) {
    const ast = patient.labs.lfts.ast;
    result.lfts.push({
      title: 'AST',
      subtitle: 'Liver enzyme',
      value: ast.value,
      unit: 'U/L',
      trend: ast.trend,
      percentage: ast.percentage,
      normalRange: { min: 8, max: 40 },
      status: ast.value > 100 ? 'caution' : ast.value > 200 ? 'critical' : 'normal',
      color: ast.value > 40 ? 'var(--medical-warning)' : 'var(--medical-success)',
      clinicalNote: ast.trend === 'down' ? 'Normalizing liver function' : 'Monitor hepatic status',
      familyNote: ast.trend === 'down' ? 'Liver getting stronger! 💪' : 'Liver working well! 🌟'
    });
  }

  if (patient.labs.lfts?.bilirubin) {
    const bili = patient.labs.lfts.bilirubin;
    result.lfts.push({
      title: 'Bilirubin',
      subtitle: 'Liver processing marker',
      value: bili.value,
      unit: 'mg/dL',
      trend: bili.trend,
      percentage: bili.percentage,
      normalRange: { min: 0.2, max: 1.2 },
      status: bili.value > 3.0 ? 'critical' : bili.value > 1.5 ? 'caution' : 'normal',
      color: bili.value > 1.5 ? 'var(--medical-warning)' : 'var(--medical-success)',
      clinicalNote: bili.trend === 'down' ? 'Liver processing improving' : 'Monitor hepatic function',
      familyNote: bili.trend === 'down' ? 'Liver processing better! 🔄' : 'Liver health improving! ✅'
    });
  }

  // Critical Markers
  if (patient.labs.criticalMarkers?.lactate) {
    const lact = patient.labs.criticalMarkers.lactate;
    result.critical.push({
      title: 'Lactate',
      subtitle: 'Tissue perfusion marker',
      value: lact.value,
      unit: 'mmol/L',
      trend: lact.trend,
      percentage: lact.percentage,
      normalRange: { min: 0.5, max: 2.0 },
      status: lact.value > 4.0 ? 'critical' : lact.value > 2.0 ? 'caution' : 'normal',
      color: 'var(--medical-error)',
      clinicalNote: lact.trend === 'down' ? 'Improving tissue perfusion' : 'Monitor closely',
      familyNote: lact.trend === 'down' ? 'Body working much better! ⚡' : 'Energy levels improving! 🔋'
    });
  }

  if (patient.labs.criticalMarkers?.troponin) {
    const trop = patient.labs.criticalMarkers.troponin;
    result.critical.push({
      title: 'Troponin',
      subtitle: 'Heart muscle health',
      value: trop.value,
      unit: 'ng/mL',
      trend: trop.trend,
      percentage: trop.percentage,
      normalRange: { min: 0, max: 0.04 },
      status: trop.value > 0.5 ? 'critical' : trop.value > 0.04 ? 'caution' : 'normal',
      color: 'var(--medical-error)',
      clinicalNote: trop.trend === 'down' ? 'Heart muscle recovery excellent' : 'Monitor cardiac status',
      familyNote: trop.trend === 'down' ? 'Heart healing amazingly! ❤️‍🩹' : 'Heart getting stronger! 💓'
    });
  }

  return result;
}

export function generateTrendData(baseValue: number, variance: number, points: number = 12) {
  const data = [];
  const now = new Date();
  for (let i = points - 1; i >= 0; i--) {
    const time = new Date(now.getTime() - (i * 30 * 60000)); // 30 min intervals
    data.push({
      time: time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
      value: baseValue + (Math.sin(i * 0.3) * variance) + (Math.random() - 0.5) * variance * 0.5
    });
  }
  return data;
}