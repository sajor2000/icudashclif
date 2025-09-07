/**
 * Secure CLIF Data Service with proper error handling, request cancellation,
 * and memory management for production use.
 */

import { PatientData, CLIFDataConfig } from '../types/PatientData';

interface RequestOptions {
  signal?: AbortSignal;
  timeout?: number;
}

interface ApiError {
  error: string;
  request_id?: string;
}

export class SecureCLIFDataService {
  private apiBaseUrl: string;
  private activeRequests: Map<string, AbortController> = new Map();
  private readonly DEFAULT_TIMEOUT = 30000; // 30 seconds

  constructor() {
    this.apiBaseUrl = '/api/v1';
    
    // Only log in development
    if (process.env.NODE_ENV === 'development') {
      console.log('Secure CLIF DataService initialized');
    }
  }

  /**
   * Load patient data with request cancellation and timeout
   */
  async loadPatientData(
    config: CLIFDataConfig,
    options: RequestOptions = {}
  ): Promise<PatientData> {
    const hospitalizationId = config.patientId;
    const requestKey = `dashboard_${hospitalizationId}`;
    
    // Cancel any existing request for this patient
    this.cancelRequest(requestKey);
    
    // Create new abort controller
    const abortController = new AbortController();
    const { signal } = abortController;
    
    // Set up timeout
    const timeoutId = setTimeout(() => {
      abortController.abort();
    }, options.timeout || this.DEFAULT_TIMEOUT);
    
    // Store active request
    this.activeRequests.set(requestKey, abortController);
    
    try {
      const response = await fetch(
        `${this.apiBaseUrl}/patients/${hospitalizationId}/dashboard?hours=24`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          signal: options.signal || signal,
        }
      );

      clearTimeout(timeoutId);
      this.activeRequests.delete(requestKey);

      if (!response.ok) {
        const errorData: ApiError = await response.json().catch(() => ({
          error: `HTTP ${response.status}: ${response.statusText}`
        }));
        
        const errorMessage = errorData.error || `Failed to load patient data: ${response.statusText}`;
        throw new Error(errorMessage);
      }

      const data = await response.json();
      
      // Validate and transform response
      return this.validateAndTransformPatientData(data, hospitalizationId);
      
    } catch (error: any) {
      clearTimeout(timeoutId);
      this.activeRequests.delete(requestKey);
      
      if (error.name === 'AbortError') {
        throw new Error('Request was cancelled or timed out');
      }
      
      // Log error in development only
      if (process.env.NODE_ENV === 'development') {
        console.error('Error loading patient data:', error);
      }
      
      throw error;
    }
  }

  /**
   * Cancel a specific request
   */
  cancelRequest(requestKey: string): void {
    const controller = this.activeRequests.get(requestKey);
    if (controller) {
      controller.abort();
      this.activeRequests.delete(requestKey);
    }
  }

  /**
   * Cancel all active requests (call on component unmount)
   */
  cancelAllRequests(): void {
    for (const [key, controller] of this.activeRequests) {
      controller.abort();
    }
    this.activeRequests.clear();
  }

  /**
   * Validate and transform API response to PatientData interface
   */
  private validateAndTransformPatientData(data: any, hospitalizationId: string): PatientData {
    // Basic validation
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid API response format');
    }

    // Ensure required fields exist
    const requiredFields = ['patientId', 'admissionId', 'vitals', 'labs', 'medications', 'respiratorySupport'];
    for (const field of requiredFields) {
      if (!(field in data)) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    // Transform timestamps from ISO strings to Date objects where needed
    const transformedData: PatientData = {
      ...data,
      patientId: data.patientId || hospitalizationId,
      admissionId: data.admissionId || hospitalizationId,
      
      // Transform timestamp strings to Date objects for vitals
      vitals: this.transformVitalsTimestamps(data.vitals),
      
      // Ensure arrays exist
      labs: data.labs || {},
      medications: data.medications || { continuousDrips: [], intermittent: [] },
      respiratorySupport: data.respiratorySupport || { currentDevice: 'room_air' },
      status: data.status || { consciousness: [], mobility: [] },
      aiInsights: data.aiInsights || []
    };

    return transformedData;
  }

  /**
   * Transform vitals timestamps from strings to Date objects
   */
  private transformVitalsTimestamps(vitals: any): any {
    if (!vitals || typeof vitals !== 'object') {
      return vitals;
    }

    const transformedVitals = { ...vitals };
    
    for (const [vitalType, dataPoints] of Object.entries(vitals)) {
      if (Array.isArray(dataPoints)) {
        transformedVitals[vitalType] = dataPoints.map((point: any) => ({
          ...point,
          timestamp: typeof point.timestamp === 'string' 
            ? new Date(point.timestamp) 
            : point.timestamp
        }));
      }
    }

    return transformedVitals;
  }

  /**
   * Get service health status
   */
  async getHealthStatus(signal?: AbortSignal): Promise<any> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/../health`, {
        method: 'GET',
        signal,
      });

      if (!response.ok) {
        throw new Error(`Health check failed: ${response.status}`);
      }

      return response.json();
    } catch (error: any) {
      if (error.name === 'AbortError') {
        throw new Error('Health check cancelled');
      }
      throw error;
    }
  }

  /**
   * Get cache statistics (for monitoring)
   */
  async getCacheStats(signal?: AbortSignal): Promise<any> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/cache/stats`, {
        method: 'GET',
        signal,
      });

      if (!response.ok) {
        throw new Error(`Cache stats failed: ${response.status}`);
      }

      return response.json();
    } catch (error: any) {
      if (error.name === 'AbortError') {
        throw new Error('Cache stats request cancelled');
      }
      throw error;
    }
  }

  /**
   * Cleanup method - call when service is no longer needed
   */
  cleanup(): void {
    this.cancelAllRequests();
  }
}

// Export singleton with cleanup tracking
class ServiceManager {
  private service: SecureCLIFDataService | null = null;

  getInstance(): SecureCLIFDataService {
    if (!this.service) {
      this.service = new SecureCLIFDataService();
    }
    return this.service;
  }

  cleanup(): void {
    if (this.service) {
      this.service.cleanup();
      this.service = null;
    }
  }
}

const serviceManager = new ServiceManager();

// Export the service instance
export const clifDataService = serviceManager.getInstance();

// Export cleanup function for use in component unmount
export const cleanupClifDataService = () => serviceManager.cleanup();

// Backwards compatibility
export { SecureCLIFDataService as CLIFDataService };