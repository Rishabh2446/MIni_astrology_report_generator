export const API_URL = import.meta.env.VITE_API_URL || '';

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || 'Request failed. Please try again.');
    error.status = response.status;
    error.errors = data.errors || null;
    error.code = data.code || null;
    error.diagnostic = data.diagnostic || null;
    throw error;
  }

  return data;
}
