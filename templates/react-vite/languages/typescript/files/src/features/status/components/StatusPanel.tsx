import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useServiceStatus } from '../hooks/useServiceStatus';

export function StatusPanel() {
  const { status, error, loading, reload } = useServiceStatus();

  return (
    <Card className="status-panel">
      <h2>Service status</h2>
      {loading ? <p>Checking the API...</p> : null}
      {!loading && error ? (
        <div className="status-panel__error" role="alert">
          <p>{error}</p>
          <Button onClick={reload}>Retry</Button>
        </div>
      ) : null}
      {!loading && !error && status ? <p>API is {status.status}</p> : null}
    </Card>
  );
}
