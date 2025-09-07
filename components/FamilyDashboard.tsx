import { useState, useEffect } from 'react';
import { PatientInfo } from './PatientInfo';
import { TrendTile } from './TrendTile';
import { VitalSigns } from './VitalSigns';
import { ThemeToggle } from './ThemeToggle';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Progress } from './ui/progress';
import { ArrowLeft, Heart, Phone, MessageCircle, Calendar, Clock, Users, HelpCircle, Activity, TrendingUp, TrendingDown, Smile, Sun, Wind, Syringe } from 'lucide-react';

export function FamilyDashboard() {
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Generate sample trend data for family-friendly visualization
  const generateFamilyTrendData = (baseValue: number, variance: number, isImproving: boolean = true, points: number = 8) => {
    const data = [];
    const now = new Date();
    for (let i = points - 1; i >= 0; i--) {
      const time = new Date(now.getTime() - (i * 60 * 60000)); // 1 hour intervals
      const trend = isImproving ? (points - i) * 0.1 : -(points - i) * 0.1;
      data.push({
        time: time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
        value: baseValue + trend + (Math.sin(i * 0.5) * variance) + (Math.random() - 0.5) * variance * 0.3
      });
    }
    return data;
  };

  const recoveryMilestones = [
    { milestone: "Surgery Completed Successfully", completed: true, date: "Sept 3", description: "Heart surgery went very well" },
    { milestone: "Stable and Comfortable", completed: true, date: "Sept 3", description: "Settled into ICU care" },
    { milestone: "Breathing Getting Stronger", completed: true, date: "Sept 5", description: "Less help needed from breathing machine" },
    { milestone: "More Alert and Responsive", completed: false, expected: "Sept 7-8", description: "Waking up more, following commands" },
    { milestone: "Sitting Up and Moving", completed: false, expected: "Sept 8-10", description: "Physical therapy and mobility" },
    { milestone: "Ready for Recovery Room", completed: false, expected: "Sept 10-12", description: "Moving out of intensive care" }
  ];

  const completedMilestones = recoveryMilestones.filter(m => m.completed).length;
  const totalMilestones = recoveryMilestones.length;
  const progressPercentage = (completedMilestones / totalMilestones) * 100;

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
              <Heart className="h-7 w-7 text-primary" />
              <h1 className="text-3xl font-bold text-foreground">CLIF Family Dashboard</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Updated</div>
              <div className="text-lg font-mono text-primary">{currentTime}</div>
            </div>
          </div>
        </div>
        
        <PatientInfo userType="family" />
      </div>

      <div className="space-y-8">


        {/* Enhanced Vital Signs with Trend Charts */}
        <VitalSigns userType="family" />

        {/* Important Lab Results - Simplified */}
        <div>
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <Activity className="h-6 w-6 text-primary" />
            Blood Test Results
          </h2>
          
          {/* Blood Count Tests */}
          <div className="mb-6">
            <h3 className="text-lg font-medium mb-3 text-primary">Blood Count & Strength</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <TrendTile
                title="Blood Strength"
                subtitle="Red blood cells (Hemoglobin)"
                currentValue={9.8}
                unit="g/dL"
                trend="up"
                trendPercentage={8.9}
                status="caution"
                data={generateFamilyTrendData(9.8, 0.8, true)}
                color="var(--medical-error)"
                size="medium"
                clinicalNote="Blood levels improving after surgery! 🩸"
                showRange={false}
              />
              <TrendTile
                title="Blood Thickness"
                subtitle="Percentage of red cells"
                currentValue={29.4}
                unit="%"
                trend="up"
                trendPercentage={6.5}
                status="caution"
                data={generateFamilyTrendData(29.4, 2, true)}
                color="var(--medical-error)"
                size="medium"
                clinicalNote="Getting better along with blood strength! 💪"
                showRange={false}
              />
              <TrendTile
                title="Infection Fighters"
                subtitle="White blood cells"
                currentValue={12.8}
                unit="K/μL"
                trend="down"
                trendPercentage={-15.2}
                status="caution"
                data={generateFamilyTrendData(12.8, 2, true)}
                color="var(--medical-warning)"
                size="medium"
                clinicalNote="Body fighting infection well! Going down is good 🛡️"
                showRange={false}
              />
              <TrendTile
                title="Clotting Helpers"
                subtitle="Platelets for bleeding control"
                currentValue={285}
                unit="K/μL"
                trend="stable"
                trendPercentage={2.1}
                status="normal"
                data={generateFamilyTrendData(285, 20, true)}
                color="var(--medical-success)"
                size="medium"
                clinicalNote="Perfect levels - blood clots normally! ✅"
                showRange={false}
              />
            </div>
          </div>

          {/* Body Function Tests */}
          <div className="mb-6">
            <h3 className="text-lg font-medium mb-3 text-primary">Organ Function Tests</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <TrendTile
                title="Kidney Function"
                subtitle="How kidneys clean blood"
                currentValue={1.4}
                unit="mg/dL"
                trend="down"
                trendPercentage={-12.5}
                status="caution"
                data={generateFamilyTrendData(1.4, 0.2, true)}
                color="#f97316"
                size="medium"
                clinicalNote="Kidneys are getting stronger! 💪"
                showRange={false}
              />
              <TrendTile
                title="Body Salts"
                subtitle="Potassium balance"
                currentValue={3.8}
                unit="mmol/L"
                trend="up"
                trendPercentage={11.8}
                status="normal"
                data={generateFamilyTrendData(3.8, 0.3, true)}
                color="#0d9488"
                size="medium"
                clinicalNote="Perfect balance of body salts! ⚖️"
                showRange={false}
              />
              <TrendTile
                title="Blood Sugar"
                subtitle="Energy levels in blood"
                currentValue={145}
                unit="mg/dL"
                trend="down"
                trendPercentage={-8.2}
                status="caution"
                data={generateFamilyTrendData(145, 12, true)}
                color="#f59e0b"
                size="medium"
                clinicalNote="Getting better - body managing sugar well! 🍯"
                showRange={false}
              />
              <TrendTile
                title="Liver Health"
                subtitle="How liver is working"
                currentValue={38}
                unit="U/L"
                trend="down"
                trendPercentage={-20.8}
                status="normal"
                data={generateFamilyTrendData(38, 5, true)}
                color="#8b5cf6"
                size="medium"
                clinicalNote="Liver working perfectly! 🫀"
                showRange={false}
              />
            </div>
          </div>

          {/* Heart Recovery Tests */}
          <div className="mb-4">
            <h3 className="text-lg font-medium mb-3 text-purple-700">Heart Recovery Markers</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TrendTile
                title="Heart Muscle Health"
                subtitle="Shows heart recovery progress"
                currentValue={0.24}
                unit="ng/mL"
                trend="down"
                trendPercentage={-58.6}
                status="caution"
                data={generateFamilyTrendData(0.24, 0.08, true)}
                color="#ef4444"
                size="large"
                clinicalNote="Heart is healing amazingly well! Numbers much better ❤️‍🩹"
                showRange={false}
              />
              <TrendTile
                title="Body Energy Level"
                subtitle="How well body is working"
                currentValue={2.1}
                unit="mmol/L"
                trend="down"
                trendPercentage={-25.8}
                status="caution"
                data={generateFamilyTrendData(2.1, 0.6, true)}
                color="#7c2d12"
                size="large"
                clinicalNote="Body working much better! Energy improving! ⚡"
                showRange={false}
              />
            </div>
          </div>
        </div>

        {/* Breathing Support - Dynamic Based on Device */}
        <div>
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <Wind className="h-6 w-6 text-blue-600" />
            Breathing Support - Breathing Machine
          </h2>
          
          {/* Current Device Status */}
          <Card className="mb-4 p-4 bg-blue-50 border-2 border-blue-200">
            <div className="flex items-center gap-3 mb-3">
              <Wind className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-blue-900">John's Current Breathing Help</h3>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="text-center p-3 bg-white rounded-lg border border-blue-300">
                <div className="font-semibold text-blue-600">🏥 Breathing Machine</div>
                <div className="text-xs text-gray-600">Full support while healing</div>
              </div>
              <div className="text-center p-3 bg-green-100 rounded-lg border border-green-300">
                <div className="font-semibold text-green-600">✅ Getting Better</div>
                <div className="text-xs text-gray-600">Machine doing less work</div>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <TrendTile
              title="Extra Oxygen"
              subtitle="Oxygen above normal air"
              currentValue={50}
              unit="%"
              trend="down"
              trendPercentage={-16.7}
              status="normal"
              data={generateFamilyTrendData(50, 6, true)}
              color="#3b82f6"
              size="medium"
              clinicalNote="Getting less extra oxygen - lungs improving! 🫁"
              showRange={false}
            />
            <TrendTile
              title="Breathing Rate"
              subtitle="Breaths per minute"
              currentValue={18}
              unit="/min"
              trend="stable"
              trendPercentage={0}
              status="normal"
              data={generateFamilyTrendData(18, 2, true)}
              color="#1d4ed8"
              size="medium"
              clinicalNote="Breathing at a comfortable pace 😮‍💨"
              showRange={false}
            />
            <TrendTile
              title="Breath Size"
              subtitle="Air amount per breath"
              currentValue={485}
              unit="mL"
              trend="stable"
              trendPercentage={-3.0}
              status="normal"
              data={generateFamilyTrendData(485, 25, true)}
              color="#1e40af"
              size="medium"
              clinicalNote="Perfect amount of air with each breath 💨"
              showRange={false}
            />
            <TrendTile
              title="Gentle Pressure"
              subtitle="Support to keep lungs open"
              currentValue={8}
              unit="cmH2O"
              trend="down"
              trendPercentage={-20.0}
              status="normal"
              data={generateFamilyTrendData(8, 1.5, true)}
              color="#1e3a8a"
              size="medium"
              clinicalNote="Less pressure needed - lungs getting stronger! 💪"
              showRange={false}
            />
          </div>

          {/* Breathing Machine Explanation */}
          <Card className="mt-4 p-6 bg-blue-50 border-2 border-blue-200">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-600 rounded-full">
                <Wind className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-blue-900 mb-3">About John's Breathing Machine 🫁</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <p><strong>What it is:</strong> John is on a "breathing machine" (ventilator) that breathes for him while his body heals from heart surgery. This is completely normal and expected.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <p><strong>Great progress:</strong> The machine is doing less work because John's lungs are getting stronger! We've reduced oxygen from 60% to 50% and lowered the pressure.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                    <p><strong>What's next:</strong> Soon we'll try "breathing trials" where John practices breathing more on his own while the machine provides backup support.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                    <p><strong>Timeline:</strong> Most heart surgery patients move to simpler breathing support in 2-4 days. John is right on track! 🎯</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Breathing Progress Visualization */}
          <Card className="mt-4 p-6 bg-green-50 border-2 border-green-200">
            <h3 className="text-lg font-semibold text-green-900 mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Breathing Recovery Steps
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-white rounded-lg border border-green-300">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2 text-white font-bold">✓</div>
                <h4 className="font-semibold text-green-800">Surgery Recovery</h4>
                <p className="text-sm text-green-700">Full breathing support after heart surgery</p>
                <div className="text-xs text-green-600 mt-1">✅ Completed</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg border border-green-300">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2 text-white font-bold">✓</div>
                <h4 className="font-semibold text-green-800">Stable Support</h4>
                <p className="text-sm text-green-700">Machine doing most of the breathing work</p>
                <div className="text-xs text-green-600 mt-1">✅ Completed</div>
              </div>
              <div className="text-center p-4 bg-blue-100 rounded-lg border border-blue-300">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-2 text-white font-bold">3</div>
                <h4 className="font-semibold text-blue-800">Reducing Support</h4>
                <p className="text-sm text-blue-700">Less oxygen and pressure needed</p>
                <div className="text-xs text-blue-600 mt-1">🔄 In Progress</div>
              </div>
              <div className="text-center p-4 bg-gray-100 rounded-lg border border-gray-300">
                <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center mx-auto mb-2 text-white font-bold">4</div>
                <h4 className="font-semibold text-gray-700">Independent Breathing</h4>
                <p className="text-sm text-gray-600">Breathing completely on his own</p>
                <div className="text-xs text-gray-500 mt-1">⏳ Coming Soon</div>
              </div>
            </div>
          </Card>
        </div>

        {/* Medications - Family Friendly */}
        <div>
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <Syringe className="h-6 w-6 text-purple-600" />
            Medications Helping John
          </h2>
          
          {/* Medication Status */}
          <Card className="mb-4 p-6 bg-purple-50 border-2 border-purple-200">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-purple-600 rounded-full">
                <Syringe className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-purple-900 mb-3">Current Medications 💊</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                    <p><strong>Blood Pressure Support:</strong> John is getting a small amount of medicine (norepinephrine) to help his blood pressure stay strong while his heart heals. We're slowly giving him less as he gets better! ❤️</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <p><strong>Comfort Medicine:</strong> We're giving John medicine (propofol) to keep him comfortable and relaxed while on the breathing machine. This helps him rest and heal better. 😴</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <p><strong>Pain Control:</strong> A small amount of pain medicine (fentanyl) makes sure John is comfortable. We're slowly reducing this as he heals and needs less support. 🤗</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                    <p><strong>Blood Sugar Control:</strong> After surgery, the body sometimes needs help managing blood sugar. A small insulin drip keeps John's energy levels just right. 🍯</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Medication Trends */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TrendTile
              title="Blood Pressure Help"
              subtitle="Medicine keeping blood pressure strong"
              currentValue={0.12}
              unit="dose"
              trend="down"
              trendPercentage={-20.0}
              status="caution"
              data={generateFamilyTrendData(0.12, 0.02, true)}
              color="#dc2626"
              size="medium"
              clinicalNote="Great news! Needing less help - heart getting stronger! ❤️"
              showRange={false}
            />
            <TrendTile
              title="Comfort Medicine"
              subtitle="Helping John stay relaxed"
              currentValue={35}
              unit="dose"
              trend="down"
              trendPercentage={-18.6}
              status="normal"
              data={generateFamilyTrendData(35, 6, true)}
              color="#7c3aed"
              size="medium"
              clinicalNote="Slowly reducing as John gets ready to wake up! 😊"
              showRange={false}
            />
            <TrendTile
              title="Pain Control"
              subtitle="Making sure John is comfortable"
              currentValue={0.9}
              unit="dose"
              trend="down"
              trendPercentage={-25.0}
              status="normal"
              data={generateFamilyTrendData(0.9, 0.15, true)}
              color="#8b5cf6"
              size="medium"
              clinicalNote="Less pain medicine needed - healing well! 🌟"
              showRange={false}
            />
            <TrendTile
              title="Blood Sugar Help"
              subtitle="Keeping energy levels perfect"
              currentValue={3.0}
              unit="dose"
              trend="up"
              trendPercentage={20.0}
              status="normal"
              data={generateFamilyTrendData(3.0, 0.5, true)}
              color="#f59e0b"
              size="medium"
              clinicalNote="Body managing blood sugar better each day! 🎯"
              showRange={false}
            />
          </div>

          {/* Future Medication Plan */}
          <Card className="mt-4 p-4 bg-green-50 border-2 border-green-200">
            <h3 className="text-lg font-semibold text-green-900 mb-3 flex items-center gap-2">
              <TrendingDown className="h-5 w-5" />
              What's Next with Medications
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="text-center p-4 bg-white rounded-lg border border-green-300">
                <div className="font-semibold text-green-800 mb-2">🎯 Goal: Less Medicine</div>
                <p className="text-xs text-gray-700">As John heals, he'll need less and less support medicine</p>
              </div>
              <div className="text-center p-4 bg-white rounded-lg border border-blue-300">
                <div className="font-semibold text-blue-800 mb-2">🌅 Wake Up Gradually</div>
                <p className="text-xs text-gray-700">Comfort medicine will be slowly reduced so John can wake up</p>
              </div>
              <div className="text-center p-4 bg-white rounded-lg border border-purple-300">
                <div className="font-semibold text-purple-800 mb-2">💊 Switch to Pills</div>
                <p className="text-xs text-gray-700">Eventually, John will take regular pills instead of IV medicine</p>
              </div>
            </div>
          </Card>
        </div>

        {/* AI Clinical Insights for Families */}
        <Card className="p-6 bg-blue-50 border-2 border-blue-200">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-600 rounded-full">
              <Brain className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">What This Means for Your Loved One</h3>
              <div className="space-y-3 text-sm">
                {currentPatient.aiInsights?.filter(insight => insight.priority === 'high' || insight.priority === 'medium').map((insight, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      insight.priority === 'high' ? 'bg-yellow-500' : 'bg-blue-500'
                    }`}></div>
                    <p>{insight.insight}</p>
                  </div>
                )) || (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <p>All indicators show good progress in recovery. The medical team will continue monitoring closely.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}