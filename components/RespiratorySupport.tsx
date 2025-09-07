import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Wind, Activity, AlertTriangle, Settings, TrendingDown, TrendingUp } from "lucide-react";

interface RespiratorySupportProps {
  userType: 'physician' | 'nurse' | 'family';
}

interface RespiratoryData {
  device_category: string;
  mode_category: string;
  // Set values
  fio2_set: number;
  peep_set: number;
  tidal_volume_set: number;
  resp_rate_set: number;
  pressure_control_set?: number;
  pressure_support_set?: number;
  // Observed values
  tidal_volume_obs: number;
  plateau_pressure_obs: number;
  peak_inspiratory_pressure_obs: number;
  // Trends
  lastUpdated: string;
  weaningProgress: number;
  familyExplanation: string;
}

export function RespiratorySupport({ userType }: RespiratorySupportProps) {
  const respiratoryData: RespiratoryData = {
    device_category: "IMV",
    mode_category: "Pressure-Regulated Volume Control",
    fio2_set: 0.5,
    peep_set: 8,
    tidal_volume_set: 500,
    resp_rate_set: 18,
    pressure_control_set: 22,
    pressure_support_set: 0,
    tidal_volume_obs: 485,
    plateau_pressure_obs: 24,
    peak_inspiratory_pressure_obs: 28,
    lastUpdated: "15m ago",
    weaningProgress: 45,
    familyExplanation: "The breathing machine is helping your loved one breathe while they recover from surgery. The settings are being gradually reduced as they get stronger and can breathe more on their own."
  };

  const getDeviceLevel = (device: string) => {
    const levels = {
      "Room Air": 0,
      "Nasal Cannula": 1,
      "Face Mask": 2,
      "High Flow NC": 3,
      "CPAP": 4,
      "NIPPV": 5,
      "IMV": 6
    };
    return levels[device as keyof typeof levels] || 6;
  };

  const getSupportLevel = () => {
    const level = getDeviceLevel(respiratoryData.device_category);
    return {
      level,
      total: 6,
      label: level >= 5 ? "High Support" : level >= 3 ? "Moderate Support" : level >= 1 ? "Low Support" : "No Support",
      color: level >= 5 ? "text-red-600" : level >= 3 ? "text-yellow-600" : level >= 1 ? "text-blue-600" : "text-green-600"
    };
  };

  const supportLevel = getSupportLevel();

  const ventilatorSettings = [
    {
      parameter: "FiO2 (Oxygen %)",
      setValue: `${(respiratoryData.fio2_set * 100).toFixed(0)}%`,
      normalRange: "21-100%",
      status: respiratoryData.fio2_set > 0.6 ? "high" : respiratoryData.fio2_set > 0.4 ? "moderate" : "normal",
      familyLabel: "Oxygen Level",
      familyExplanation: "How much oxygen is being given. Normal room air is 21%. Currently at 50% which is being gradually reduced as lungs improve."
    },
    {
      parameter: "PEEP",
      setValue: `${respiratoryData.peep_set} cmH2O`,
      normalRange: "5-20 cmH2O",
      status: respiratoryData.peep_set > 15 ? "high" : respiratoryData.peep_set > 10 ? "moderate" : "normal",
      familyLabel: "Airway Pressure",
      familyExplanation: "Pressure that keeps the lungs open between breaths. At a normal level to help oxygen delivery."
    },
    {
      parameter: "Tidal Volume",
      setValue: `${respiratoryData.tidal_volume_set} mL`,
      normalRange: "400-800 mL",
      status: respiratoryData.tidal_volume_set > 700 ? "high" : respiratoryData.tidal_volume_set < 400 ? "low" : "normal",
      familyLabel: "Breath Size",
      familyExplanation: "How much air goes in with each breath. Set based on body size and current at a protective level for the lungs."
    },
    {
      parameter: "Respiratory Rate",
      setValue: `${respiratoryData.resp_rate_set} /min`,
      normalRange: "12-25 /min",
      status: respiratoryData.resp_rate_set > 22 ? "high" : respiratoryData.resp_rate_set < 12 ? "low" : "normal",
      familyLabel: "Breathing Rate",
      familyExplanation: "How many breaths per minute the machine gives. Normal rate that can be adjusted as recovery progresses."
    },
    {
      parameter: "Pressure Control",
      setValue: `${respiratoryData.pressure_control_set} cmH2O`,
      normalRange: "15-30 cmH2O",
      status: (respiratoryData.pressure_control_set || 0) > 25 ? "high" : (respiratoryData.pressure_control_set || 0) > 20 ? "moderate" : "normal",
      familyLabel: "Breathing Pressure",
      familyExplanation: "The pressure used to deliver each breath. Set to provide gentle but effective ventilation."
    }
  ];

  const observedValues = [
    {
      parameter: "Delivered TV",
      value: `${respiratoryData.tidal_volume_obs} mL`,
      comparison: respiratoryData.tidal_volume_obs - respiratoryData.tidal_volume_set,
      unit: "mL"
    },
    {
      parameter: "Plateau Pressure",
      value: `${respiratoryData.plateau_pressure_obs} cmH2O`,
      status: respiratoryData.plateau_pressure_obs > 30 ? "high" : "normal"
    },
    {
      parameter: "Peak Pressure",
      value: `${respiratoryData.peak_inspiratory_pressure_obs} cmH2O`,
      status: respiratoryData.peak_inspiratory_pressure_obs > 35 ? "high" : "normal"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'moderate': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-blue-600 bg-blue-50';
      case 'normal': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <Wind className="h-6 w-6 text-blue-600" />
          {userType === 'family' ? 'Breathing Support' : 'Respiratory Support'}
        </h2>
        <Badge variant={supportLevel.level >= 6 ? 'destructive' : 'secondary'} className="text-lg px-3 py-1">
          {supportLevel.label}
        </Badge>
      </div>

      {/* Current Status Overview */}
      <Card className="p-6 border-2 border-blue-200 bg-blue-50">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Current Configuration
            </h3>
            <div className="space-y-2">
              <p><strong>Device:</strong> {respiratoryData.device_category} (Ventilator)</p>
              <p><strong>Mode:</strong> {respiratoryData.mode_category}</p>
              <p><strong>Last Updated:</strong> {respiratoryData.lastUpdated}</p>
            </div>
            
            {userType === 'family' && (
              <div className="mt-4 p-3 bg-white rounded border">
                <p className="text-sm">{respiratoryData.familyExplanation}</p>
              </div>
            )}
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-green-600" />
              Weaning Progress
            </h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Progress toward breathing independently</span>
                  <span>{respiratoryData.weaningProgress}%</span>
                </div>
                <Progress value={respiratoryData.weaningProgress} className="h-3" />
              </div>
              <p className="text-sm text-gray-600">
                {respiratoryData.weaningProgress < 25 ? "Early stages of support reduction" :
                 respiratoryData.weaningProgress < 50 ? "Good progress, continuing to reduce support" :
                 respiratoryData.weaningProgress < 75 ? "Excellent progress, approaching independence" :
                 "Nearly ready for breathing trials"}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Ventilator Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4">
          <h3 className="text-lg font-semibold mb-4">
            {userType === 'family' ? 'Current Settings' : 'Ventilator Settings'}
          </h3>
          <div className="space-y-3">
            {ventilatorSettings.map((setting, index) => (
              <div key={index} className={`p-3 rounded border ${getStatusColor(setting.status)}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium">
                    {userType === 'family' ? setting.familyLabel : setting.parameter}
                  </span>
                  <span className="text-lg font-bold">{setting.setValue}</span>
                </div>
                {userType !== 'family' && (
                  <div className="text-sm text-gray-600">
                    Normal: {setting.normalRange}
                  </div>
                )}
                {userType === 'family' && (
                  <div className="text-sm mt-1">
                    {setting.familyExplanation}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>

        {userType !== 'family' && (
          <Card className="p-4">
            <h3 className="text-lg font-semibold mb-4">Observed Values</h3>
            <div className="space-y-3">
              {observedValues.map((obs, index) => (
                <div key={index} className={`p-3 rounded border ${getStatusColor(obs.status || 'normal')}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{obs.parameter}</span>
                    <div className="text-right">
                      <span className="text-lg font-bold">{obs.value}</span>
                      {obs.comparison !== undefined && (
                        <div className="text-sm flex items-center gap-1">
                          {obs.comparison > 0 ? (
                            <TrendingUp className="h-3 w-3 text-red-600" />
                          ) : obs.comparison < 0 ? (
                            <TrendingDown className="h-3 w-3 text-blue-600" />
                          ) : null}
                          <span>{obs.comparison > 0 ? '+' : ''}{obs.comparison} {obs.unit}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Actions */}
      {userType === 'physician' && (
        <Card className="p-4">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Respiratory Management
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <Button variant="outline" className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4" />
              Wean FiO2
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4" />
              Reduce PEEP
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              SBT Trial
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Mode Change
            </Button>
          </div>
        </Card>
      )}

      {userType === 'nurse' && (
        <Card className="p-4">
          <h3 className="text-lg font-semibold mb-4">Respiratory Assessments</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <Button variant="outline" size="sm">Breath Sounds</Button>
            <Button variant="outline" size="sm">Secretion Management</Button>
            <Button variant="outline" size="sm">Ventilator Alarms</Button>
            <Button variant="outline" size="sm">Circuit Check</Button>
            <Button variant="outline" size="sm">Positioning</Button>
            <Button variant="outline" size="sm">ABG Review</Button>
          </div>
        </Card>
      )}

      {/* Family Education */}
      {userType === 'family' && (
        <Card className="p-4 bg-green-50 border-2 border-green-200">
          <div className="text-center space-y-3">
            <Wind className="h-6 w-6 text-green-600 mx-auto" />
            <h3 className="font-medium">Recovery Timeline</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="p-3 bg-white rounded border">
                <h4 className="font-medium text-green-700">Current Phase</h4>
                <p>Full breathing support while healing from surgery</p>
              </div>
              <div className="p-3 bg-white rounded border">
                <h4 className="font-medium text-blue-700">Next Steps</h4>
                <p>Gradually reduce support as strength improves</p>
              </div>
              <div className="p-3 bg-white rounded border">
                <h4 className="font-medium text-purple-700">Goal</h4>
                <p>Breathing independently without machine support</p>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}