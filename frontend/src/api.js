// Every request to the backend goes through here.
// The browser attaches the session cookie by itself.
export async function api(path, { method = "GET", body } = {}) {
  const res = await fetch("/api" + path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });

  // 204 has no body, and a proxy error isn't JSON
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const error = new Error(data?.error ?? "Could not reach the server");
    error.status = res.status;
    throw error;
  }
  return data;
}
