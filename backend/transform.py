"""Frontend-compatible data transformation to match PatientData.ts interface exactly."""

from typing import Dict, Any, List
from datetime import datetime, timedelta
import random
from functools import lru_cache
from collections import defaultdict
import threading

# Lab reference ranges - cached lookup
LAB_RANGES = {
    'hemoglobin': (12.0, 17.5),
    'platelet_count': (150, 450),
    'white_blood_cell_count': (4.5, 11.0),
    'creatinine': (0.6, 1.2),
    'bun': (7, 20),
    'sodium': (136, 145),
    'potassium': (3.5, 5.0),
    'glucose': (70, 100),
    'lactate': (0.5, 2.2),
    'ph_arterial': (7.35, 7.45),
    'pco2_arterial': (35, 45),
    'po2_arterial': (80, 100)
}

@lru_cache(maxsize=512)
def get_lab_status(lab_category: str, value: float) -> str:
    """Fast cached lab status determination."""
    if lab_category not in LAB_RANGES:
        return 'normal'
    
    min_val, max_val = LAB_RANGES[lab_category]
    
    if value < min_val * 0.7 or value > max_val * 1.3:
        return 'critical'
    elif value < min_val or value > max_val:
        return 'high' if value > max_val else 'low'
    else:
        return 'normal'

def to_patient_data_compatible(hosp: Dict, labs: List[Dict], meds: List[Dict], resp: List[Dict]) -> Dict[str, Any]:
    """Transform CLIF data to exact frontend PatientData interface structure."""
    
    # Extract admission/discharge timestamps
    admission_dttm = hosp.get('admission_dttm')
    discharge_dttm = hosp.get('discharge_dttm')
    
    # Convert to ISO format for frontend - handle both datetime objects and strings
    if admission_dttm:
        admission_timestamp = admission_dttm.isoformat() if isinstance(admission_dttm, datetime) else admission_dttm
    else:
        admission_timestamp = datetime.now().isoformat()
    
    if discharge_dttm:
        discharge_timestamp = discharge_dttm.isoformat() if isinstance(discharge_dttm, datetime) else discharge_dttm
    else:
        discharge_timestamp = None
    
    # Transform labs to object with named properties (frontend expects this structure)
    labs_object = transform_labs_to_object(labs)
    
    # Transform medications to continuousDrips/intermittent structure
    medications_object = transform_medications_to_object(meds)
    
    # Transform respiratory support to object structure
    respiratory_object = transform_respiratory_to_object(resp)
    
    # Generate mock vitals (cached)
    vitals = generate_frontend_compatible_vitals()
    
    return {
        'patientId': hosp['patient_id'],
        'admissionId': hosp['hospitalization_id'],
        'age': hosp['age_at_admission'],
        'sex': 'Unknown',  # Not available in CLIF hospitalization table
        'admissionTimestamp': admission_timestamp,
        'dischargeTimestamp': discharge_timestamp,
        
        # Vitals - object with named arrays
        'vitals': vitals,
        
        # Respiratory Support - object structure
        'respiratorySupport': respiratory_object,
        
        # Labs - object with named properties
        'labs': labs_object,
        
        # Medications - object with continuousDrips and intermittent
        'medications': medications_object,
        
        # Status - arrays as frontend expects
        'status': {
            'consciousness': [],
            'mobility': []
        },
        
        # AI Insights - empty array for now
        'aiInsights': []
    }

def transform_labs_to_object(labs: List[Dict]) -> Dict[str, List[Dict]]:
    """Transform lab array to object with named properties matching frontend interface."""
    labs_by_category = defaultdict(list)
    
    # Map CLIF lab categories to frontend property names
    category_mapping = {
        'hemoglobin': 'hemoglobin',
        'platelet_count': 'platelets', 
        'white_blood_cell_count': 'whiteBloodCells',
        'creatinine': 'creatinine',
        'bun': 'bun',
        'sodium': 'sodium',
        'potassium': 'potassium',
        'glucose': 'glucose',
        'lactate': 'lactate',
        'ph_arterial': 'ph',
        'pco2_arterial': 'pco2',
        'po2_arterial': 'po2'
    }
    
    for lab in labs:
        category = lab['lab_category']
        frontend_key = category_mapping.get(category, category)
        
        lab_point = {
            'timestamp': lab['lab_result_dttm'].isoformat() if isinstance(lab['lab_result_dttm'], datetime) else lab['lab_result_dttm'],
            'value': lab['lab_value_numeric'],
            'trend': lab.get('trend_direction', 'stable'),
            'percentage': 0  # Could calculate from trend if needed
        }
        
        labs_by_category[frontend_key].append(lab_point)
    
    # Sort each lab category by timestamp (most recent first)
    for category in labs_by_category:
        labs_by_category[category].sort(key=lambda x: x['timestamp'], reverse=True)
    
    return dict(labs_by_category)

