const TOKEN_KEY = 'py_admin_token';

export const getToken = () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } };
export const setToken = (t) => { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch { /* private mode */ } };

export async function api(path, { method = 'GET', body, auth = false, form } = {}) {
  const headers = {};
  if (body && !form) headers['Content-Type'] = 'application/json';
  if (auth) { const t = getToken(); if (t) headers.Authorization = 'Bearer ' + t; }
  let res;
  try {
    res = await fetch('/api' + path, { method, headers, body: form || (body ? JSON.stringify(body) : undefined) });
  } catch {
    throw new Error('No internet connection or the server is offline.');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && auth) { setToken(null); if (!location.pathname.startsWith('/admin/login')) location.href = '/admin/login'; }
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export async function uploadImage(file) {
  const form = new FormData();
  form.append('file', file);
  return api('/admin/upload', { method: 'POST', form, auth: true });
}
