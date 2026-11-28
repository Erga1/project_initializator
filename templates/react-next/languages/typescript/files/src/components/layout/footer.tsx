import { env } from '../../lib/env';

export function Footer() {
  return (
    <footer className="site-footer">
      <span>{env.appName}</span>
      <span>Built with Next.js App Router</span>
    </footer>
  );
}
