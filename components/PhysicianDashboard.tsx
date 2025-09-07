import { useState, useEffect } from 'react';
import { PatientInfo } from './PatientInfo';
import { TrendTile } from './TrendTile';
import { VitalSigns } from './VitalSigns';
import { ThemeToggle } from './ThemeToggle';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { usePatient } from '../contexts/PatientContext';
import { generateLabTiles, generateTrendData } from '../utils/labUtils';
import { getRespiratoryDisplayConfig } from '../utils/respiratoryUtils';
import { ArrowLeft, Activity, Heart, Beaker, Wind, Syringe, Droplets, Thermometer, Zap, Brain, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';

export function PhysicianDashboard() {
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
  const { currentPatient, isLoading, error } = usePatient();

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Handle loading and error states
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading patient data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background p-4 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="p-4 bg-destructive/10 border border-destructive rounded-lg mb-4">
            <h2 className="text-lg font-semibold text-destructive mb-2">Data Loading Error</h2>
            <p className="text-sm text-destructive">{error}</p>
          </div>
          <p className="text-sm text-muted-foreground">
            Please check your CLIF data configuration and ensure Parquet files are accessible.
          </p>
        </div>
      </div>
    );
  }

  if (!currentPatient) {
    return (
      <div className="min-h-screen bg-background p-4 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">No Patient Data</h2>
          <p className="text-muted-foreground">Please load patient data to begin.</p>
        </div>
      </div>
    );
  }

  // Generate lab tiles from patient data
  const labTiles = generateLabTiles(currentPatient);
  const respiratoryConfig = getRespiratoryDisplayConfig(currentPatient);

  return (
    <div className="min-h-screen bg-background p-4">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.location.reload()}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Menu
            </Button>
            <div className="flex items-center gap-3">
              <Activity className="h-7 w-7 text-primary" />
              <h1 className="text-3xl font-bold text-foreground">CLIF Clinical Dashboard</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Patient ID</div>
              <div className="text-lg font-mono text-primary">{currentPatient.patientId}</div>
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Data Updated</div>
              <div className="text-lg font-mono text-primary">{currentTime}</div>
            </div>
          </div>
        </div>
        
        <PatientInfo 
          userType="physician"
          name={currentPatient.name}
          age={currentPatient.age}
          diagnosis={currentPatient.diagnosis}
          admission={currentPatient.admission}
        />
      </div>

      {/* Main Trend Grid */}
      <div className="space-y-8">
        {/* Enhanced Vital Signs with Trend Charts */}
        <VitalSigns userType="physician" />

        {/* Laboratory Results - Dynamic Based on Available Labs */}
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Beaker className="h-5 w-5 text-primary" />
            Laboratory Results with Trends
          </h2>
          
          {/* CBC Panel */}
          {labTiles.cbc.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-medium mb-3 text-foreground">Complete Blood Count (CBC)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {labTiles.cbc.map((lab) => (
                  <TrendTile
                    key={lab.title}
                    title={lab.title}
                    subtitle={lab.subtitle}
                    currentValue={lab.value}
                    unit={lab.unit}
                    trend={lab.trend}
                    trendPercentage={lab.percentage}
                    normalRange={lab.normalRange}
                    status={lab.status}
                    data={generateTrendData(lab.value, lab.value * 0.1)}
                    color={lab.color}
                    size="medium"
                    clinicalNote={lab.clinicalNote}
                  />
                ))}
              </div>
            </div>
          )}

          {/* BMP Panel */}
          {labTiles.bmp.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-medium mb-3 text-foreground">Basic Metabolic Panel (BMP)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {labTiles.bmp.map((lab) => (
                  <TrendTile
                    key={lab.title}
                    title={lab.title}
                    subtitle={lab.subtitle}
                    currentValue={lab.value}
                    unit={lab.unit}
                    trend={lab.trend}
                    trendPercentage={lab.percentage}
                    normalRange={lab.normalRange}
                    status={lab.status}
                    data={generateTrendData(lab.value, lab.value * 0.1)}
                    color={lab.color}
                    size="medium"
                    clinicalNote={lab.clinicalNote}
                  />
                ))}
              </div>
            </div>
          )}

          {/* LFTs Panel */}
          {labTiles.lfts.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-medium mb-3 text-foreground">Liver Function Tests (LFTs)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {labTiles.lfts.map((lab) => (
                  <TrendTile
                    key={lab.title}
                    title={lab.title}
                    subtitle={lab.subtitle}
                    currentValue={lab.value}
                    unit={lab.unit}
                    trend={lab.trend}
                    trendPercentage={lab.percentage}
                    normalRange={lab.normalRange}
                    status={lab.status}
                    data={generateTrendData(lab.value, lab.value * 0.1)}
                    color={lab.color}
                    size="medium"
                    clinicalNote={lab.clinicalNote}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Critical Markers */}
          {labTiles.critical.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-medium mb-3 text-foreground">Critical Markers</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {labTiles.critical.map((lab) => (
                  <TrendTile
                    key={lab.title}
                    title={lab.title}
                    subtitle={lab.subtitle}
                    currentValue={lab.value}
                    unit={lab.unit}
                    trend={lab.trend}
                    trendPercentage={lab.percentage}
                    normalRange={lab.normalRange}
                    status={lab.status}
                    data={generateTrendData(lab.value, lab.value * 0.1)}
                    color={lab.color}
                    size="medium"
                    clinicalNote={lab.clinicalNote}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Show message if no labs available */}
          {labTiles.cbc.length === 0 && labTiles.bmp.length === 0 && labTiles.lfts.length === 0 && labTiles.critical.length === 0 && (
            <Card className="p-6 text-center bg-gray-50">
              <p className="text-gray-600">No laboratory results available for this patient.</p>
            </Card>
          )}
        </div>

        {/* Respiratory & Medication Support */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Respiratory Support - Dynamic Based on Device */}
          <div>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Wind className="h-5 w-5 text-blue-600" />
              {respiratoryConfig.title}
            </h2>
            
            {/* Current Device Status */}
            <Card className="mb-4 p-4 bg-blue-50 border-2 border-blue-200">
              <div className="flex items-center gap-3 mb-2">
                <Wind className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-blue-900">Current Respiratory Support</h3>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                {respiratoryConfig.statusCards.map((card, index) => (
                  <div key={index} className="text-center p-2 bg-white rounded">
                    <div className={`font-semibold ${card.color === 'green' ? 'text-green-600' : card.color === 'blue' ? 'text-blue-600' : 'text-gray-600'}`}>
                      {card.title}
                    </div>
                    <div className="text-xs text-gray-600">{card.description}</div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Parameters */}
            <div className="grid grid-cols-2 gap-4">
              {respiratoryConfig.parameters.map((param, index) => (
                <TrendTile
                  key={param.title}
                  title={param.title}
                  subtitle={param.subtitle}
                  currentValue={param.value}
                  unit={param.unit}
                  trend="stable"
                  trendPercentage={0}
                  status="normal"
                  data={generateTrendData(param.value, param.value * 0.1)}
                  color={param.color}
                  size="medium"
                  clinicalNote={param.clinicalNote}
                />
              ))}
            </div>

            {/* Next Steps - Show if available */}
            {respiratoryConfig.nextSteps && (
              <Card className="mt-4 p-4 bg-green-50 border-2 border-green-200">
                <div className="flex items-center gap-3 mb-3">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  <h3 className="font-semibold text-green-900">{respiratoryConfig.nextSteps.title}</h3>
                </div>
                <div className="grid grid-cols-4 gap-4 text-sm">
                  {respiratoryConfig.nextSteps.items.map((item, index) => (
                    <div key={index} className={`text-center p-3 bg-white rounded border ${
                      item.color === 'green' ? 'border-green-300' : 
                      item.color === 'blue' ? 'border-blue-300' : 
                      item.color === 'purple' ? 'border-purple-300' : 'border-gray-300'
                    }`}>
                      <div className={`font-semibold ${
                        item.color === 'green' ? 'text-green-600' : 
                        item.color === 'blue' ? 'text-blue-600' : 
                        item.color === 'purple' ? 'text-purple-600' : 'text-gray-600'
                      }`}>
                        {item.title}
                      </div>
                      <div className="text-xs text-gray-600">{item.description}</div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Medications - Dynamic Based on Patient Status */}
          <div>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Syringe className="h-5 w-5 text-purple-600" />
              {currentPatient.medications.continuousDrips.length > 0 ? 'Continuous Medications' : 'Medication Status'}
            </h2>
            
            {/* Show continuous medications if present */}
            {currentPatient.medications.continuousDrips.length > 0 ? (
              <>
                {/* Medication Status Overview */}
                <Card className="mb-4 p-4 bg-purple-50 border-2 border-purple-200">
                  <div className="flex items-center gap-3 mb-2">
                    <Syringe className="h-5 w-5 text-purple-600" />
                    <h3 className="font-semibold text-purple-900">Current Continuous Medications</h3>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    {(['vasopressor', 'sedative', 'analgesic'] as const).map(category => {
                      const count = currentPatient.medications.continuousDrips.filter(med => med.category === category).length;
                      if (count === 0) return null;
                      return (
                        <div key={category} className="text-center p-2 bg-white rounded">
                          <div className={`font-semibold ${
                            category === 'vasopressor' ? 'text-red-600' : 
                            category === 'sedative' ? 'text-blue-600' : 
                            'text-purple-600'
                          }`}>
                            {count} {category === 'vasopressor' ? 'Vasopressor' : category === 'sedative' ? 'Sedative' : 'Analgesic'}{count > 1 ? 's' : ''}
                          </div>
                          <div className="text-xs text-gray-600">
                            {category === 'vasopressor' ? 'Hemodynamic support' : 
                             category === 'sedative' ? 'Comfort & synchrony' : 
                             'Pain control'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Card>

                <div className="grid grid-cols-2 gap-4">
                  {currentPatient.medications.continuousDrips.map((med) => (
                    <TrendTile
                      key={med.name}
                      title={med.name}
                      subtitle={med.indication}
                      currentValue={med.dose}
                      unit={med.unit}
                      trend={med.trend}
                      trendPercentage={med.percentage}
                      status={med.category === 'vasopressor' ? 'caution' : 'normal'}
                      data={generateTrendData(med.dose, med.dose * 0.2)}
                      color={
                        med.category === 'vasopressor' ? '#dc2626' : 
                        med.category === 'sedative' ? '#7c3aed' : 
                        med.category === 'analgesic' ? '#8b5cf6' : 
                        '#f59e0b'
                      }
                      size="medium"
                      clinicalNote={med.trend === 'down' ? `Successfully weaning ${med.name}` : `Maintaining ${med.name} for support`}
                    />
                  ))}
                </div>


              </>
            ) : (
              /* No continuous medications */
              <Card className="p-6 bg-green-50 border-2 border-green-200">
                <div className="flex items-center gap-3 mb-3">
                  <Syringe className="h-5 w-5 text-green-600" />
                  <h3 className="font-semibold text-green-900">No Continuous Medications</h3>
                </div>
                <div className="space-y-3">
                  <p className="text-green-800">
                    <strong>Excellent progress!</strong> Patient is {currentPatient.consciousness} and requires no continuous IV medications.
                  </p>
                  {currentPatient.medications.intermittent.length > 0 && (
                    <div>
                      <h4 className="font-medium text-green-900 mb-2">Scheduled Medications:</h4>
                      <div className="space-y-1">
                        {currentPatient.medications.intermittent.map((med, index) => (
                          <div key={index} className="text-sm text-green-700">
                            • {med.name} ({med.frequency}) - {med.indication}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* AI Clinical Insights */}
        <Card className="p-6 bg-blue-50 border-2 border-blue-200">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-600 rounded-full">
              <Brain className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">AI Clinical Insights</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <p><strong>Hemodynamic Stability:</strong> MAP trending upward with successful vasopressor weaning (-20% norepinephrine). Consider further weaning if trend continues.</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                  <p><strong>Renal Function:</strong> Creatinine improving (-12.5%) but still elevated. Monitor UOP and consider nephrology consult if plateau occurs.</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <p><strong>Respiratory Weaning:</strong> FiO2 successfully reduced to 50%. Consider pressure support trial given stable gas exchange.</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                  <p><strong>Cardiac Markers:</strong> Troponin trending down (-58.6%) indicating resolving myocardial injury. Continue current cardiac support regimen.</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}