import { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, ReferenceLine, Tooltip, Legend } from 'recharts';
import { Beaker, TrendingUp, TrendingDown, Clock, AlertTriangle } from 'lucide-react';

interface LabTrendsProps {
  userType: 'physician' | 'nurse' | 'family';
}

type TimePeriod = '12h' | '24h' | '48h';

// Generate realistic lab data for different time periods
const generateLabData = (baseValue: number, variance: number, trend: 'improving' | 'stable' | 'worsening', timePeriod: TimePeriod) => {
  const hours = timePeriod === '12h' ? 12 : timePeriod === '24h' ? 24 : 48;
  const points = Math.floor(hours / 2); // Data point every 2 hours
  const data = [];
  
  for (let i = 0; i < points; i++) {
    const timeAgo = hours - (i * 2);
    const timeLabel = timeAgo === 0 ? 'Now' : `${timeAgo}h ago`;
    
    // Create realistic trends
    let trendFactor = 0;
    if (trend === 'improving') {
      trendFactor = (points - i) * 0.1; // Values improve over time
    } else if (trend === 'worsening') {
      trendFactor = -(points - i) * 0.1; // Values worsen over time
    }
    
    const randomFactor = (Math.random() - 0.5) * variance;
    const value = Math.max(0, baseValue + trendFactor + randomFactor);
    
    data.unshift({
      time: timeLabel,
      value: parseFloat(value.toFixed(2)),
      timestamp: Date.now() - timeAgo * 60 * 60 * 1000,
      rawHours: timeAgo
    });
  }
  
  return data;
};

