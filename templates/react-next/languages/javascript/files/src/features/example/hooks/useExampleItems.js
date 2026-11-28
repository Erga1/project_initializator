'use client';

import { useEffect, useState } from 'react';
import { getExampleItems } from '../services/exampleService.js';

/** Load the example catalog and expose a stable loading/error state. */
export function useExampleItems() {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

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
