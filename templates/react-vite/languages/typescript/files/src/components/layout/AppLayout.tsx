import { useContext, type ReactNode } from 'react';
import { AppConfigContext } from '@/app/providers';
import { Footer } from './Footer';
import { Header } from './Header';

export function AppLayout({ children }: { children: ReactNode }) {
  const { theme } = useContext(AppConfigContext);

  return (
    <div className="app-shell" data-theme={theme}>
      <Header />
      <main id="main-content" className="app-main">
        {children}
      </main>
      <Footer />
    </div>
  );
}
