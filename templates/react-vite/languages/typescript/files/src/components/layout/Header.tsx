import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AppConfigContext } from '@/app/providers';

export function Header() {
  const { appName, theme, setTheme } = useContext(AppConfigContext);

  return (
    <header className="site-header">
      <Link className="site-brand" to="/">
        {appName}
      </Link>
      <nav className="site-nav" aria-label="Main navigation">
        <Link to="/">Home</Link>
        <button
          className="theme-toggle"
          type="button"
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        >
          {theme === 'light' ? 'Dark mode' : 'Light mode'}
        </button>
      </nav>
    </header>
  );
}
