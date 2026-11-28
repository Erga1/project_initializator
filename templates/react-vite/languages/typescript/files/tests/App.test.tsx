import { cleanup, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers';
import HomePage from '@/pages/HomePage';
import NotFoundPage from '@/pages/NotFoundPage';

vi.mock('@/features/status/api/statusApi', () => ({
  getServiceStatus: vi
    .fn()
    .mockResolvedValue({ status: 'ok', checkedAt: '2026-01-01T00:00:00.000Z' }),
}));

function renderPage(page: ReactNode) {
  return render(
    <MemoryRouter>
      <AppProviders>{page}</AppProviders>
    </MemoryRouter>,
  );
}

afterEach(cleanup);

describe('SPA pages', () => {
  it('renders the home page and the loaded service status', async () => {
    renderPage(<HomePage />);

    expect(
      screen.getByRole('heading', { name: /build something worth shipping/i }),
    ).toBeInTheDocument();
    expect(await screen.findByText(/api is ok/i)).toBeInTheDocument();
  });

  it('renders the not-found page with a way back home', () => {
    renderPage(<NotFoundPage />);

    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to home/i })).toHaveAttribute('href', '/');
  });
});