// Generate correlated data for MAP and vasopressor
const generateCorrelatedData = (timePeriod: TimePeriod) => {
  const hours = timePeriod === '12h' ? 12 : timePeriod === '24h' ? 24 : 48;
  const points = Math.floor(hours / 2);
  const data = [];
  
  for (let i = 0; i < points; i++) {
    const timeAgo = hours - (i * 2);
    const timeLabel = timeAgo === 0 ? 'Now' : `${timeAgo}h ago`;
    
    // Inverse correlation: as vasopressor decreases, MAP should stay stable or improve
    const vasopressorTrend = (points - i) * 0.02; // Decreasing over time
    const mapTrend = Math.random() * 0.05; // Slight improvement
    
    const vasopressor = Math.max(0.05, 0.15 + vasopressorTrend + (Math.random() - 0.5) * 0.02);
    const map = Math.max(65, 85 + mapTrend + (Math.random() - 0.5) * 3);
    
    data.unshift({
      time: timeLabel,
      vasopressor: parseFloat(vasopressor.toFixed(2)),
      map: parseFloat(map.toFixed(1)),
      timestamp: Date.now() - timeAgo * 60 * 60 * 1000,
      rawHours: timeAgo
    });
  }
  
  return data;
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
        <p className="text-foreground font-medium mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ color: entry.color }} className="text-sm">
            {entry.name}: {entry.value} {entry.payload.unit || ''}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

interface LabTest {
  category: string;
  name: string;
  value: number;
  unit: string;
  normalMin: number;
  normalMax: number;
  status: 'normal' | 'caution' | 'critical';
  trend: 'improving' | 'stable' | 'worsening';
  familyLabel?: string;
  familyExplanation?: string;
  clinicalNote: string;
  color: string;
}

export function LabTrends({ userType }: LabTrendsProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('24h');
  
  const labTests: LabTest[] = [
    // Complete Blood Count
    {
      category: 'CBC',
      name: 'Hemoglobin',
      value: 9.8,
      unit: 'g/dL',
      normalMin: 12.0,
      normalMax: 16.0,
      status: 'caution',
      trend: 'improving',
      familyLabel: 'Blood Strength',
      familyExplanation: 'How much oxygen-carrying protein is in the blood',
      clinicalNote: 'Post-surgical anemia, trending up after transfusion',
      color: 'var(--medical-error)'
    },
    {
      category: 'CBC',
      name: 'White Blood Cells',
      value: 12.8,
      unit: 'K/μL',
      normalMin: 4.0,
      normalMax: 11.0,
      status: 'caution',
      trend: 'improving',
      familyLabel: 'Infection Fighters',
      familyExplanation: 'White blood cells that fight infection',
      clinicalNote: 'Elevated but decreasing, appropriate post-op response',
      color: 'var(--medical-warning)'
    },
    {
      category: 'CBC',
      name: 'Platelets',
      value: 285,
      unit: 'K/μL',
      normalMin: 150,
      normalMax: 450,
      status: 'normal',
      trend: 'stable',
      familyLabel: 'Blood Clotting',
      familyExplanation: 'Cells that help blood clot normally',
      clinicalNote: 'Normal platelet count, adequate for hemostasis',
      color: 'var(--medical-success)'
    },
    // Basic Metabolic Panel
    {
      category: 'BMP',
      name: 'Creatinine',
      value: 1.4,
      unit: 'mg/dL',
      normalMin: 0.7,
      normalMax: 1.3,
      status: 'caution',
      trend: 'improving',
      familyLabel: 'Kidney Function',
      familyExplanation: 'How well the kidneys are cleaning the blood',
      clinicalNote: 'Mild AKI improving, trending toward baseline',
      color: 'var(--medical-warning)'
    },
    {
      category: 'BMP',
      name: 'Potassium',
      value: 3.8,
      unit: 'mmol/L',
      normalMin: 3.5,
      normalMax: 5.0,
      status: 'normal',
      trend: 'stable',
      familyLabel: 'Body Salts',
      familyExplanation: 'Important salt that helps muscles and heart work',
      clinicalNote: 'Normal K+ level, well managed',
      color: 'var(--chart-2)'
    },
    // Critical Markers
    {
      category: 'Cardiac',
      name: 'Troponin',
      value: 0.24,
      unit: 'ng/mL',
      normalMin: 0,
      normalMax: 0.04,
      status: 'critical',
      trend: 'improving',
      familyLabel: 'Heart Muscle Health',
      familyExplanation: 'Shows if heart muscle was damaged',
      clinicalNote: 'Elevated but rapidly decreasing, consistent with MI recovery',
      color: 'var(--medical-error)'
    },
    {
      category: 'Metabolic',
      name: 'Lactate',
      value: 2.1,
      unit: 'mmol/L',
      normalMin: 0.5,
      normalMax: 2.0,
      status: 'caution',
      trend: 'improving',
      familyLabel: 'Body Energy',
      familyExplanation: 'Shows how well the body is using oxygen',
      clinicalNote: 'Mildly elevated, improving with resuscitation',
      color: 'var(--chart-3)'
    }
  ];

  const timePeriods: { value: TimePeriod; label: string }[] = [
    { value: '12h', label: '12 Hours' },
    { value: '24h', label: '24 Hours' },
    { value: '48h', label: '48 Hours' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'border-[var(--medical-error)] bg-[var(--medical-error-bg)]';
      case 'caution': return 'border-[var(--medical-warning)] bg-[var(--medical-warning-bg)]';
      case 'normal': return 'border-[var(--medical-success)] bg-[var(--medical-success-bg)]';
      default: return 'border-border bg-card';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="h-4 w-4 text-[var(--medical-success)]" />;
      case 'worsening': return <TrendingDown className="h-4 w-4 text-[var(--medical-error)]" />;
      default: return <div className="h-4 w-4 rounded-full bg-[var(--medical-info)]" />;
    }
  };

  const correlatedData = generateCorrelatedData(selectedPeriod);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Beaker className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-semibold text-foreground">
            {userType === 'family' ? 'Blood Test Results & Trends' : 'Laboratory Trends'}
          </h2>
        </div>
        
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground mr-2">Time Period:</span>
          {timePeriods.map((period) => (
            <Button
              key={period.value}
              variant={selectedPeriod === period.value ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedPeriod(period.value)}
              className="h-8"
            >
              {period.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Correlated Data: MAP vs Vasopressor */}
      {userType === 'physician' && (
        <Card className="p-6 border-2 border-[var(--medical-info)] bg-[var(--medical-info-bg)]">
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp className="h-5 w-5 text-[var(--medical-info)]" />
            <h3 className="text-xl font-semibold text-foreground">Hemodynamic Response: MAP vs Vasopressor</h3>
            <Badge variant="secondary" className="text-xs">
              Inverse Correlation Expected
            </Badge>
          </div>
          
          <div className="h-64 mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={correlatedData} margin={{ top: 20, right: 30, left: 40, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis 
                  dataKey="time" 
                  tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                  tickFormatter={(value, index) => {
                    // Show every 3rd tick for readability
                    return index % 3 === 0 ? value : '';
                  }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis 
                  yAxisId="map"
                  orientation="left"
                  tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                  label={{ value: 'MAP (mmHg)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle' } }}
                  domain={[60, 100]}
                />
                <YAxis 
                  yAxisId="vaso"
                  orientation="right"
                  tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                  label={{ value: 'Norepinephrine (mcg/kg/min)', angle: 90, position: 'insideRight', style: { textAnchor: 'middle' } }}
                  domain={[0, 0.3]}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <ReferenceLine 
                  yAxisId="map"
                  y={65} 
                  stroke="var(--medical-warning)" 
                  strokeDasharray="5 5" 
                  strokeOpacity={0.8}
                  label={{ value: "MAP Goal: >65", position: "topLeft" }}
                />
                <Line 
                  yAxisId="map"
                  type="linear" 
                  dataKey="map" 
                  stroke="var(--chart-1)"
                  strokeWidth={3}
                  dot={{ fill: 'var(--chart-1)', strokeWidth: 0, r: 4 }}
                  name="Mean Arterial Pressure"
                />
                <Line 
                  yAxisId="vaso"
                  type="linear" 
                  dataKey="vasopressor" 
                  stroke="var(--medical-error)"
                  strokeWidth={2}
                  strokeDasharray="8 4"
                  dot={{ fill: 'var(--medical-error)', strokeWidth: 0, r: 3 }}
                  name="Norepinephrine Dose"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="p-3 bg-card rounded-lg border">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="h-4 w-4 text-[var(--medical-success)]" />
                <span className="font-medium text-foreground">MAP Stable</span>
              </div>
              <p className="text-muted-foreground">Maintaining >65 mmHg target</p>
            </div>
            <div className="p-3 bg-card rounded-lg border">
              <div className="flex items-center gap-2 mb-1">
                <TrendingDown className="h-4 w-4 text-[var(--medical-success)]" />
                <span className="font-medium text-foreground">Weaning Success</span>
              </div>
              <p className="text-muted-foreground">Vasopressor dose decreasing</p>
            </div>
            <div className="p-3 bg-card rounded-lg border">
              <div className="flex items-center gap-2 mb-1">
                <div className="h-4 w-4 rounded-full bg-[var(--medical-info)]" />
                <span className="font-medium text-foreground">Clinical Goal</span>
              </div>
              <p className="text-muted-foreground">Off pressors by 48h</p>
            </div>
          </div>
        </Card>
      )}

      {/* Laboratory Tests Grid */}
      <div className="space-y-6">
        {/* Group by category */}
        {['CBC', 'BMP', 'Cardiac', 'Metabolic'].map(category => {
          const categoryTests = labTests.filter(test => test.category === category);
          if (categoryTests.length === 0) return null;
          
          const categoryLabels = {
            CBC: userType === 'family' ? 'Blood Count Tests' : 'Complete Blood Count',
            BMP: userType === 'family' ? 'Kidney & Body Chemistry' : 'Basic Metabolic Panel',
            Cardiac: userType === 'family' ? 'Heart Health Markers' : 'Cardiac Markers',
            Metabolic: userType === 'family' ? 'Body Function Tests' : 'Metabolic Markers'
          };
          
          return (
            <div key={category}>
              <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                {category === 'Cardiac' && <AlertTriangle className="h-5 w-5 text-[var(--medical-error)]" />}
                {categoryLabels[category as keyof typeof categoryLabels]}
              </h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {categoryTests.map((test, index) => {
                  const chartData = generateLabData(test.value, test.value * 0.15, test.trend, selectedPeriod);
                  
                  return (
                    <Card key={index} className={`p-6 border-2 ${getStatusColor(test.status)}`}>
                      {/* Header */}
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="font-semibold text-lg text-foreground">
                            {userType === 'family' ? test.familyLabel : test.name}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {userType === 'family' ? test.familyExplanation : `Normal: ${test.normalMin}-${test.normalMax} ${test.unit}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {getTrendIcon(test.trend)}
                          <Badge variant={test.status === 'critical' ? 'destructive' : test.status === 'caution' ? 'outline' : 'secondary'}>
                            {test.status.toUpperCase()}
                          </Badge>
                        </div>
                      </div>

                      {/* Current Value */}
                      <div className="mb-4">
                        <div className="flex items-baseline gap-2">
                          <span className="text-3xl font-bold text-foreground">
                            {test.value}
                          </span>
                          <span className="text-lg text-muted-foreground">
                            {test.unit}
                          </span>
                        </div>
                      </div>

                      {/* Simplified Chart */}
                      <div className="h-32 mb-4">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={chartData} margin={{ top: 10, right: 10, left: 20, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="2 2" stroke="var(--border)" strokeOpacity={0.3} />
                            <XAxis 
                              dataKey="time" 
                              tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                              tickFormatter={(value, index) => index % 3 === 0 ? value.replace(' ago', '') : ''}
                            />
                            <YAxis 
                              tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                              domain={['dataMin - 10%', 'dataMax + 10%']}
                              width={40}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            {/* Normal range indicators */}
                            <ReferenceLine 
                              y={test.normalMin} 
                              stroke="var(--medical-warning)" 
                              strokeDasharray="2 2" 
                              strokeOpacity={0.5}
                            />
                            <ReferenceLine 
                              y={test.normalMax} 
                              stroke="var(--medical-warning)" 
                              strokeDasharray="2 2" 
                              strokeOpacity={0.5}
                            />
                            <Line 
                              type="linear" 
                              dataKey="value" 
                              stroke={test.color}
                              strokeWidth={2}
                              dot={{ fill: test.color, strokeWidth: 0, r: 3 }}
                              activeDot={{ r: 5, fill: test.color }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Clinical Note */}
                      <div className="border-t border-border pt-3">
                        <p className="text-sm text-foreground font-medium">
                          {test.clinicalNote}
                        </p>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}