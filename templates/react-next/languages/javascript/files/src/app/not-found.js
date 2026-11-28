import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="content-section">
      <p className="eyebrow">404</p>
      <h1>Page not found</h1>
      <p>The page you requested does not exist or has moved.</p>
      <Link className="ui-button ui-button--primary" href="/">
        Back home
      </Link>
    </section>
  );
}
