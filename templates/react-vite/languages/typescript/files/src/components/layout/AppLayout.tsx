import { useContext, type ReactNode } from 'react';
import { AppConfigContext } from '@/app/providers';
import { Footer } from './Footer';
import { Header } from './Header';

export function AppLayout({ children }: { children: ReactNode }) {
  const { theme } = useContext(AppConfigContext);

  return (
    <div className="app-shell" data-theme={theme}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Header />
      <main id="main-content" className="app-main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
