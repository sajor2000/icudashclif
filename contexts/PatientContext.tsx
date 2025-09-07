import { createContext, useContext, useState, ReactNode } from 'react';
import { PatientData, CLIFDataConfig } from '../types/PatientData';

interface PatientContextType {
  currentPatient: PatientData | null;
  setCurrentPatient: (patient: PatientData) => void;
  loadPatientData: (config: CLIFDataConfig) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const PatientContext = createContext<PatientContextType | undefined>(undefined);

export function PatientProvider({ children }: { children: ReactNode }) {
  const [currentPatient, setCurrentPatient] = useState<PatientData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPatientData = async (config: CLIFDataConfig) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Import and use the CLIF data service
      const { clifDataService } = await import('../services/clifDataService');
      
      // Load patient data from the backend API
      const data = await clifDataService.loadPatientData(config);
      setCurrentPatient(data);
      
      console.log('Successfully loaded patient data from backend API');
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load patient data');
      console.error('Error loading patient data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PatientContext.Provider value={{ 
      currentPatient, 
      setCurrentPatient, 
      loadPatientData,
      isLoading,
      error
    }}>
      {children}
    </PatientContext.Provider>
  );
}

export function usePatient() {
  const context = useContext(PatientContext);
  if (context === undefined) {
    throw new Error('usePatient must be used within a PatientProvider');
  }
  return context;
}