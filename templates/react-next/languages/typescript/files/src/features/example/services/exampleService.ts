import type { ExampleItem } from '../types';

const EXAMPLES: ExampleItem[] = [
  {
    id: 'welcome',
    title: 'Welcome to {{projectName}}',
    description: 'Start here: replace this sample content with your own domain data.',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'architecture',
    title: 'Layered by design',
    description: 'Components, hooks, and services stay together inside each feature.',
    updatedAt: '2026-01-02T00:00:00.000Z',
  },
  {
    id: 'verification',
    title: 'Verified on every change',
    description: 'Lint, format, test, typecheck, and build before you hand work off.',
    updatedAt: '2026-01-03T00:00:00.000Z',
  },
];

/** The seam where a real API or database call would replace sample data. */
export async function getExampleItems(): Promise<ExampleItem[]> {
  return EXAMPLES.map((item) => ({ ...item }));
}

export async function getExampleById(id: string): Promise<ExampleItem | undefined> {
  return EXAMPLES.find((item) => item.id === id);
}
