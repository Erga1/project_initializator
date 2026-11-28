'use client';

import { Button } from '../components/ui/button';

export default function Error({ error, reset }) {
  return (
    <section className="content-section" role="alert">
      <p className="eyebrow">Something went wrong</p>
      <h1>We could not render this page</h1>
      <p>{error.message || 'An unexpected error occurred.'}</p>
      <Button onClick={() => reset()}>Try again</Button>
    </section>
  );
}
