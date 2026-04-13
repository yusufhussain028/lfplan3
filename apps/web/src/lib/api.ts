const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

async function fetchWithAuth(path: string, token: string | null, init?: RequestInit) {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error((error as any).detail ?? 'Request failed');
  }

  return res.json();
}

export const api = {
  get: (path: string, token: string | null) => fetchWithAuth(path, token),
  post: (path: string, token: string | null, body: unknown) =>
    fetchWithAuth(path, token, { method: 'POST', body: JSON.stringify(body) }),
};
