'use client';

import { Card } from '../../../components/ui/card';
import { formatDate, truncate } from '../../../lib/utils.js';
import { useExampleItems } from '../hooks/useExampleItems.js';

export function ExampleList() {
  const { items, isLoading, error } = useExampleItems();

  if (isLoading) {
    return (
      <div className="card-grid" aria-busy="true" aria-label="Loading examples">
        <div className="loading-block" />
        <div className="loading-block" />
        <div className="loading-block" />
      </div>
    );
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  return (
    <section aria-labelledby="examples-heading" className="route-group">
      <h2 id="examples-heading">Examples</h2>
      <div className="card-grid">
        {items.map((item) => (
          <Card
            key={item.id}
            title={item.title}
            description={truncate(item.description, 72)}
          >
            <p className="card-meta">Updated {formatDate(item.updatedAt)}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
