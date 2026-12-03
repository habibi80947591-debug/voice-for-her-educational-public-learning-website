// Configure this in frontend/.env.local (never put backend secrets here).
// Local development: http://localhost:5000/api
// Production: use your deployed API origin, or /api when frontend and API share a domain.
export const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export function getToken() { return localStorage.getItem('vhe_token'); }
export function setSession(token, user) {
  localStorage.setItem('vhe_token', token);
  localStorage.setItem('vhe_user', JSON.stringify(user));
}
export function clearSession() {
  localStorage.removeItem('vhe_token');
  localStorage.removeItem('vhe_user');
}
export function getUser() {
  try { return JSON.parse(localStorage.getItem('vhe_user') || 'null'); } catch { return null; }
}
export async function api(path, options = {}) {
  const isForm = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = { ...(isForm ? {} : { 'Content-Type': 'application/json' }), ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, { ...options, headers });
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => ({}))
    : await response.text().catch(() => '');
  if (!response.ok) {
    if (response.status === 401) clearSession();
    const message = typeof data === 'string' ? data : data.message;
    throw new Error(message || `Request failed (${response.status}).`);
  }
  return data;
}
export const post = (path, body) => api(path, { method: 'POST', body: JSON.stringify(body) });
export const patch = (path, body) => api(path, { method: 'PATCH', body: JSON.stringify(body) });
export const put = (path, body) => api(path, { method: 'PUT', body: JSON.stringify(body) });
