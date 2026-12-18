const apiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

export function getToken() {
  return sessionStorage.getItem('du-token');
}

export function saveToken(token) {
  if (token) sessionStorage.setItem('du-token', token);
  else sessionStorage.removeItem('du-token');
  window.dispatchEvent(new Event('du-auth-change'));
}

export async function api(path, { method = 'GET', body, signal } = {}) {
  const token = getToken();
  const response = await fetch(`${apiUrl}${path}`, {
    method,
    signal,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && token && !path.startsWith('/auth/')) saveToken(null);
  if (!response.ok) throw new Error(data.error || 'The request could not be completed.');
  return data;
}
