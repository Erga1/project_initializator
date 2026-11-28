import type { Metadata } from 'next';
import Link from 'next/link';
import { Card } from '../../../components/ui/card';
import { env } from '../../../lib/env';

export const metadata: Metadata = {
  title: 'About',
};

export default function AboutPage() {
  return (
    <section className="content-section">
      <p className="eyebrow">Marketing route group</p>
      <h1>About {{projectName}}</h1>
      <p>
        The <code>(marketing)</code> folder groups public pages without adding a segment to the URL.
        This page lives at <code>/about</code>.
      </p>
      <div className="card-grid">
        <Card title="Configuration" description={`App name: ${env.appName}`} />
        <Card title="Boundaries" description="Shared UI in components, domain code in features." />
      </div>
      <p>
        <Link href="/">Return home</Link>
      </p>
    </section>
  );
}
