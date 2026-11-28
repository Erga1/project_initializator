import Link from 'next/link';
import { env } from '../../lib/env.js';

export function Header() {
  return (
    <header className="site-header">
      <Link className="site-brand" href="/">
        {env.appName}
      </Link>
      <nav aria-label="Main navigation">
        <Link href="/about">About</Link>
        <Link href="/dashboard">Dashboard</Link>
      </nav>
    </header>
  );
}
