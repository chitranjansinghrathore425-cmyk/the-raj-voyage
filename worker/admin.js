const STATUSES = ['New enquiry', 'Contacted', 'Quotation sent', 'Awaiting confirmation', 'Confirmed', 'In progress', 'Completed', 'Cancelled'];

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const digest = async (v) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));

const headers = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'no-store',
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'Strict-Transport-Security': 'max-age=31536000',
};

async function authorised(request, env) {
  const [type, value] = (request.headers.get('Authorization') ?? '').split(' ');
  if (type !== 'Basic' || !value) return false;
  let decoded;
  try { decoded = atob(value); } catch { return false; }
  const password = decoded.slice(decoded.indexOf(':') + 1);
  const [a, b] = await Promise.all([digest(password), digest(env.ADMIN_PASSWORD)]);
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0;
}

const card = (r) => `<article>
<h2>${esc(r.name)} <small>${esc(r.reference)}</small></h2>
<p><a href="tel:${esc(r.phone)}">${esc(r.phone)}</a> · ${esc(r.email)} · ${esc(r.nationality)}</p>
<p>${esc(r.destinations)}<br>${esc(r.arrival)} to ${esc(r.departure)} · ${esc(r.adults)} adults, ${esc(r.children)} children</p>
<p>Hotel: ${esc(r.hotel)}<br>Transport: ${esc(r.transport)}<br>Budget: ${esc(r.budget)}<br>Requests: ${esc(r.requests)}</p>
<p><small>Created ${esc(r.created_at)} UTC · Updated ${esc(r.updated_at)} UTC</small></p>
<form method="post" action="/admin">
<input type="hidden" name="id" value="${esc(r.id)}">
<select name="status">${STATUSES.map((s) => `<option${s === r.status ? ' selected' : ''}>${s}</option>`).join('')}</select>
<textarea name="notes" rows="3" maxlength="2000" placeholder="Private notes">${esc(r.notes)}</textarea>
<button>Save</button></form></article>`;

export async function admin(request, env) {
  const url = new URL(request.url);
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (!(await env.ADMIN_LIMITER.limit({ key: ip })).success) return new Response('Too many requests', { status: 429 });
  if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 16) return new Response('Admin password is not configured', { status: 503 });
  if (!(await authorised(request, env))) {
    return new Response('Login required', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Admin", charset="UTF-8"', 'Cache-Control': 'no-store' } });
  }

  if (request.method === 'POST') {
    if (request.headers.get('Origin') !== url.origin) return new Response('Forbidden', { status: 403 });
    const form = await request.formData();
    const status = String(form.get('status'));
    const id = Number(form.get('id'));
    if (!STATUSES.includes(status) || !Number.isInteger(id)) return new Response('Invalid request', { status: 400 });
    await env.DB.prepare("UPDATE enquiries SET status = ?, notes = ?, updated_at = datetime('now') WHERE id = ?")
      .bind(status, String(form.get('notes') ?? '').slice(0, 2000), id).run();
    return new Response(null, { status: 303, headers: { Location: '/admin' } });
  }
  if (request.method !== 'GET') return new Response('Method not allowed', { status: 405 });

  const q = (url.searchParams.get('q') ?? '').trim().slice(0, 45);
  const status = url.searchParams.get('status') ?? '';
  const [list, counts] = await env.DB.batch([
    env.DB.prepare(`SELECT * FROM enquiries
      WHERE (?1 = '' OR instr(lower(name || ' ' || phone || ' ' || email || ' ' || reference), lower(?1)) > 0)
      AND (?2 = '' OR status = ?2) ORDER BY id DESC LIMIT 100`).bind(q, status),
    env.DB.prepare('SELECT status, COUNT(*) AS total FROM enquiries GROUP BY status'),
  ]);

  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Admin</title>
<style>body{background:#0b0b0b;color:#f4f4f2;font:16px system-ui;max-width:720px;margin:auto;padding:16px}
a{color:inherit}article{border-top:1px solid #555;padding:16px 0;overflow-wrap:anywhere}
input,select,textarea,button{font:inherit;background:#161616;color:inherit;border:1px solid #666;padding:10px;margin:4px 0;width:100%;box-sizing:border-box}</style></head><body>
<h1>Enquiries</h1>
<p>${counts.results.map((c) => `${esc(c.status)}: ${esc(c.total)}`).join(' · ') || 'No enquiries yet'}</p>
<form method="get" action="/admin">
<input name="q" value="${esc(q)}" placeholder="Name, phone, email or reference">
<select name="status"><option value="">All statuses</option>${STATUSES.map((s) => `<option${s === status ? ' selected' : ''}>${s}</option>`).join('')}</select>
<button>Search</button></form>
${list.results.map(card).join('') || '<p>No matching enquiries.</p>'}
</body></html>`, { headers });
}