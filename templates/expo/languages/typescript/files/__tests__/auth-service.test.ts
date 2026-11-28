import { signIn } from '../src/features/auth/services/authService';

type GlobalWithFetch = typeof globalThis & { fetch: typeof fetch };
const globalScope = globalThis as GlobalWithFetch;
const originalFetch = globalScope.fetch;

afterEach(() => {
  globalScope.fetch = originalFetch;
  jest.restoreAllMocks();
});

it('posts normalized credentials and returns a session', async () => {
  const fetchMock = jest.fn().mockResolvedValue({
    ok: true,
    status: 200,
    text: async () =>
      JSON.stringify({ token: 'token-123', user: { id: 'u1', email: 'User@Example.com' } }),
  });
  globalScope.fetch = fetchMock as unknown as typeof fetch;

  const session = await signIn({ email: ' User@Example.com ', password: 'secret' });

  expect(session.token).toBe('token-123');
  expect(session.user.email).toBe('user@example.com');
  expect(session.user.id).toBe('u1');
  expect(fetchMock).toHaveBeenCalledTimes(1);

  const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
  expect(url).toMatch(/\/auth\/login$/);
  expect(JSON.parse(String(init.body))).toEqual({ email: 'user@example.com', password: 'secret' });
});

it('normalizes server failures into an ApiError', async () => {
  globalScope.fetch = jest.fn().mockResolvedValue({
    ok: false,
    status: 401,
    text: async () => JSON.stringify({ message: 'Invalid credentials', code: 'INVALID_CREDENTIALS' }),
  }) as unknown as typeof fetch;

  await expect(signIn({ email: 'user@example.com', password: 'wrong' })).rejects.toMatchObject({
    status: 401,
    code: 'INVALID_CREDENTIALS',
    message: 'Invalid credentials',
  });
});

it('rejects missing credentials before calling the API', async () => {
  const fetchMock = jest.fn();
  globalScope.fetch = fetchMock as unknown as typeof fetch;

  await expect(signIn({ email: ' ', password: 'secret' })).rejects.toThrow(/required/);
  expect(fetchMock).not.toHaveBeenCalled();
});
