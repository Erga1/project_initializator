'use client';

import { Component } from 'react';
import { reportError } from '../lib/error-reporting.js';
import { Button } from './ui/button';

export class ErrorBoundary extends Component {
  state = { report: null };

  static getDerivedStateFromError() {
    return {};
  }

  componentDidCatch(error, info) {
    const report = reportError(error, {
      boundary: this.props.boundary ?? 'app',
      componentStack: info.componentStack ?? undefined,
    });
    this.setState({ report });
  }

  handleReset = () => {
    this.setState({ report: null });
  };

  render() {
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
