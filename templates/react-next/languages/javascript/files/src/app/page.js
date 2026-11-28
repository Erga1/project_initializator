import Link from 'next/link';
import { ExampleList } from '../features/example/components/example-list';
import { env } from '../lib/env.js';

export default function HomePage() {
  return (
    <div className="route-group">
      <section className="hero">
        <p className="eyebrow">Next.js App Router · JavaScript</p>
        <h1>{env.appName}</h1>
        <p>
          A production-shaped starting point: validated configuration, feature-scoped code, a health
          endpoint, and tests you can extend.
        </p>
        <div className="hero-actions">
          <Link className="ui-button ui-button--primary" href="/about">
            About this project
          </Link>
          <Link className="ui-button ui-button--secondary" href="/dashboard">
            Open dashboard
          </Link>
        </div>
      </section>
      <ExampleList />
    </div>
  );
}
