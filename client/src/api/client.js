const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export async function api(path, options = {}) {
  const response = await fetch(`${API_URL}/api${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers
    }
  });
  if (response.status === 204) return null;
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : await response.text();
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data?.pagination && Array.isArray(data.data) ? data.data : data;
}

export const json = (method, body) => ({ method, body: JSON.stringify(body) });
