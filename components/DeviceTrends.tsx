import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, BarChart, Bar } from 'recharts';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { useState } from 'react';
import { Activity, Zap, Settings, TrendingUp } from 'lucide-react';

interface DeviceTrendsProps {
  userType: 'physician' | 'nurse' | 'family';
}

export function DeviceTrends({ userType }: DeviceTrendsProps) {
  const [selectedDevice, setSelectedDevice] = useState<'ventilator' | 'oxygen' | 'pressors'>('ventilator');

  // Generate mock data for different devices over 12 hours
  const generateVentilatorData = () => {
    const data = [];
    const now = new Date();
    
    for (let i = 12; i >= 0; i--) {
      const time = new Date(now.getTime() - (i * 60 * 60000));
      const timeStr = time.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      });

      data.push({
        time: timeStr,
        peep: 8 + Math.sin(i * 0.3) * 2 + Math.random() * 1,
        fio2: 55 + Math.sin(i * 0.2) * 10 + Math.random() * 5,
        tidalVolume: 480 + Math.sin(i * 0.1) * 30 + Math.random() * 20,
        respiratoryRate: 18 + Math.sin(i * 0.4) * 4 + Math.random() * 2,
        inspiratoryPressure: 22 + Math.sin(i * 0.2) * 5 + Math.random() * 3,
        mode: i % 8 < 3 ? 'AC/VC' : i % 8 < 5 ? 'PRVC' : i % 8 < 7 ? 'SIMV' : 'PSV'
      });
    }
    return data;
  };

  const generateOxygenData = () => {
    const data = [];
    const now = new Date();
    
    for (let i = 12; i >= 0; i--) {
      const time = new Date(now.getTime() - (i * 60 * 60000));
      const timeStr = time.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      });

      data.push({
        time: timeStr,
        flowRate: 6 + Math.sin(i * 0.2) * 2 + Math.random() * 1,
        fio2: 45 + Math.sin(i * 0.3) * 15 + Math.random() * 5,
        deliveryMethod: i % 8 < 6 ? 'Ventilator' : i % 8 < 7 ? 'High Flow NC' : 'Face Mask'
      });
    }
    return data;
  };

  const generatePressorData = () => {
    const data = [];
    const now = new Date();
    
    for (let i = 12; i >= 0; i--) {
      const time = new Date(now.getTime() - (i * 60 * 60000));
      const timeStr = time.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      });

      data.push({
        time: timeStr,
        norepinephrine: 0.12 + Math.sin(i * 0.2) * 0.05 + Math.random() * 0.02,
        vasopressin: i % 4 < 3 ? 2.4 + Math.random() * 0.4 : 0,
        phenylephrine: i % 6 < 2 ? 50 + Math.random() * 20 : 0
      });
    }
    return data;
  };

  const ventilatorData = generateVentilatorData();
  const oxygenData = generateOxygenData();
  const pressorData = generatePressorData();

  const currentVentSettings = {
    mode: 'PRVC (Pressure-Regulated Volume Control)',
    tidalVolume: '500 mL',
    respiratoryRate: '18 /min',
    peep: '8 cmH2O',
    fio2: '50%',
    inspiratoryPressure: '22 cmH2O',
    iTime: '1.0 sec',
    flowPattern: 'Decelerating'
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-300 rounded shadow-lg">
          <p className="font-medium">{`Time: ${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {`${entry.name}: ${entry.value.toFixed(1)} ${entry.name === 'fio2' ? '%' : entry.name === 'peep' || entry.name === 'inspiratoryPressure' ? 'cmH2O' : entry.name === 'tidalVolume' ? 'mL' : entry.name === 'flowRate' ? 'L/min' : entry.name.includes('epinephrine') ? 'mcg/kg/min' : entry.name === 'vasopressin' ? 'units/hr' : '/min'}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <Activity className="h-6 w-6" />
          {userType === 'family' ? 'Medical Equipment Status' : 'Device Monitoring'}
        </h2>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={selectedDevice === 'ventilator' ? "default" : "outline"}
            onClick={() => setSelectedDevice('ventilator')}
          >
            Ventilator
          </Button>
          <Button
            size="sm"
            variant={selectedDevice === 'oxygen' ? "default" : "outline"}
            onClick={() => setSelectedDevice('oxygen')}
          >
            Oxygen
          </Button>
          <Button
            size="sm"
            variant={selectedDevice === 'pressors' ? "default" : "outline"}
            onClick={() => setSelectedDevice('pressors')}
          >
            Pressors
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Current Settings */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Current Settings
          </h3>
          
          {selectedDevice === 'ventilator' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                <span className="text-sm font-medium">Mode:</span>
                <Badge variant="secondary">{currentVentSettings.mode}</Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Tidal Volume:</span>
                  <span className="font-medium">{currentVentSettings.tidalVolume}</span>
                </div>
                <div className="flex justify-between">
                  <span>Rate:</span>
                  <span className="font-medium">{currentVentSettings.respiratoryRate}</span>
                </div>
                <div className="flex justify-between">
                  <span>PEEP:</span>
                  <span className="font-medium">{currentVentSettings.peep}</span>
                </div>
                <div className="flex justify-between">
                  <span>FiO2:</span>
                  <span className="font-medium">{currentVentSettings.fio2}</span>
                </div>
                <div className="flex justify-between">
                  <span>Insp. Pressure:</span>
                  <span className="font-medium">{currentVentSettings.inspiratoryPressure}</span>
                </div>
              </div>
            </div>
          )}

          {selectedDevice === 'oxygen' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                <span className="text-sm font-medium">Method:</span>
                <Badge variant="secondary">Mechanical Ventilation</Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Flow Rate:</span>
                  <span className="font-medium">6.2 L/min</span>
                </div>
                <div className="flex justify-between">
                  <span>FiO2:</span>
                  <span className="font-medium">50%</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery:</span>
                  <span className="font-medium">Via Ventilator</span>
                </div>
              </div>
            </div>
          )}

          {selectedDevice === 'pressors' && (
            <div className="space-y-3">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Norepinephrine:</span>
                  <span className="font-medium text-red-600">0.12 mcg/kg/min</span>
                </div>
                <div className="flex justify-between">
                  <span>Vasopressin:</span>
                  <span className="font-medium text-red-600">2.4 units/hr</span>
                </div>
                <div className="flex justify-between">
                  <span>Phenylephrine:</span>
                  <span className="font-medium text-gray-500">OFF</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Agents:</span>
                  <span className="font-medium">2 Active</span>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Trend Chart */}
        <Card className="p-4 lg:col-span-2">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            12-Hour Trends
          </h3>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              {selectedDevice === 'ventilator' && (
                <LineChart data={ventilatorData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="time" 
                    stroke="#64748b"
                    fontSize={11}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis 
                    stroke="#64748b"
                    fontSize={11}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="linear"
                    dataKey="peep"
                    stroke="#ef4444"
                    strokeWidth={2}
                    name="PEEP"
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="linear"
                    dataKey="fio2"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    name="FiO2"
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="linear"
                    dataKey="tidalVolume"
                    stroke="#22c55e"
                    strokeWidth={2}
                    name="Tidal Volume"
                    dot={{ r: 3 }}
                  />
                </LineChart>
              )}
              
              {selectedDevice === 'oxygen' && (
                <LineChart data={oxygenData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="time" 
                    stroke="#64748b"
                    fontSize={11}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis 
                    stroke="#64748b"
                    fontSize={11}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="linear"
                    dataKey="flowRate"
                    stroke="#06b6d4"
                    strokeWidth={2}
                    name="Flow Rate"
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="linear"
                    dataKey="fio2"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    name="FiO2"
                    dot={{ r: 3 }}
                  />
                </LineChart>
              )}
              
              {selectedDevice === 'pressors' && (
                <LineChart data={pressorData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="time" 
                    stroke="#64748b"
                    fontSize={11}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis 
                    stroke="#64748b"
                    fontSize={11}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="linear"
                    dataKey="norepinephrine"
                    stroke="#ef4444"
                    strokeWidth={2}
                    name="Norepinephrine"
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="linear"
                    dataKey="vasopressin"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    name="Vasopressin"
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="linear"
                    dataKey="phenylephrine"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    name="Phenylephrine"
                    dot={{ r: 3 }}
                  />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="mt-4 flex flex-wrap gap-4 text-xs">
            {selectedDevice === 'ventilator' && (
              <>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-red-500 rounded"></div>
                  <span>PEEP (cmH2O)</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-blue-500 rounded"></div>
                  <span>FiO2 (%)</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-green-500 rounded"></div>
                  <span>Tidal Volume (mL)</span>
                </div>
              </>
            )}
            {selectedDevice === 'oxygen' && (
              <>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-cyan-500 rounded"></div>
                  <span>Flow Rate (L/min)</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-purple-500 rounded"></div>
                  <span>FiO2 (%)</span>
                </div>
              </>
            )}
            {selectedDevice === 'pressors' && (
              <>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-red-500 rounded"></div>
                  <span>Norepinephrine</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                  <span>Vasopressin</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-purple-500 rounded"></div>
                  <span>Phenylephrine</span>
                </div>
              </>
            )}
          </div>
        </Card>
      </div>

      {/* Family-friendly explanation */}
      {userType === 'family' && (
        <Card className="p-4 bg-blue-50">
          <h4 className="font-medium mb-2">What this shows:</h4>
          {selectedDevice === 'ventilator' && (
            <p className="text-sm text-gray-700">
              The breathing machine (ventilator) is helping your loved one breathe. We track settings like 
              oxygen levels, pressure, and breathing volume to ensure optimal support. The medical team 
              adjusts these settings as needed for recovery.
            </p>
          )}
          {selectedDevice === 'oxygen' && (
            <p className="text-sm text-gray-700">
              This shows how much oxygen support is being provided. We monitor oxygen concentration and 
              flow rates to ensure adequate oxygen delivery while working toward weaning off support as 
              recovery progresses.
            </p>
          )}
          {selectedDevice === 'pressors' && (
            <p className="text-sm text-gray-700">
              These are medications that help support blood pressure and circulation. The medical team 
              carefully monitors and adjusts these medications to maintain stable blood pressure and 
              organ function during recovery.
            </p>
          )}
        </Card>
      )}
    </div>
  );
}