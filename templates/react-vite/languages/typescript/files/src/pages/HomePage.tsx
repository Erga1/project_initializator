import { Link } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { StatusPanel } from '@/features/status';
import { env } from '@/lib/env';

export default function HomePage() {
  return (
    <AppLayout>
      <section className="hero">
        <p className="eyebrow">{env.appName}</p>
        <h1>Build something worth shipping</h1>
        <p className="intro">
          This SPA is organized by feature, with shared infrastructure kept at the edges. Start by
          replacing the status slice with your first real domain feature.
        </p>
        <div className="actions">
          <Link className="button button--secondary" to="/missing-page">
            See the 404 page
          </Link>
        </div>
        <StatusPanel />
      </section>
    </AppLayout>
  );
}
