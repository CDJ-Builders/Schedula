import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught render error:', error, info);
    }
  }

  override render() {
    if (this.state.hasError) {
      return (
        <main style={{ padding: '48px 16px', maxWidth: '560px', margin: '0 auto' }}>
          <Card surface="raised">
            <h1>Something went wrong</h1>
            <p>An unexpected error occurred while rendering this page. Please reload and try again.</p>
            <Button
              variant="primary"
              onClick={() => {
                this.setState({ hasError: false });
              }}
            >
              Try Again
            </Button>
          </Card>
        </main>
      );
    }
    return this.props.children;
  }
}
