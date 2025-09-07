import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { CLIFDataConfig } from '../types/PatientData';
import { usePatient } from '../contexts/PatientContext';
import { Database, Upload, AlertCircle } from 'lucide-react';

export function DataLoader() {
  const [config, setConfig] = useState<CLIFDataConfig>({
    parquetFilePath: '',
    patientId: '',
    timeRange: {
      start: new Date(Date.now() - 24 * 60 * 60 * 1000), // 24 hours ago
      end: new Date()
    }
  });

  const { loadPatientData, isLoading, error } = usePatient();

  const handleLoad = async () => {
    if (!config.parquetFilePath || !config.patientId) {
      alert('Please provide both Parquet file path and Patient ID');
      return;
    }
    
    await loadPatientData(config);
  };

  return (
    <div className="min-h-screen bg-background p-6 flex items-center justify-center">
      <div className="max-w-md w-full">
        <Card className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <Database className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-2xl font-bold">Load CLIF Data</h1>
              <p className="text-muted-foreground">Common Longitudinal ICU data Format</p>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive rounded-lg">
              <div className="flex items-center gap-2 text-destructive">
                <AlertCircle className="h-4 w-4" />
                <span className="font-medium">Error</span>
              </div>
              <p className="text-sm text-destructive mt-1">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <Label htmlFor="parquetPath">Parquet File Path</Label>
              <Input
                id="parquetPath"
                type="text"
                placeholder="/path/to/clif/data"
                value={config.parquetFilePath}
                onChange={(e) => setConfig(prev => ({ ...prev, parquetFilePath: e.target.value }))}
                className="mt-1"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Path to directory containing CLIF Parquet files
              </p>
            </div>

            <div>
              <Label htmlFor="patientId">Patient ID</Label>
              <Input
                id="patientId"
                type="text"
                placeholder="PATIENT_001"
                value={config.patientId}
                onChange={(e) => setConfig(prev => ({ ...prev, patientId: e.target.value }))}
                className="mt-1"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Unique identifier for the patient
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startTime">Start Time</Label>
                <Input
                  id="startTime"
                  type="datetime-local"
                  value={config.timeRange?.start.toISOString().slice(0, 16)}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    timeRange: {
                      start: new Date(e.target.value),
                      end: prev.timeRange?.end || new Date()
                    }
                  }))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="endTime">End Time</Label>
                <Input
                  id="endTime"
                  type="datetime-local"
                  value={config.timeRange?.end.toISOString().slice(0, 16)}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    timeRange: {
                      start: prev.timeRange?.start || new Date(),
                      end: new Date(e.target.value)
                    }
                  }))}
                  className="mt-1"
                />
              </div>
            </div>

            <Button 
              onClick={handleLoad} 
              disabled={isLoading || !config.parquetFilePath || !config.patientId}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Loading Data...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Load Patient Data
                </>
              )}
            </Button>

            <div className="mt-6 p-4 bg-muted rounded-lg">
              <h3 className="font-medium mb-2">Expected File Structure:</h3>
              <div className="text-xs text-muted-foreground space-y-1">
                <div>📁 /path/to/clif-data/</div>
                <div className="ml-4">📄 vitals.parquet</div>
                <div className="ml-4">📄 labs.parquet</div>
                <div className="ml-4">📄 medications.parquet</div>
                <div className="ml-4">📄 respiratory.parquet</div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}