import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { ErrorBoundary } from '../components/error-boundary';
import { Footer } from '../components/layout/footer';
import { Header } from '../components/layout/header';
import { env } from '../lib/env';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: env.appName,
    template: `%s | ${env.appName}`,
  },
  description: `${env.appName} — a Next.js App Router application`,
  applicationName: env.appName,
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#2563eb',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell">
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <Header />
          <ErrorBoundary boundary="root-layout">
            <main id="main" tabIndex={-1}>
              {children}
            </main>
          </ErrorBoundary>
          <Footer />
        </div>
      </body>
    </html>
  );
}
