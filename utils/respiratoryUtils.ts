import { PatientData } from '../types/PatientData';

export interface RespiratoryDisplayConfig {
  title: string;
  deviceDescription: string;
  familyDescription: string;
  deviceLevel: string;
  parameters: Array<{
    title: string;
    subtitle: string;
    value: number;
    unit: string;
    clinicalNote: string;
    familyNote: string;
    color: string;
  }>;
  statusCards: Array<{
    title: string;
    description: string;
    color: string;
  }>;
  explanationSections: Array<{
    icon: string;
    title: string;
    description: string;
  }>;
  nextSteps?: {
    title: string;
    items: Array<{
      title: string;
      description: string;
      color: string;
    }>;
  };
}

export function getRespiratoryDisplayConfig(patient: PatientData): RespiratoryDisplayConfig {
  const { respiratorySupport } = patient;
  
  switch (respiratorySupport.device) {
    case 'invasive_ventilator':
      return {
        title: 'Invasive Mechanical Ventilation',
        deviceDescription: `Invasive Mechanical Ventilation (${respiratorySupport.mode || 'Volume Control'})`,
        familyDescription: 'Breathing Machine',
        deviceLevel: 'Device Level 6/6',
        parameters: [
          {
            title: 'FiO2',
            subtitle: 'Inspired oxygen fraction',
            value: respiratorySupport.parameters.fiO2 || 50,
            unit: '%',
            clinicalNote: 'Weaning oxygen concentration successfully',
            familyNote: 'Getting less extra oxygen - lungs improving! 🫁',
            color: 'var(--medical-info)'
          },
          {
            title: 'PEEP',
            subtitle: 'Positive end-expiratory pressure',
            value: respiratorySupport.parameters.peep || 8,
            unit: 'cmH2O',
            clinicalNote: 'Good lung compliance with current PEEP',
            familyNote: 'Gentle pressure helping lungs stay open 💨',
            color: 'var(--medical-info)'
          },
          {
            title: 'Tidal Volume (Set)',
            subtitle: 'Target volume delivery',
            value: respiratorySupport.parameters.tidalVolumeSet || 500,
            unit: 'mL',
            clinicalNote: 'Lung protective ventilation strategy',
            familyNote: 'Perfect amount of air with each breath 💨',
            color: 'var(--chart-1)'
          },
          {
            title: 'Respiratory Rate',
            subtitle: 'Breaths per minute',
            value: respiratorySupport.parameters.respiratoryRate || 18,
            unit: '/min',
            clinicalNote: 'Appropriate rate for current condition',
            familyNote: 'Breathing at a comfortable pace 😮‍💨',
            color: 'var(--medical-neutral)'
          }
        ],
        statusCards: [
          { title: 'Full Support', description: 'Machine breathing for patient', color: 'blue' },
          { title: 'Weaning Ready', description: 'Meeting criteria for reduction', color: 'green' }
        ],
        explanationSections: [
          {
            icon: '🏥',
            title: 'What it is',
            description: 'A breathing machine (ventilator) that breathes for the patient while their body heals. This is completely normal after major surgery.'
          },
          {
            icon: '📈',
            title: 'Great progress',
            description: 'The machine is doing less work because the lungs are getting stronger! We\'ve reduced oxygen and pressure settings.'
          },
          {
            icon: '🎯',
            title: 'What\'s next',
            description: 'Soon we\'ll try "breathing trials" where the patient practices breathing more on their own.'
          }
        ],
        nextSteps: {
          title: 'Ventilator Liberation Assessment',
          items: [
            { title: '✓ Oxygenation', description: 'FiO2 ≤ 50%, PEEP ≤ 8', color: 'green' },
            { title: '✓ Hemodynamics', description: 'Stable, minimal pressors', color: 'green' },
            { title: 'Consider PSV', description: 'Pressure Support 10/5', color: 'blue' },
            { title: 'Next: SBT', description: 'Spontaneous Breathing Trial', color: 'purple' }
          ]
        }
      };

    case 'high_flow_nasal_cannula':
      return {
        title: 'High-Flow Nasal Cannula',
        deviceDescription: 'High-Flow Nasal Cannula Oxygen Therapy',
        familyDescription: 'High-Flow Oxygen Support',
        deviceLevel: 'Device Level 4/6',
        parameters: [
          {
            title: 'Flow Rate',
            subtitle: 'Oxygen flow rate',
            value: respiratorySupport.parameters.flowRate || 50,
            unit: 'L/min',
            clinicalNote: 'High flow providing good support',
            familyNote: 'Getting lots of oxygen help! 💨',
            color: 'var(--chart-1)'
          },
          {
            title: 'FiO2',
            subtitle: 'Oxygen concentration',
            value: respiratorySupport.parameters.fiO2 || 60,
            unit: '%',
            clinicalNote: 'Weaning oxygen concentration',
            familyNote: 'Extra oxygen helping lungs! 🫁',
            color: 'var(--medical-info)'
          },
          {
            title: 'Temperature',
            subtitle: 'Heated and humidified',
            value: respiratorySupport.parameters.temperature || 37,
            unit: '°C',
            clinicalNote: 'Optimal temperature and humidity',
            familyNote: 'Warm, comfortable air! 🌬️',
            color: 'var(--medical-warning)'
          },
          {
            title: 'Respiratory Rate',
            subtitle: 'Breathing rate',
            value: respiratorySupport.parameters.respiratoryRate || 22,
            unit: '/min',
            clinicalNote: 'Patient breathing independently',
            familyNote: 'Breathing on their own! 😮‍💨',
            color: 'var(--medical-neutral)'
          }
        ],
        statusCards: [
          { title: 'Self-Breathing', description: 'Patient breathing independently', color: 'green' },
          { title: 'High Support', description: 'Maximum non-invasive support', color: 'blue' }
        ],
        explanationSections: [
          {
            icon: '💨',
            title: 'What it is',
            description: 'A special oxygen system that delivers warm, humidified oxygen at high flow rates through soft nasal prongs.'
          },
          {
            icon: '🔄',
            title: 'How it helps',
            description: 'Provides extra oxygen while the patient breathes on their own. Much more comfortable than a breathing machine.'
          },
          {
            icon: '📉',
            title: 'Next step',
            description: 'As lungs improve, we\'ll gradually reduce the flow rate and oxygen percentage.'
          }
        ]
      };

    case 'nasal_cannula':
      return {
        title: 'Low-Flow Nasal Cannula',
        deviceDescription: 'Low-Flow Nasal Cannula Oxygen',
        familyDescription: 'Simple Oxygen Support',
        deviceLevel: 'Device Level 2/6',
        parameters: [
          {
            title: 'Oxygen Flow',
            subtitle: 'Oxygen flow rate',
            value: respiratorySupport.parameters.oxygenFlow || 2,
            unit: 'L/min',
            clinicalNote: 'Minimal oxygen supplementation',
            familyNote: 'Just a little extra oxygen! 🌱',
            color: 'var(--chart-1)'
          },
          {
            title: 'Oxygen Saturation',
            subtitle: 'Blood oxygen level',
            value: respiratorySupport.parameters.oxygenSaturation || 97,
            unit: '%',
            clinicalNote: 'Excellent oxygen saturation',
            familyNote: 'Perfect oxygen levels! ✅',
            color: 'var(--medical-success)'
          },
          {
            title: 'Respiratory Rate',
            subtitle: 'Breathing rate',
            value: respiratorySupport.parameters.respiratoryRate || 16,
            unit: '/min',
            clinicalNote: 'Normal respiratory rate',
            familyNote: 'Breathing perfectly normal! 😊',
            color: 'var(--medical-neutral)'
          }
        ],
        statusCards: [
          { title: 'Independent', description: 'Breathing completely on own', color: 'green' },
          { title: 'Minimal Support', description: 'Just a little extra oxygen', color: 'blue' }
        ],
        explanationSections: [
          {
            icon: '🌱',
            title: 'Simple support',
            description: 'Just a small amount of extra oxygen through soft tubes in the nose. Very comfortable and minimal.'
          },
          {
            icon: '🎯',
            title: 'Almost ready',
            description: 'This is the last step before breathing room air completely on their own.'
          },
          {
            icon: '🏠',
            title: 'Going home soon',
            description: 'Most patients on this level of support are preparing for discharge.'
          }
        ]
      };

    case 'room_air':
      return {
        title: 'Room Air',
        deviceDescription: 'Breathing Room Air Independently',
        familyDescription: 'Breathing on Their Own',
        deviceLevel: 'Device Level 1/6',
        parameters: [
          {
            title: 'Oxygen Saturation',
            subtitle: 'Natural oxygen level',
            value: respiratorySupport.parameters.oxygenSaturation || 98,
            unit: '%',
            clinicalNote: 'Excellent saturation on room air',
            familyNote: 'Perfect breathing on their own! 🌟',
            color: 'var(--medical-success)'
          },
          {
            title: 'Respiratory Rate',
            subtitle: 'Natural breathing rate',
            value: respiratorySupport.parameters.respiratoryRate || 14,
            unit: '/min',
            clinicalNote: 'Normal respiratory pattern',
            familyNote: 'Breathing naturally and comfortably! 😊',
            color: 'var(--medical-success)'
          }
        ],
        statusCards: [
          { title: 'Independent', description: 'No oxygen support needed', color: 'green' },
          { title: 'Ready for Discharge', description: 'Breathing completely normal', color: 'green' }
        ],
        explanationSections: [
          {
            icon: '🌟',
            title: 'Fantastic progress!',
            description: 'Breathing completely on their own without any oxygen support. This is the goal we work toward!'
          },
          {
            icon: '🏠',
            title: 'Ready for home',
            description: 'No breathing support needed means they\'re ready to continue recovery at home.'
          }
        ]
      };

    default:
      return {
        title: 'Respiratory Support',
        deviceDescription: 'Monitoring respiratory status',
        familyDescription: 'Breathing Support',
        deviceLevel: 'Under evaluation',
        parameters: [],
        statusCards: [],
        explanationSections: [],
      };
  }
}