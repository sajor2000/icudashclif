import { useState } from "react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { TrendIndicator } from "./TrendIndicator";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, ReferenceLine, Tooltip } from 'recharts';
import { Activity, Heart, Thermometer, Wind, Clock } from 'lucide-react';

interface VitalSignsProps {
  userType: 'physician' | 'nurse' | 'family';
}

interface VitalSign {
  vital_category: string;
  vital_value: number;
  reference_unit: string;
  normalMin: number;
  normalMax: number;
  status: 'normal' | 'caution' | 'critical';
  trend: 'up' | 'down' | 'stable' | 'unstable';
  change: string;
  lastUpdated: string;
  familyLabel?: string;
  familyExplanation?: string;
  meas_site_name?: string;
  icon?: any;
  color: string;
  chartType: 'line' | 'bar';
}

type TimePeriod = '6h' | '12h' | '24h';

// Generate realistic vital signs data for different time periods
const generateVitalData = (baseValue: number, variance: number, timePeriod: TimePeriod) => {
  const points = timePeriod === '6h' ? 24 : timePeriod === '12h' ? 48 : 96; // 15min intervals for 6h, etc.
  const data = [];
  
  for (let i = 0; i < points; i++) {
    const timeAgo = timePeriod === '6h' ? (6 * 60 - i * 15) : 
                   timePeriod === '12h' ? (12 * 60 - i * 15) : 
                   (24 * 60 - i * 15);
    
    const hours = Math.floor(timeAgo / 60);
    const minutes = timeAgo % 60;
    const timeLabel = hours > 0 ? `${hours}h${minutes > 0 ? `${minutes}m` : ''}` : `${minutes}m`;
    
    // Add some realistic variation and trends
    const randomFactor = (Math.random() - 0.5) * variance;
    const trendFactor = i * 0.02 * (Math.random() - 0.5); // Slight long-term trend
    const value = Math.max(0, baseValue + randomFactor + trendFactor);
    
    data.unshift({
      time: timeLabel,
      value: parseFloat(value.toFixed(1)),
      timestamp: Date.now() - timeAgo * 60 * 1000
    });
  }
  
  return data;
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
        <p className="text-foreground font-medium">{`Time: ${label}`}</p>
        <p className="text-primary">
          {`Value: ${payload[0].value}`}
        </p>
      </div>
    );
  }
  return null;
};

