import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Area, AreaChart } from 'recharts';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { useState } from 'react';

interface TrendChartProps {
  userType: 'physician' | 'nurse' | 'family';
}

export function TrendChart({ userType }: TrendChartProps) {
  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h' | '72h'>('6h');
  const [selectedMetric, setSelectedMetric] = useState('heartRate');

  // Mock data for different time ranges
  const generateData = (hours: number) => {
    const data = [];
    const now = new Date();
    const interval = hours <= 1 ? 5 : hours <= 6 ? 15 : hours <= 24 ? 60 : 240; // minutes
    const points = Math.floor((hours * 60) / interval);

    for (let i = points; i >= 0; i--) {
      const time = new Date(now.getTime() - (i * interval * 60000));
      const timeStr = time.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      });

      data.push({
        time: timeStr,
        heartRate: 75 + Math.sin(i * 0.1) * 8 + Math.random() * 6,
        map: 85 + Math.sin(i * 0.05) * 10 + Math.random() * 8,
        spo2: 96 + Math.sin(i * 0.02) * 2 + Math.random() * 2,
        temp_c: 37.1 + Math.sin(i * 0.03) * 0.6 + Math.random() * 0.4,
        respiratory_rate: 16 + Math.sin(i * 0.08) * 3 + Math.random() * 2
      });
    }
    return data;
  };

  const data = generateData(timeRange === '1h' ? 1 : timeRange === '6h' ? 6 : timeRange === '24h' ? 24 : 72);

  const metrics = {
    heartRate: {
      label: 'Heart Rate',
      familyLabel: 'Heart Beat',
      color: '#22c55e',
      normalMin: 60,
      normalMax: 100,
      unit: 'bpm',
      vital_category: 'heart_rate'
    },
    map: {
      label: 'Mean Arterial Pressure',
      familyLabel: 'Blood Pressure',
      color: '#ef4444',
      normalMin: 65,
      normalMax: 110,
      unit: 'mmHg',
      vital_category: 'map'
    },
    spo2: {
      label: 'Oxygen Saturation',
      familyLabel: 'Oxygen Level',
      color: '#3b82f6',
      normalMin: 95,
      normalMax: 100,
      unit: '%',
      vital_category: 'spo2'
    },
    temp_c: {
      label: 'Temperature',
      familyLabel: 'Body Temperature',
      color: '#f59e0b',
      normalMin: 36.0,
      normalMax: 37.5,
      unit: '°C',
      vital_category: 'temp_c'
    },
    respiratory_rate: {
      label: 'Respiratory Rate',
      familyLabel: 'Breathing Rate',
      color: '#8b5cf6',
      normalMin: 12,
      normalMax: 20,
      unit: 'breaths/min',
      vital_category: 'respiratory_rate'
    }
  };

  const currentMetric = metrics[selectedMetric as keyof typeof metrics];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-300 rounded shadow-lg">
          <p className="font-medium">{`Time: ${label}`}</p>
          <p className="text-blue-600">
            {`${currentMetric.label}: ${payload[0].value.toFixed(1)} ${currentMetric.unit}`}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h2 className="text-2xl font-semibold">
          {userType === 'family' ? 'Health Trends' : 'Patient Trends'}
        </h2>
        
        <div className="flex gap-2 flex-wrap">
          {/* Time Range Buttons */}
          <div className="flex gap-1">
            {(['1h', '6h', '24h', '72h'] as const).map((range) => (
              <Button
                key={range}
                size="sm"
                variant={timeRange === range ? "default" : "outline"}
                onClick={() => setTimeRange(range)}
              >
                {range}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Metric Selection */}
      <div className="flex gap-2 flex-wrap">
        {Object.entries(metrics).map(([key, metric]) => (
          <Button
            key={key}
            size="sm"
            variant={selectedMetric === key ? "default" : "outline"}
            onClick={() => setSelectedMetric(key)}
          >
            {userType === 'family' ? metric.familyLabel : metric.label}
          </Button>
        ))}
      </div>

      {/* Chart */}
      <Card className="p-4">
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={currentMetric.color} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={currentMetric.color} stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis 
                dataKey="time" 
                stroke="#64748b"
                fontSize={12}
                tick={{ fontSize: 12 }}
                label={{ value: 'Time', position: 'insideBottom', offset: -5, style: { textAnchor: 'middle', fontSize: '12px', fill: '#64748b' } }}
              />
              <YAxis 
                stroke="#64748b"
                fontSize={12}
                domain={['dataMin - 5', 'dataMax + 5']}
                tick={{ fontSize: 12 }}
                label={{ value: `${currentMetric.label} (${currentMetric.unit})`, angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: '12px', fill: '#64748b' } }}
              />
              <Tooltip content={<CustomTooltip />} />
              
              {/* Normal Range Bands */}
              <ReferenceLine 
                y={currentMetric.normalMin} 
                stroke="#22c55e" 
                strokeDasharray="5 5" 
                strokeOpacity={0.7}
                label={{ value: "Normal Min", position: "left" }}
              />
              <ReferenceLine 
                y={currentMetric.normalMax} 
                stroke="#22c55e" 
                strokeDasharray="5 5" 
                strokeOpacity={0.7}
                label={{ value: "Normal Max", position: "left" }}
              />
              
              <Area
                type="linear"
                dataKey={selectedMetric}
                stroke={currentMetric.color}
                strokeWidth={3}
                fill="url(#colorGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        
        {/* Chart Legend */}
        <div className="mt-4 flex items-center justify-between text-sm">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div 
                className="w-4 h-4 rounded" 
                style={{ backgroundColor: currentMetric.color }}
              ></div>
              <span>Current Value</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 bg-green-500 opacity-70"></div>
              <span>Normal Range</span>
            </div>
          </div>
          <div className="text-gray-500">
            Last updated: {new Date().toLocaleTimeString()}
          </div>
        </div>

        {/* Family-friendly explanation */}
        {userType === 'family' && (
          <div className="mt-3 p-3 bg-blue-50 rounded text-sm">
            <p><strong>What this chart shows:</strong> This graph shows how {currentMetric.familyLabel.toLowerCase()} has changed over time. The green dotted lines show the normal range. Points within this range are good.</p>
          </div>
        )}
      </Card>
    </div>
  );
}