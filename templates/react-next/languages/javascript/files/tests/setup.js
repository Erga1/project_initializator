/** Shared helpers for the Node test runner. */

export function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

export function textResponse(body, status = 500) {
  return new Response(body, {
    status,
    headers: { 'content-type': 'text/plain' },
  });
}
