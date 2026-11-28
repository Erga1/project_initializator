import type { Metadata } from 'next';
import { Card } from '../../../components/ui/card';
import { env } from '../../../lib/env';

export const metadata: Metadata = {
  title: 'Dashboard',
};

export default function DashboardPage() {
  return (
    <section className="content-section">
      <p className="eyebrow">Dashboard route group</p>
      <h1>Dashboard</h1>
      <p>Private-to-the-app pages belong in the dashboard route group.</p>
      <div className="card-grid">
        <Card title="Environment" description={`Running in ${env.environment} mode.`} />
        <Card title="API base URL" description={env.apiUrl} />
        <Card title="Health check" description="GET /api/health returns status and timestamp." />
      </div>
    </section>
  );
}
