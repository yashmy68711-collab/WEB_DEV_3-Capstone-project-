export async function api(path, { method = 'GET', body } = {}) {
  const t = localStorage.getItem('token'); // JWT only; all data lives in MongoDB
  const r = await fetch('/api' + path, { method, headers: { 'Content-Type': 'application/json', ...(t && { Authorization: 'Bearer ' + t }) }, body: body && JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.message || 'Something went wrong');
  return d;
}
