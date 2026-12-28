const PLACES = ['jaipur', 'udaipur', 'jodhpur', 'jaisalmer', 'pushkar', 'mount-abu', 'bikaner', 'ranthambore', 'chittorgarh', 'bundi'];
const SLOTS = ['hero', ...PLACES];
const JOURNEYS = ['Jaipur Royal Heritage Experience', 'Udaipur Lake and Palace Journey', 'Jodhpur Blue City Discovery', 'Jaisalmer Desert Escape', 'Royal Rajasthan Grand Tour', 'Rajasthan Golden Triangle Journey'];
const ITEMS = [
  ...PLACES.map((p) => ({ key: `destination:${p}`, label: p, fields: ['intro', 'days'] })),
  ...JOURNEYS.map((j) => ({ key: `journey:${j}`, label: j, fields: ['price', 'days', 'overview'] })),
];
const MAX = 500 * 1024;
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const digest = async (v) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));

async function readContent(env) {
  const { results } = await env.DB.prepare('SELECT key, value FROM content').all();
  return Object.fromEntries(results.map((r) => [r.key, JSON.parse(r.value)]));
}

export async function publicContent(env) {
  return Response.json(await readContent(env), { headers: { 'Cache-Control': 'no-store' } });
}

export async function image(request, env) {
  const slot = new URL(request.url).pathname.match(/^\/images\/([a-z-]+)\.jpg$/)?.[1];
  const row = slot && await env.DB.prepare('SELECT type, data FROM images WHERE slot = ?').bind(slot).first();
  if (!row) return env.ASSETS.fetch(request);
  return new Response(new Uint8Array(row.data), {
    headers: { 'Content-Type': row.type, 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' },
  });
}

function imageType(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  if (String.fromCharCode(...b.slice(8, 12)) === 'WEBP') return 'image/webp';
  return null;
}

async function authorised(request, env) {
  const [type, value] = (request.headers.get('Authorization') ?? '').split(' ');
  if (type !== 'Basic' || !value) return false;
  let decoded;
  try { decoded = atob(value); } catch { return false; }
  const [a, b] = await Promise.all([digest(decoded.slice(decoded.indexOf(':') + 1)), digest(env.ADMIN_PASSWORD)]);
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0;
}

export async function cms(request, env) {
  const url = new URL(request.url);
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (!(await env.ADMIN_LIMITER.limit({ key: ip })).success) return new Response('Too many requests', { status: 429 });
  if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 16) return new Response('Admin password is not configured', { status: 503 });
  if (!(await authorised(request, env))) {
    return new Response('Login required', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Admin", charset="UTF-8"' } });
  }

  if (request.method === 'POST') {
    if (request.headers.get('Origin') !== url.origin) return new Response('Forbidden', { status: 403 });
    if (Number(request.headers.get('Content-Length')) > MAX + 10000) return new Response('Photo must be under 500 KB', { status: 413 });
    const form = await request.formData();
    const slot = String(form.get('slot') ?? '');
    const item = ITEMS.find((i) => i.key === form.get('key'));
    if (SLOTS.includes(slot)) {
      const file = form.get('photo');
      if (!file?.size || file.size > MAX) return new Response('Choose a photo under 500 KB', { status: 400 });
      const bytes = new Uint8Array(await file.arrayBuffer());
      const type = imageType(bytes);
      if (!type) return new Response('Only JPG, PNG or WEBP photos', { status: 400 });
      await env.DB.prepare('INSERT OR REPLACE INTO images (slot, type, data) VALUES (?, ?, ?)').bind(slot, type, bytes.buffer).run();
    } else if (item) {
      const value = {};
      for (const f of item.fields) {
        const v = String(form.get(f) ?? '').trim().slice(0, f === 'intro' || f === 'overview' ? 600 : 60);
        if (v) value[f] = v;
      }
      await env.DB.prepare('INSERT OR REPLACE INTO content (key, value) VALUES (?, ?)').bind(item.key, JSON.stringify(value)).run();
    } else return new Response('Invalid request', { status: 400 });
    return new Response(null, { status: 303, headers: { Location: '/admin/content?saved=1' } });
  }

  const saved = await readContent(env);
  const photos = SLOTS.map((s) => `<form method="post" enctype="multipart/form-data"><h3>${s}</h3>
<img src="/images/${s}.jpg" alt="No photo yet">
<input type="hidden" name="slot" value="${s}"><input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required><button>Upload</button></form>`).join('');
  const texts = ITEMS.map((i) => `<form method="post"><h3>${esc(i.label)}</h3><input type="hidden" name="key" value="${esc(i.key)}">
${i.fields.map((f) => `<label>${f}<textarea name="${f}" rows="${f === 'intro' || f === 'overview' ? 3 : 1}">${esc(saved[i.key]?.[f])}</textarea></label>`).join('')}<button>Save</button></form>`).join('');

  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Admin content</title>
<style>body{background:#111;color:#eee;font:16px system-ui;max-width:640px;margin:auto;padding:16px}form{border-top:1px solid #555;padding:12px 0}
img{max-width:160px;display:block}input,textarea,button{font:inherit;width:100%;box-sizing:border-box;padding:10px;margin:4px 0}a{color:inherit}</style></head><body>
<p><a href="/admin">← Enquiries</a></p>${url.searchParams.has('saved') ? '<p><b>Saved ✓</b></p>' : ''}
<h1>Photos</h1>${photos}<h1>Prices and descriptions</h1><p>Leave a box empty to keep the default.</p>${texts}</body></html>`, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'same-origin',
      'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
    },
  });
}