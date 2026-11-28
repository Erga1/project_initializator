'use client';

import { useEffect, useState } from 'react';
import { Button } from '../components/ui/button';
import { reportError } from '../lib/error-reporting';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  const [correlationId, setCorrelationId] = useState('');

  useEffect(() => {
    const report = reportError(error, { boundary: 'route', digest: error.digest });
    setCorrelationId(report.correlationId);
  }, [error]);

  return (
    <section className="content-section" role="alert" aria-live="assertive">
      <p className="eyebrow">Something went wrong</p>
      <h1>We could not render this page</h1>
      <p>{error.message || 'An unexpected error occurred.'}</p>
      {correlationId ? (
        <p className="card-meta">
          Correlation ID: <code>{correlationId}</code>
        </p>
      ) : null}
      <Button onClick={() => reset()}>Try again</Button>
    </section>
  );
}
