import { useState } from 'react';
import { PhysicianDashboard } from './components/PhysicianDashboard';
import { FamilyDashboard } from './components/FamilyDashboard';
import { DataLoader } from './components/DataLoader';
import { PatientProvider, usePatient } from './contexts/PatientContext';
import { ThemeToggle } from './components/ThemeToggle';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Card } from './components/ui/card';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { Stethoscope, Activity, Heart, Database, Brain, TrendingUp, Shield, Users } from 'lucide-react';

type UserRole = 'physician' | 'family' | null;

function AppContent() {
  const [userRole, setUserRole] = useState<UserRole>(null);
  const { currentPatient } = usePatient();

  // Show data loader if no patient data is loaded
  if (!currentPatient && userRole) {
    return <DataLoader />;
  }

  // Show dashboard if patient data is loaded
  if (userRole && currentPatient) {
    return (
      <>
        {userRole === 'physician' && <PhysicianDashboard />}
        {userRole === 'family' && <FamilyDashboard />}
      </>
    );
  }

  // Show role selection
  return <RoleSelection onRoleSelect={setUserRole} />;
}

function RoleSelection({ onRoleSelect }: { onRoleSelect: (role: UserRole) => void }) {

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header with Theme Toggle */}
        <div className="flex justify-between items-start mb-12">
          <div className="text-center flex-1">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="p-3 bg-primary rounded-lg">
                <Activity className="h-8 w-8 text-primary-foreground" />
              </div>
              <h1 className="text-4xl font-bold text-foreground">Common Longitudinal ICU data Format (CLIF)</h1>
            </div>
            <p className="text-xl text-muted-foreground mb-4">Advanced ICU Analytics Dashboard</p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Badge variant="secondary" className="px-3 py-1">
                <Database className="h-4 w-4 mr-2" />
                Parquet + DuckDB
              </Badge>
              <Badge variant="secondary" className="px-3 py-1">
                <Brain className="h-4 w-4 mr-2" />
                AI Clinical Insights
              </Badge>
              <Badge variant="secondary" className="px-3 py-1">
                <TrendingUp className="h-4 w-4 mr-2" />
                Retrospective Analysis
              </Badge>
            </div>
          </div>
          <ThemeToggle />
        </div>

        {/* Role Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* Physician Dashboard */}
          <Card 
            className="p-8 border-2 border-border bg-card hover:bg-accent transition-all duration-200 cursor-pointer group shadow-sm hover:shadow-md"
            onClick={() => onRoleSelect('physician')}
          >
            <div className="text-center">
              <div className="mb-6">
                <div className="p-5 bg-primary rounded-lg w-20 h-20 mx-auto flex items-center justify-center group-hover:bg-primary/90 transition-colors">
                  <Stethoscope className="h-10 w-10 text-primary-foreground" />
                </div>
              </div>
              <h2 className="text-3xl font-bold text-foreground mb-4">Clinical Dashboard</h2>
              <div className="space-y-3 text-sm text-muted-foreground mb-6">
                <div className="flex items-center justify-between">
                  <span>Real-Time Trend Visualization</span>
                  <TrendingUp className="h-4 w-4 text-primary" />
                </div>
                <div className="flex items-center justify-between">
                  <span>Clinical Data Analytics</span>
                  <Brain className="h-4 w-4 text-primary" />
                </div>
                <div className="flex items-center justify-between">
                  <span>Comprehensive Lab Trends</span>
                  <Activity className="h-4 w-4 text-primary" />
                </div>
                <div className="flex items-center justify-between">
                  <span>Device & Medication Monitoring</span>
                  <Shield className="h-4 w-4 text-primary" />
                </div>
              </div>
              <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-lg py-3">
                Access Clinical Dashboard
              </Button>
              <p className="text-sm text-muted-foreground mt-3">Comprehensive data visualization with trend analysis</p>
            </div>
          </Card>

          {/* Family Dashboard */}
          <Card 
            className="p-8 border-2 border-border bg-card hover:bg-accent transition-all duration-200 cursor-pointer group shadow-sm hover:shadow-md"
            onClick={() => onRoleSelect('family')}
          >
            <div className="text-center">
              <div className="mb-6">
                <div className="p-5 bg-primary rounded-lg w-20 h-20 mx-auto flex items-center justify-center group-hover:bg-primary/90 transition-colors">
                  <Heart className="h-10 w-10 text-primary-foreground" />
                </div>
              </div>
              <h2 className="text-3xl font-bold text-foreground mb-4">Family Dashboard</h2>
              <div className="space-y-3 text-sm text-muted-foreground mb-6">
                <div className="flex items-center justify-between">
                  <span>Easy-to-Understand Trends</span>
                  <TrendingUp className="h-4 w-4 text-primary" />
                </div>
                <div className="flex items-center justify-between">
                  <span>Progress Indicators</span>
                  <Activity className="h-4 w-4 text-primary" />
                </div>
                <div className="flex items-center justify-between">
                  <span>Simple Language Explanations</span>
                  <Users className="h-4 w-4 text-primary" />
                </div>
                <div className="flex items-center justify-between">
                  <span>Recovery Timeline View</span>
                  <Heart className="h-4 w-4 text-primary" />
                </div>
              </div>
              <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-lg py-3">
                Access Family Dashboard
              </Button>
              <p className="text-sm text-muted-foreground mt-3">Compassionate updates with visual progress tracking</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PatientProvider>
        <AppContent />
      </PatientProvider>
    </ErrorBoundary>
  );
}