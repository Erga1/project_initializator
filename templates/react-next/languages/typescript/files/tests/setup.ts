/** Shared helpers for the Node test runner. */

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

export function textResponse(body: string, status = 500): Response {
  return new Response(body, {
    status,
    headers: { 'content-type': 'text/plain' },
  });
}
