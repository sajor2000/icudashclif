import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { TrendIndicator } from "./TrendIndicator";
import { AlertTriangle, Activity, Droplets, Heart } from "lucide-react";

interface CriticalLabValuesProps {
  userType: 'physician' | 'nurse' | 'family';
}

interface LabValue {
  lab_category: string;
  lab_value_numeric: number;
  reference_unit: string;
  normalMin: number;
  normalMax: number;
  status: 'critical' | 'abnormal' | 'normal';
  trend: 'up' | 'down' | 'stable';
  change: string;
  lastUpdated: string;
  familyLabel?: string;
  familyExplanation?: string;
  priority: 'high' | 'medium' | 'low';
}

export function CriticalLabValues({ userType }: CriticalLabValuesProps) {
  const labValues: LabValue[] = [
    // Oxygenation & Acid-Base
    {
      lab_category: "lactate",
      lab_value_numeric: 3.2,
      reference_unit: "mmol/L",
      normalMin: 0.5,
      normalMax: 2.0,
      status: "critical",
      trend: "down",
      change: "-0.8",
      lastUpdated: "30m ago",
      familyLabel: "Blood Oxygen Waste",
      familyExplanation: "This shows how well the body is using oxygen. Numbers are improving, which is a good sign.",
      priority: "high"
    },
    {
      lab_category: "ph",
      lab_value_numeric: 7.38,
      reference_unit: "",
      normalMin: 7.35,
      normalMax: 7.45,
      status: "normal",
      trend: "up",
      change: "+0.04",
      lastUpdated: "45m ago",
      familyLabel: "Blood Acid Level",
      familyExplanation: "This measures the acid-base balance in blood. Now in normal range.",
      priority: "medium"
    },
    {
      lab_category: "bicarbonate",
      lab_value_numeric: 23.1,
      reference_unit: "mmol/L",
      normalMin: 22,
      normalMax: 28,
      status: "normal",
      trend: "up",
      change: "+2.0",
      lastUpdated: "45m ago",
      familyLabel: "Blood Buffer",
      familyExplanation: "This helps keep blood chemistry balanced. Back to normal range.",
      priority: "low"
    },
    {
      lab_category: "pco2",
      lab_value_numeric: 38,
      reference_unit: "mmHg",
      normalMin: 35,
      normalMax: 45,
      status: "normal",
      trend: "stable",
      change: "0",
      lastUpdated: "45m ago",
      familyLabel: "Carbon Dioxide Level",
      familyExplanation: "Shows how well the lungs are removing waste gas. Normal levels.",
      priority: "low"
    },
    {
      lab_category: "po2",
      lab_value_numeric: 89,
      reference_unit: "mmHg",
      normalMin: 75,
      normalMax: 100,
      status: "normal",
      trend: "stable",
      change: "0",
      lastUpdated: "45m ago",
      familyLabel: "Oxygen Level",
      familyExplanation: "Shows oxygen levels in blood. Good levels being maintained.",
      priority: "low"
    },
    
    // Renal Function
    {
      lab_category: "creatinine",
      lab_value_numeric: 1.4,
      reference_unit: "mg/dL",
      normalMin: 0.6,
      normalMax: 1.2,
      status: "abnormal",
      trend: "down",
      change: "-0.3",
      lastUpdated: "2h ago",
      familyLabel: "Kidney Function",
      familyExplanation: "This shows how well the kidneys are working. Improving after surgery.",
      priority: "medium"
    },
    {
      lab_category: "bun",
      lab_value_numeric: 28,
      reference_unit: "mg/dL",
      normalMin: 7,
      normalMax: 20,
      status: "abnormal",
      trend: "down",
      change: "-5",
      lastUpdated: "2h ago",
      familyLabel: "Kidney Waste Filter",
      familyExplanation: "Shows how well kidneys filter waste. Improving steadily.",
      priority: "medium"
    },
    {
      lab_category: "sodium",
      lab_value_numeric: 139,
      reference_unit: "mmol/L",
      normalMin: 136,
      normalMax: 145,
      status: "normal",
      trend: "stable",
      change: "0",
      lastUpdated: "2h ago",
      familyLabel: "Salt Balance",
      familyExplanation: "Important for fluid balance in the body. Normal levels.",
      priority: "low"
    },
    {
      lab_category: "potassium",
      lab_value_numeric: 3.8,
      reference_unit: "mmol/L",
      normalMin: 3.5,
      normalMax: 5.0,
      status: "normal",
      trend: "up",
      change: "+0.4",
      lastUpdated: "2h ago",
      familyLabel: "Heart Mineral",
      familyExplanation: "Important for heart rhythm. Corrected to normal range.",
      priority: "low"
    },
    {
      lab_category: "chloride",
      lab_value_numeric: 102,
      reference_unit: "mmol/L",
      normalMin: 98,
      normalMax: 107,
      status: "normal",
      trend: "stable",
      change: "0",
      lastUpdated: "2h ago",
      familyLabel: "Electrolyte Balance",
      familyExplanation: "Helps maintain proper fluid balance. Normal levels.",
      priority: "low"
    },
    
    // Hematologic
    {
      lab_category: "hemoglobin",
      lab_value_numeric: 9.8,
      reference_unit: "g/dL",
      normalMin: 12,
      normalMax: 17,
      status: "abnormal",
      trend: "up",
      change: "+0.9",
      lastUpdated: "4h ago",
      familyLabel: "Blood Strength",
      familyExplanation: "This carries oxygen in the blood. Improving after surgery and at safe levels for recovery.",
      priority: "medium"
    },
    {
      lab_category: "hematocrit",
      lab_value_numeric: 29.2,
      reference_unit: "%",
      normalMin: 36,
      normalMax: 50,
      status: "abnormal",
      trend: "up",
      change: "+2.1",
      lastUpdated: "4h ago",
      familyLabel: "Blood Cell Percentage",
      familyExplanation: "Shows percentage of blood that is red blood cells. Improving after surgery.",
      priority: "medium"
    },
    {
      lab_category: "wbc",
      lab_value_numeric: 11.8,
      reference_unit: "10^3/uL",
      normalMin: 4.5,
      normalMax: 11.0,
      status: "abnormal",
      trend: "down",
      change: "-2.2",
      lastUpdated: "4h ago",
      familyLabel: "Infection Fighting Cells",
      familyExplanation: "White blood cells fight infection. Slightly high but decreasing, which is normal after surgery.",
      priority: "medium"
    },
    {
      lab_category: "platelet_count",
      lab_value_numeric: 165,
      reference_unit: "10^3/uL",
      normalMin: 150,
      normalMax: 450,
      status: "normal",
      trend: "up",
      change: "+15",
      lastUpdated: "4h ago",
      familyLabel: "Clotting Cells",
      familyExplanation: "These help blood clot normally. Back to normal range after surgery.",
      priority: "low"
    },
    {
      lab_category: "inr",
      lab_value_numeric: 1.2,
      reference_unit: "",
      normalMin: 0.8,
      normalMax: 1.1,
      status: "abnormal",
      trend: "down",
      change: "-0.3",
      lastUpdated: "4h ago",
      familyLabel: "Blood Clotting Time",
      familyExplanation: "Measures how long blood takes to clot. Slightly elevated but improving.",
      priority: "medium"
    },
    
    // Hepatic
    {
      lab_category: "total_bilirubin",
      lab_value_numeric: 1.8,
      reference_unit: "mg/dL",
      normalMin: 0.3,
      normalMax: 1.2,
      status: "abnormal",
      trend: "down",
      change: "-0.4",
      lastUpdated: "6h ago",
      familyLabel: "Liver Processing",
      familyExplanation: "Shows how well the liver processes waste. Elevated but improving.",
      priority: "medium"
    },
    {
      lab_category: "alt",
      lab_value_numeric: 45,
      reference_unit: "units/L",
      normalMin: 7,
      normalMax: 56,
      status: "normal",
      trend: "stable",
      change: "0",
      lastUpdated: "6h ago",
      familyLabel: "Liver Function Test",
      familyExplanation: "One measure of liver health. Normal levels.",
      priority: "low"
    },
    {
      lab_category: "albumin",
      lab_value_numeric: 3.2,
      reference_unit: "g/dL",
      normalMin: 3.5,
      normalMax: 5.0,
      status: "abnormal",
      trend: "up",
      change: "+0.3",
      lastUpdated: "6h ago",
      familyLabel: "Blood Protein",
      familyExplanation: "Important protein made by liver. Low but improving, common after surgery.",
      priority: "medium"
    },
    
    // Cardiac Markers
    {
      lab_category: "troponin",
      lab_value_numeric: 0.24,
      reference_unit: "ng/mL",
      normalMin: 0,
      normalMax: 0.04,
      status: "critical",
      trend: "down",
      change: "-0.35",
      lastUpdated: "6h ago",
      familyLabel: "Heart Muscle Marker",
      familyExplanation: "Shows heart muscle stress from surgery. Decreasing rapidly, which is excellent progress.",
      priority: "high"
    },
    {
      lab_category: "bnp",
      lab_value_numeric: 245,
      reference_unit: "pg/mL",
      normalMin: 0,
      normalMax: 100,
      status: "abnormal",
      trend: "down",
      change: "-85",
      lastUpdated: "6h ago",
      familyLabel: "Heart Strain Marker",
      familyExplanation: "Shows heart strain. Elevated but decreasing, indicating heart function is improving.",
      priority: "medium"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'border-red-500 bg-red-50';
      case 'abnormal': return 'border-yellow-500 bg-yellow-50';
      case 'normal': return 'border-green-500 bg-green-50';
      default: return 'border-gray-500 bg-gray-50';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'critical': return 'destructive';
      case 'abnormal': return 'outline';
      case 'normal': return 'secondary';
      default: return 'outline';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'medium': return <Activity className="h-4 w-4 text-yellow-600" />;
      case 'low': return <Droplets className="h-4 w-4 text-blue-600" />;
      default: return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  // Filter labs based on user type
  const displayLabs = userType === 'family' 
    ? labValues.filter(lab => lab.priority === 'high' || lab.status === 'critical')
    : labValues;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <Heart className="h-6 w-6 text-red-600" />
          {userType === 'family' ? 'Important Blood Tests' : 'Critical Laboratory Values'}
        </h2>
        {userType === 'physician' && (
          <div className="flex gap-2">
            <Badge variant="destructive">{displayLabs.filter(l => l.status === 'critical').length} Critical</Badge>
            <Badge variant="outline">{displayLabs.filter(l => l.status === 'abnormal').length} Abnormal</Badge>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayLabs.map((lab, index) => (
          <Card key={index} className={`p-4 border-2 ${getStatusColor(lab.status)}`}>
            <div className="space-y-3">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getPriorityIcon(lab.priority)}
                  <h3 className="font-medium">
                    {userType === 'family' ? lab.familyLabel : lab.lab_category.toUpperCase()}
                  </h3>
                </div>
                <Badge variant={getStatusBadge(lab.status) as any}>
                  {lab.status.toUpperCase()}
                </Badge>
              </div>

              {/* Value and Trend */}
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">
                    {lab.lab_value_numeric}
                    <span className="text-sm font-normal ml-1">{lab.reference_unit}</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    Normal: {lab.normalMin}-{lab.normalMax}
                  </div>
                </div>
                <TrendIndicator 
                  trend={lab.trend} 
                  change={lab.change}
                  size="large"
                />
              </div>

              {/* Additional Info */}
              {userType === 'physician' && (
                <div className="text-sm space-y-1">
                  <p><strong>Change:</strong> {lab.change} {lab.reference_unit}</p>
                  <p><strong>Updated:</strong> {lab.lastUpdated}</p>
                  <p><strong>Priority:</strong> {lab.priority.toUpperCase()}</p>
                </div>
              )}

              {userType === 'nurse' && (
                <div className="text-sm space-y-1">
                  <p><strong>Last:</strong> {lab.lastUpdated}</p>
                  <p><strong>Change:</strong> {lab.change}</p>
                </div>
              )}

              {userType === 'family' && lab.familyExplanation && (
                <div className="text-sm text-gray-700 p-2 bg-blue-50 rounded">
                  {lab.familyExplanation}
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {userType === 'family' && (
        <Card className="p-4 bg-blue-50 border-2 border-blue-200">
          <div className="text-center">
            <Activity className="h-6 w-6 text-blue-600 mx-auto mb-2" />
            <h3 className="font-medium mb-2">Understanding Lab Results</h3>
            <p className="text-sm text-blue-800">
              These blood tests help doctors understand how well different parts of the body are working. 
              The medical team reviews these regularly and adjusts treatments as needed. 
              Abnormal values after surgery are common and often improve with time and proper care.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}