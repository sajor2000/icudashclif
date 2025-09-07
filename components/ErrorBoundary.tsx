import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Log error to monitoring service (e.g., Sentry)
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6">
          <Card className="max-w-2xl w-full p-8 text-center">
            <div className="flex justify-center mb-6">
              <div className="p-4 bg-destructive/10 rounded-full">
                <AlertTriangle className="h-12 w-12 text-destructive" />
              </div>
            </div>
            
            <h1 className="text-2xl font-bold text-foreground mb-4">
              Common Longitudinal ICU data Format (CLIF) Dashboard Error
            </h1>
            
            <p className="text-muted-foreground mb-6">
              An unexpected error occurred while loading the dashboard. This may be due to:
            </p>
            
            <div className="text-left bg-muted/50 rounded-lg p-4 mb-6">
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Data connection issues with CLIF Parquet files</li>
                <li>• DuckDB initialization problems</li>
                <li>• Invalid patient data format</li>
                <li>• Browser compatibility issues</li>
              </ul>
            </div>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="text-left bg-destructive/5 border border-destructive/20 rounded-lg p-4 mb-6">
                <summary className="cursor-pointer font-medium text-destructive mb-2">
                  Technical Details (Development Mode)
                </summary>
                <div className="text-xs font-mono text-destructive/80 whitespace-pre-wrap">
                  {this.state.error.toString()}
                  {this.state.errorInfo?.componentStack}
                </div>
              </details>
            )}
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={this.handleRetry}
                className="flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Retry Dashboard
              </Button>
              
              <Button 
                variant="outline"
                onClick={() => window.location.reload()}
                className="flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Reload Page
              </Button>
            </div>
            
            <p className="text-xs text-muted-foreground mt-6">
              If this error persists, please contact your system administrator or check the browser console for additional details.
            </p>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}