def transform_medications_to_object(meds: List[Dict]) -> Dict[str, List[Dict]]:
    """Transform medications to continuousDrips and intermittent structure."""
    continuous_drips = []
    intermittent = []
    
    # Group medications by category and name
    med_groups = defaultdict(list)
    for med in meds:
        key = f"{med['med_category']}_{med['med_group']}"
        med_groups[key].append(med)
    
    # Map to continuous/intermittent based on med_group
    continuous_groups = ['vasoactives', 'sedation', 'analgesics']
    
    for group_key, med_list in med_groups.items():
        med_category = med_list[0]['med_category']
        med_group = med_list[0]['med_group']
        
        if med_group in continuous_groups:
            # Continuous drip
            dose_history = []
            start_time = None
            stop_time = None
            
            for med in sorted(med_list, key=lambda x: x['admin_dttm']):
                timestamp = med['admin_dttm'].isoformat() if isinstance(med['admin_dttm'], datetime) else med['admin_dttm']
                
                if start_time is None:
                    start_time = timestamp
                
                if 'stop' in med.get('mar_action_name', '').lower():
                    stop_time = timestamp
                
                dose_history.append({
                    'timestamp': timestamp,
                    'dose': med['med_dose'] or 0,
                    'unit': med['med_dose_unit'] or '',
                    'trend': 'stable',
                    'percentage': 0
                })
            
            continuous_drips.append({
                'name': med_category,
                'category': map_med_category(med_group),
                'doseHistory': dose_history,
                'indication': 'ICU support',
                'startTime': start_time,
                'stopTime': stop_time
            })
        else:
            # Intermittent medication
            administration = []
            for med in med_list:
                timestamp = med['admin_dttm'].isoformat() if isinstance(med['admin_dttm'], datetime) else med['admin_dttm']
                administration.append({
                    'timestamp': timestamp,
                    'dose': med['med_dose'],
                    'unit': med['med_dose_unit'] or ''
                })
            
            intermittent.append({
                'name': med_category,
                'administration': administration,
                'frequency': 'PRN',
                'indication': 'As ordered'
            })
    
    return {
        'continuousDrips': continuous_drips,
        'intermittent': intermittent
    }

def map_med_category(med_group: str) -> str:
    """Map CLIF med_group to frontend medication category."""
    mapping = {
        'vasoactives': 'vasopressor',
        'sedation': 'sedative',
        'analgesics': 'analgesic',
        'anticoagulation': 'anticoagulant'
    }
    return mapping.get(med_group, 'other')

def transform_respiratory_to_object(resp: List[Dict]) -> Dict[str, Any]:
    """Transform respiratory array to object structure with time series."""
    if not resp:
        return {
            'currentDevice': 'room_air',
            'currentMode': None,
            'fiO2': [],
            'peep': [],
            'tidalVolume': [],
            'peakPressure': [],
            'plateauPressure': [],
            'minuteVentilation': [],
            'flowRate': [],
            'oxygenFlow': []
        }
    
    # Get current device from most recent entry
    latest = resp[0]  # Assuming sorted by timestamp DESC
    current_device = map_device_category(latest.get('device_category', 'Unknown'))
    current_mode = latest.get('mode_category')
    
    # Create time series for each parameter
    fio2_series = []
    peep_series = []
    tidal_volume_series = []
    
    for r in resp:
        timestamp = r['recorded_dttm'].isoformat() if isinstance(r['recorded_dttm'], datetime) else r['recorded_dttm']
        
        if r.get('fio2_set') is not None:
            fio2_series.append({
                'timestamp': timestamp,
                'value': r['fio2_set'],
                'trend': 'stable',
                'percentage': 0
            })
        
        if r.get('peep_set') is not None:
            peep_series.append({
                'timestamp': timestamp,
                'value': r['peep_set'],
                'trend': 'stable',
                'percentage': 0
            })
        
        if r.get('tidal_volume_set') is not None:
            tidal_volume_series.append({
                'timestamp': timestamp,
                'value': r['tidal_volume_set'],
                'trend': 'stable',
                'percentage': 0
            })
    
    return {
        'currentDevice': current_device,
        'currentMode': current_mode,
        'fiO2': fio2_series,
        'peep': peep_series,
        'tidalVolume': tidal_volume_series,
        'peakPressure': [],  # Not available in current CLIF data
        'plateauPressure': [],
        'minuteVentilation': [],
        'flowRate': [],
        'oxygenFlow': []
    }

def map_device_category(device: str) -> str:
    """Map CLIF device category to frontend device type."""
    device_lower = device.lower() if device else ''
    
    if 'ventilator' in device_lower or 'invasive' in device_lower:
        return 'invasive_ventilator'
    elif 'high_flow' in device_lower or 'hfnc' in device_lower:
        return 'high_flow_nasal_cannula'
    elif 'nasal' in device_lower:
        return 'nasal_cannula'
    elif 'non_invasive' in device_lower or 'niv' in device_lower:
        return 'non_invasive_ventilation'
    else:
        return 'room_air'

# Cache vitals for 1 minute to avoid regenerating constantly
_vitals_lock = threading.RLock()
_vitals_cache = {}
_vitals_cache_time = None

def generate_frontend_compatible_vitals() -> Dict[str, List[Dict]]:
    """Generate mock vitals in exact frontend format."""
    global _vitals_cache, _vitals_cache_time
    
    with _vitals_lock:
        now = datetime.now()
        if _vitals_cache_time and (now - _vitals_cache_time).seconds < 60:
            return _vitals_cache
        
        def make_vital_series(base_value: float, variance: float, count: int = 24):
            series = []
            for i in range(count):
                timestamp = now - timedelta(hours=count-i)
                value = base_value + (random.random() - 0.5) * variance
                series.append({
                    'timestamp': timestamp.isoformat(),
                    'value': round(value, 1),
                    'trend': random.choice(['up', 'down', 'stable']),
                    'percentage': round((random.random() - 0.5) * 10, 1)
                })
            return series
        
        _vitals_cache = {
            'heartRate': make_vital_series(75, 20),
            'bloodPressureSystolic': make_vital_series(120, 15),
            'bloodPressureDiastolic': make_vital_series(80, 10),
            'meanArterialPressure': make_vital_series(93, 10),
            'respiratoryRate': make_vital_series(16, 4),
            'oxygenSaturation': make_vital_series(96, 3),
            'temperature': make_vital_series(98.6, 2)
        }
        _vitals_cache_time = now
        
        return _vitals_cache