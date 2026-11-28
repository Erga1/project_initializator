'use client';

import { Component, type ErrorInfo, type ReactNode } from 'react';
import { reportError, type ErrorReport } from '../lib/error-reporting';
import { Button } from './ui/button';

interface ErrorBoundaryProps {
  children: ReactNode;
  boundary?: string;
}

interface ErrorBoundaryState {
  report: ErrorReport | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { report: null };

  static getDerivedStateFromError(): Partial<ErrorBoundaryState> {
    return {};
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    const report = reportError(error, {
      boundary: this.props.boundary ?? 'app',
      componentStack: info.componentStack ?? undefined,
    });
    this.setState({ report });
  }

  private handleReset = (): void => {
    this.setState({ report: null });
  };

  render(): ReactNode {
    if (this.state.report) {
      return (
        <section className="content-section" role="alert" aria-live="assertive">
          <p className="eyebrow">Something went wrong</p>
          <h1>We could not render this section</h1>
          <p>An unexpected error occurred. Please try again.</p>
          <p className="card-meta">
            Correlation ID: <code>{this.state.report.correlationId}</code>
          </p>
          <Button onClick={this.handleReset}>Try again</Button>
        </section>
      );
    }

    return this.props.children;
  }
}
