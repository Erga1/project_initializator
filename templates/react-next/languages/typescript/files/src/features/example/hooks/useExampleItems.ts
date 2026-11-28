'use client';

import { useEffect, useState } from 'react';
import { getExampleItems } from '../services/exampleService';
import type { ExampleItem } from '../types';

export interface UseExampleItemsResult {
  items: ExampleItem[];
  isLoading: boolean;
  error: string | null;
}

/** Load the example catalog and expose a stable loading/error state. */
export function useExampleItems(): UseExampleItemsResult {
  const [items, setItems] = useState<ExampleItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getExampleItems().then(
      (result) => {
        if (!active) return;
        setItems(result);
        setIsLoading(false);
      },
      () => {
        if (!active) return;
        setError('Unable to load examples.');
        setIsLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, []);

  return { items, isLoading, error };
}
