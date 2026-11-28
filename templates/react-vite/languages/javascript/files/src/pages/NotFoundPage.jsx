import { Link } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';

export default function NotFoundPage() {
  return (
    <AppLayout>
      <section className="empty-state">
        <p className="eyebrow">404</p>
        <h1>Page not found</h1>
        <p className="intro">The page you requested does not exist or has moved.</p>
        <div className="actions">
          <Link className="button button--primary" to="/">
            Back to home
          </Link>
        </div>
      </section>
    </AppLayout>
  );
}