export function VitalSigns({ userType }: VitalSignsProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('12h');
  
  const vitals: VitalSign[] = [
    {
      vital_category: "heart_rate",
      vital_value: 78,
      reference_unit: "bpm",
      normalMin: 60,
      normalMax: 100,
      status: "normal",
      trend: "stable",
      change: "-2",
      lastUpdated: "30s ago",
      familyLabel: "Heart Beat",
      familyExplanation: "How fast the heart is beating - this is normal",
      meas_site_name: "ECG monitor",
      icon: Heart,
      color: "var(--medical-error)",
      chartType: 'line'
    },
    {
      vital_category: "map",
      vital_value: 89,
      reference_unit: "mmHg",
      normalMin: 65,
      normalMax: 110,
      status: "normal",
      trend: "stable",
      change: "+2",
      lastUpdated: "1m ago",
      familyLabel: "Blood Pressure",
      familyExplanation: "Average pressure in blood vessels - this is within normal range",
      meas_site_name: "arterial line",
      icon: Activity,
      color: "var(--chart-1)",
      chartType: 'line'
    },
    {
      vital_category: "spo2",
      vital_value: 96,
      reference_unit: "%",
      normalMin: 95,
      normalMax: 100,
      status: "normal",
      trend: "stable",
      change: "0",
      lastUpdated: "15s ago",
      familyLabel: "Oxygen Level",
      familyExplanation: "How well oxygen is getting to the body - this is good",
      meas_site_name: "pulse oximeter",
      icon: Wind,
      color: "var(--medical-info)",
      chartType: 'bar'
    },
    {
      vital_category: "respiratory_rate",
      vital_value: 16,
      reference_unit: "breaths/min",
      normalMin: 12,
      normalMax: 20,
      status: "normal",
      trend: "stable",
      change: "0",
      lastUpdated: "30s ago",
      familyLabel: "Breathing Rate",
      familyExplanation: "How many breaths per minute - this is normal",
      meas_site_name: "ventilator",
      icon: Wind,
      color: "var(--chart-2)",
      chartType: 'bar'
    },
    {
      vital_category: "temp_c",
      vital_value: 37.2,
      reference_unit: "°C",
      normalMin: 36.0,
      normalMax: 37.5,
      status: "normal",
      trend: "down",
      change: "-0.3",
      lastUpdated: "5m ago",
      familyLabel: "Body Temperature",
      familyExplanation: "Body temperature - back to normal range",
      meas_site_name: "core temp probe",
      icon: Thermometer,
      color: "var(--medical-warning)",
      chartType: 'line'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'border-[var(--medical-error)] bg-[var(--medical-error-bg)]';
      case 'caution': return 'border-[var(--medical-warning)] bg-[var(--medical-warning-bg)]';
      case 'normal': return 'border-[var(--medical-success)] bg-[var(--medical-success-bg)]';
      default: return 'border-border bg-card';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'critical': return 'destructive';
      case 'caution': return 'outline';
      case 'normal': return 'secondary';
      default: return 'outline';
    }
  };

  const timePeriods: { value: TimePeriod; label: string }[] = [
    { value: '6h', label: '6 Hours' },
    { value: '12h', label: '12 Hours' },
    { value: '24h', label: '24 Hours' }
  ];

  return (
    <div className="space-y-6">
      {/* Header with Time Period Selector */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Activity className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-semibold text-foreground">
            {userType === 'family' ? 'Health Trend Overview' : 'Vital Signs Trends'}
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

      {/* Vital Signs Grid with Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {vitals.map((vital, index) => {
          const chartData = generateVitalData(
            vital.vital_value, 
            vital.vital_value * 0.1, 
            selectedPeriod
          );
          
          const IconComponent = vital.icon;
          
          return (
            <Card key={index} className={`p-6 border-2 ${getStatusColor(vital.status)}`}>
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-background/50">
                    <IconComponent className="h-5 w-5" style={{ color: vital.color }} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-foreground">
                      {userType === 'family' ? vital.familyLabel : vital.vital_category.toUpperCase().replace('_', ' ')}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {vital.meas_site_name}
                    </p>
                  </div>
                </div>
                <Badge variant={getStatusBadge(vital.status) as any} className="text-xs">
                  {vital.status.toUpperCase()}
                </Badge>
              </div>

              {/* Current Value */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-foreground">
                    {vital.vital_value}
                  </span>
                  <span className="text-lg text-muted-foreground">
                    {vital.reference_unit}
                  </span>
                </div>
                <TrendIndicator 
                  trend={vital.trend} 
                  change={vital.change}
                  size="large"
                />
              </div>

              {/* Chart */}
              <div className="h-32 mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  {vital.chartType === 'line' ? (
                    <LineChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis 
                        dataKey="time" 
                        tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                        tickFormatter={(value, index) => index % 4 === 0 ? value : ''}
                      />
                      <YAxis 
                        tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                        domain={['dataMin - 5', 'dataMax + 5']}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <ReferenceLine 
                        y={vital.normalMin} 
                        stroke="var(--medical-warning)" 
                        strokeDasharray="2 2" 
                        strokeOpacity={0.6}
                      />
                      <ReferenceLine 
                        y={vital.normalMax} 
                        stroke="var(--medical-warning)" 
                        strokeDasharray="2 2" 
                        strokeOpacity={0.6}
                      />
                      <Line 
                        type="linear" 
                        dataKey="value" 
                        stroke={vital.color}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4, fill: vital.color }}
                      />
                    </LineChart>
                  ) : (
                    <BarChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis 
                        dataKey="time" 
                        tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                        tickFormatter={(value, index) => index % 6 === 0 ? value : ''}
                      />
                      <YAxis 
                        tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                        domain={['dataMin - 2', 'dataMax + 2']}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <ReferenceLine 
                        y={vital.normalMin} 
                        stroke="var(--medical-warning)" 
                        strokeDasharray="2 2" 
                        strokeOpacity={0.6}
                      />
                      <ReferenceLine 
                        y={vital.normalMax} 
                        stroke="var(--medical-warning)" 
                        strokeDasharray="2 2" 
                        strokeOpacity={0.6}
                      />
                      <Bar 
                        dataKey="value" 
                        fill={vital.color}
                        fillOpacity={0.8}
                        radius={[1, 1, 0, 0]}
                      />
                    </BarChart>
                  )}
                </ResponsiveContainer>
              </div>

              {/* Additional Info */}
              <div className="border-t border-border pt-3 space-y-2">
                {userType === 'physician' && (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Normal Range:</span>
                      <span className="text-foreground font-medium">
                        {vital.normalMin}-{vital.normalMax} {vital.reference_unit}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Change:</span>
                      <span className="text-foreground font-medium">
                        {vital.change} {vital.reference_unit}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Updated {vital.lastUpdated}
                    </div>
                  </>
                )}

                {userType === 'nurse' && (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Normal:</span>
                      <span className="text-foreground font-medium">
                        {vital.normalMin}-{vital.normalMax}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Updated {vital.lastUpdated}
                    </div>
                  </>
                )}

                {userType === 'family' && vital.familyExplanation && (
                  <div className="text-sm text-muted-foreground p-3 bg-accent rounded-lg border border-border">
                    {vital.familyExplanation}
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}