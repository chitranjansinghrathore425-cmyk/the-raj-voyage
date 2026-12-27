const json = (data, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

const text = (v, max) => String(v ?? '').trim().slice(0, max);
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);
const makeReference = () => {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  return 'RV-' + Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => chars[b % 32]).join('');
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/enquiries') return json({ error: 'Not found' }, 404);
    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
    if (request.headers.get('Origin') !== url.origin) return json({ error: 'Forbidden' }, 403);
    if (!request.headers.get('Content-Type')?.startsWith('application/json')) return json({ error: 'Invalid request' }, 415);

    const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
    const { success } = await env.LIMITER.limit({ key: ip });
    if (!success) return json({ error: 'Too many requests. Please wait a minute.' }, 429);

    try {
      const raw = await request.text();
      if (raw.length > 5000) return json({ error: 'Request too large' }, 413);
      let b;
      try { b = JSON.parse(raw); } catch { return json({ error: 'Invalid request' }, 400); }
      if (!b || b.website) return json({ error: 'Invalid request' }, 400);

      const e = {
        name: text(b.name, 100), email: text(b.email, 150), phone: text(b.phone, 20),
        nationality: text(b.nationality, 60), destinations: text(b.destinations, 200),
        arrival: text(b.arrival, 10), departure: text(b.departure, 10),
        adults: Number(b.adults), children: Number(b.children || 0),
        hotel: text(b.hotel, 100), transport: text(b.transport, 100),
        budget: text(b.budget, 60), requests: text(b.requests, 600),
      };
      const today = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const valid =
        e.name && e.destinations &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.email) &&
        /^\+?[\d\s()-]{7,20}$/.test(e.phone) &&
        isDate(e.arrival) && isDate(e.departure) && e.arrival >= today && e.departure >= e.arrival &&
        Number.isInteger(e.adults) && e.adults >= 1 && e.adults <= 50 &&
        Number.isInteger(e.children) && e.children >= 0 && e.children <= 50;
      if (!valid) return json({ error: 'Please check your dates and contact details.' }, 400);

      const reference = makeReference();
      const columns = ['reference', ...Object.keys(e)];
      await env.DB.prepare(`INSERT INTO enquiries (${columns.join(',')}) VALUES (${columns.map(() => '?').join(',')})`)
        .bind(reference, ...Object.values(e))
        .run();
      return json({ reference }, 201);
    } catch (err) {
      console.error(err);
      return json({ error: 'Could not save your enquiry. Please use WhatsApp.' }, 500);
    }
  },
};