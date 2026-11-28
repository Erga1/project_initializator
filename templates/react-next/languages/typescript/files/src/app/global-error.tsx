'use client';

import { useEffect, useState } from 'react';
import { reportError } from '../lib/error-reporting';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  const [correlationId, setCorrelationId] = useState('');

  useEffect(() => {
    const report = reportError(error, { boundary: 'root', digest: error.digest });
    setCorrelationId(report.correlationId);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main
          role="alert"
          style={{ fontFamily: 'system-ui, sans-serif', margin: '3rem auto', maxWidth: '40rem', padding: '0 1rem' }}
        >
          <h1>Application error</h1>
          <p>The application encountered an unexpected error.</p>
          {correlationId ? (
            <p>
              Correlation ID: <code>{correlationId}</code>
            </p>
          ) : null}
          <button type="button" onClick={() => reset()}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
