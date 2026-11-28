import { api, ApiError } from '../../../shared/api/client';

function normalizeUser(value) {
  if (!value || typeof value.email !== 'string' || !value.email.trim()) {
    throw new ApiError('The auth server returned an invalid user.', 502, 'INVALID_AUTH_RESPONSE');
  }

  const email = value.email.trim().toLowerCase();
  return {
    id: typeof value.id === 'string' && value.id.trim() ? value.id.trim() : email,
    email,
    ...(typeof value.displayName === 'string' && value.displayName.trim()
      ? { displayName: value.displayName.trim() }
      : {}),
  };
}

export async function signIn(credentials) {
  const email = credentials.email.trim().toLowerCase();
  if (!email || !credentials.password) {
    throw new Error('Email and password are required.');
  }

  const response = await api.post('/auth/login', {
    email,
    password: credentials.password,
  });

  if (typeof response?.token !== 'string' || !response.token.trim()) {
    throw new ApiError('The auth server returned an invalid session.', 502, 'INVALID_AUTH_RESPONSE');
  }

  return { token: response.token, user: normalizeUser(response.user) };
}
