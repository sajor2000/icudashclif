import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { TrendIndicator } from "./TrendIndicator";
import { Pill, Syringe, AlertTriangle, Activity, Play, Pause, Square } from "lucide-react";

interface MedicationDripsProps {
  userType: 'physician' | 'nurse' | 'family';
}

interface MedicationDrip {
  med_category: string;
  med_group: string;
  med_dose: number;
  med_dose_unit: string;
  mar_action_category: 'started' | 'changed' | 'stopped' | 'held';
  status: 'active' | 'held' | 'stopped';
  trend: 'up' | 'down' | 'stable';
  change: string;
  lastUpdated: string;
  familyLabel?: string;
  familyExplanation?: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  indication: string;
}

export function MedicationDrips({ userType }: MedicationDripsProps) {
  const medications: MedicationDrip[] = [
    // Primary Vasopressors
    {
      med_category: "norepinephrine",
      med_group: "Primary Vasopressor",
      med_dose: 0.12,
      med_dose_unit: "mcg/kg/min",
      mar_action_category: "changed",
      status: "active",
      trend: "down",
      change: "-0.03",
      lastUpdated: "30m ago",
      familyLabel: "Blood Pressure Support",
      familyExplanation: "This medicine helps maintain safe blood pressure while the heart recovers from surgery. Dose is being reduced as condition improves.",
      priority: "critical",
      indication: "Hemodynamic support post-cardiac surgery"
    },
    {
      med_category: "vasopressin",
      med_group: "Primary Vasopressor",
      med_dose: 2.4,
      med_dose_unit: "units/hr",
      mar_action_category: "started",
      status: "active",
      trend: "stable",
      change: "0",
      lastUpdated: "2h ago",
      familyLabel: "Additional Blood Pressure Support",
      familyExplanation: "A second medicine to help support blood pressure, working with the first one.",
      priority: "high",
      indication: "Additional vasopressor support"
    },
    {
      med_category: "epinephrine",
      med_group: "Primary Vasopressor",
      med_dose: 0,
      med_dose_unit: "mcg/min",
      mar_action_category: "stopped",
      status: "stopped",
      trend: "stable",
      change: "0",
      lastUpdated: "4h ago",
      familyLabel: "Emergency Heart Medicine",
      familyExplanation: "Was used earlier but no longer needed as heart function improved.",
      priority: "low",
      indication: "Emergency hemodynamic support - discontinued"
    },
    
    // Primary Sedatives
    {
      med_category: "propofol",
      med_group: "Primary Sedative",
      med_dose: 35,
      med_dose_unit: "mcg/kg/min",
      mar_action_category: "changed",
      status: "active",
      trend: "down",
      change: "-8",
      lastUpdated: "45m ago",
      familyLabel: "Sleep Medicine",
      familyExplanation: "Keeps the patient comfortable and calm while on the breathing machine. Being slowly reduced as recovery progresses.",
      priority: "high",
      indication: "Sedation for mechanical ventilation"
    },
    {
      med_category: "dexmedetomidine",
      med_group: "Primary Sedative",
      med_dose: 0.6,
      med_dose_unit: "mcg/kg/hr",
      mar_action_category: "changed",
      status: "active",
      trend: "down",
      change: "-0.2",
      lastUpdated: "4h ago",
      familyLabel: "Gentle Sleep Medicine",
      familyExplanation: "A gentler sleep medicine that allows for easier awakening when needed for assessments. Dose being reduced for awakening trials.",
      priority: "medium",
      indication: "Adjunct sedation, facilitates neurologic assessment"
    },
    {
      med_category: "midazolam",
      med_group: "Primary Sedative",
      med_dose: 0,
      med_dose_unit: "mg/kg/hr",
      mar_action_category: "stopped",
      status: "stopped",
      trend: "stable",
      change: "0",
      lastUpdated: "6h ago",
      familyLabel: "Anxiety Medicine",
      familyExplanation: "Was used earlier for anxiety but stopped as other medications are working well.",
      priority: "low",
      indication: "Sedation - discontinued per protocol"
    },
    
    // Analgesic Medications
    {
      med_category: "fentanyl",
      med_group: "Primary Analgesic",
      med_dose: 0.9,
      med_dose_unit: "mcg/kg/hr",
      mar_action_category: "changed",
      status: "active",
      trend: "down",
      change: "-0.3",
      lastUpdated: "1h ago",
      familyLabel: "Pain Medicine",
      familyExplanation: "Strong pain medicine to keep the patient comfortable after major surgery. Dose being reduced as healing progresses.",
      priority: "high",
      indication: "Post-operative analgesia"
    },
    {
      med_category: "morphine",
      med_group: "Primary Analgesic",
      med_dose: 0,
      med_dose_unit: "mg/hr",
      mar_action_category: "stopped",
      status: "stopped",
      trend: "stable",
      change: "0",
      lastUpdated: "8h ago",
      familyLabel: "Pain Relief Medicine",
      familyExplanation: "Was used earlier for pain but switched to a different medication that works better.",
      priority: "low",
      indication: "Post-operative analgesia - switched to fentanyl"
    },
    
    // Metabolic Support
    {
      med_category: "insulin",
      med_group: "Metabolic Support",
      med_dose: 3.0,
      med_dose_unit: "units/hr",
      mar_action_category: "changed",
      status: "active",
      trend: "up",
      change: "+0.5",
      lastUpdated: "1h ago",
      familyLabel: "Blood Sugar Medicine",
      familyExplanation: "Helps control blood sugar levels, which is important for healing and preventing infection.",
      priority: "medium",
      indication: "Glycemic control - tight glucose management"
    },
    
    // Inotropes (when needed)
    {
      med_category: "dobutamine",
      med_group: "Inotrope",
      med_dose: 0,
      med_dose_unit: "mcg/kg/min",
      mar_action_category: "stopped",
      status: "stopped",
      trend: "stable",
      change: "0",
      lastUpdated: "12h ago",
      familyLabel: "Heart Strength Medicine",
      familyExplanation: "Was used to help the heart pump stronger but no longer needed as heart function improved.",
      priority: "low",
      indication: "Inotropic support - discontinued due to improved cardiac function"
    },
    
    // Anticoagulation
    {
      med_category: "heparin",
      med_group: "Anticoagulant",
      med_dose: 1200,
      med_dose_unit: "units/hr",
      mar_action_category: "changed",
      status: "active",
      trend: "stable",
      change: "0",
      lastUpdated: "2h ago",
      familyLabel: "Blood Thinner",
      familyExplanation: "Prevents blood clots from forming while in bed. Important for safety during recovery.",
      priority: "medium",
      indication: "DVT prophylaxis and anticoagulation"
    }
  ];

  const getStatusColor = (status: string, priority: string) => {
    if (status === 'stopped') return 'border-gray-300 bg-gray-50';
    if (status === 'held') return 'border-yellow-300 bg-yellow-50';
    
    switch (priority) {
      case 'critical': return 'border-red-300 bg-red-50';
      case 'high': return 'border-orange-300 bg-orange-50';
      case 'medium': return 'border-blue-300 bg-blue-50';
      default: return 'border-green-300 bg-green-50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <Play className="h-4 w-4 text-green-600" />;
      case 'held': return <Pause className="h-4 w-4 text-yellow-600" />;
      case 'stopped': return <Square className="h-4 w-4 text-red-600" />;
      default: return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getGroupIcon = (group: string) => {
    switch (group) {
      case 'Vasopressor': return <Syringe className="h-4 w-4 text-red-600" />;
      case 'Sedative': return <Pill className="h-4 w-4 text-blue-600" />;
      case 'Analgesic': return <Pill className="h-4 w-4 text-green-600" />;
      case 'Metabolic': return <Activity className="h-4 w-4 text-purple-600" />;
      default: return <Pill className="h-4 w-4 text-gray-600" />;
    }
  };

  // Filter medications based on user type
  const displayMeds = userType === 'family' 
    ? medications.filter(med => med.priority === 'critical' || med.priority === 'high')
    : medications;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <Syringe className="h-6 w-6 text-blue-600" />
          {userType === 'family' ? 'Current Medicines' : 'Active Medication Drips'}
        </h2>
        {userType !== 'family' && (
          <div className="flex gap-2">
            <Badge variant="destructive">{displayMeds.filter(m => m.priority === 'critical').length} Critical</Badge>
            <Badge variant="outline">{displayMeds.filter(m => m.status === 'active').length} Active</Badge>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayMeds.map((med, index) => (
          <Card key={index} className={`p-4 border-2 ${getStatusColor(med.status, med.priority)}`}>
            <div className="space-y-3">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getGroupIcon(med.med_group)}
                  <div>
                    <h3 className="font-medium">
                      {userType === 'family' ? med.familyLabel : med.med_category.toUpperCase()}
                    </h3>
                    <p className="text-sm text-gray-600">{med.med_group}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusIcon(med.status)}
                  <Badge variant={med.priority === 'critical' ? 'destructive' : 'secondary'}>
                    {med.status.toUpperCase()}
                  </Badge>
                </div>
              </div>

              {/* Dosage and Trend */}
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xl font-bold">
                    {med.med_dose}
                    <span className="text-sm font-normal ml-1">{med.med_dose_unit}</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    {med.mar_action_category.toUpperCase()} {med.lastUpdated}
                  </div>
                </div>
                {med.status === 'active' && (
                  <TrendIndicator 
                    trend={med.trend} 
                    change={med.change}
                    size="large"
                  />
                )}
              </div>

              {/* Clinical Information */}
              {userType === 'physician' && (
                <div className="space-y-2">
                  <div className="text-sm">
                    <p><strong>Indication:</strong> {med.indication}</p>
                    <p><strong>Last Action:</strong> {med.mar_action_category} ({med.lastUpdated})</p>
                    <p><strong>Dose Change:</strong> {med.change} {med.med_dose_unit}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">Titrate</Button>
                    <Button size="sm" variant="outline">Hold</Button>
                    <Button size="sm" variant="outline">Discontinue</Button>
                  </div>
                </div>
              )}

              {userType === 'nurse' && (
                <div className="space-y-2">
                  <div className="text-sm">
                    <p><strong>Last Change:</strong> {med.change} {med.med_dose_unit}</p>
                    <p><strong>Action:</strong> {med.mar_action_category} at {med.lastUpdated}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">Document</Button>
                    <Button size="sm" variant="outline">Alert MD</Button>
                  </div>
                </div>
              )}

              {userType === 'family' && med.familyExplanation && (
                <div className="text-sm text-gray-700 p-2 bg-white rounded border">
                  {med.familyExplanation}
                </div>
              )}

              {/* Priority Alert */}
              {med.priority === 'critical' && (
                <div className="flex items-center gap-2 p-2 bg-red-100 rounded border border-red-300">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <span className="text-sm font-medium text-red-800">
                    Critical medication requiring close monitoring
                  </span>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {userType === 'family' && (
        <Card className="p-4 bg-blue-50 border-2 border-blue-200">
          <div className="text-center space-y-2">
            <Pill className="h-6 w-6 text-blue-600 mx-auto" />
            <h3 className="font-medium">About These Medicines</h3>
            <p className="text-sm text-blue-800">
              These medicines are given continuously through IV to support recovery after surgery. 
              The medical team adjusts doses based on how well your loved one is responding. 
              As recovery progresses, many of these medicines will be gradually reduced and eventually stopped.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}