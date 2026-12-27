# The Raj Voyage: architecture

## 1. System
One Cloudflare Worker serves the React build (static assets) and `/api/*`, with D1 behind it.
This replaces Pages + a separate Worker: Cloudflare now steers new projects to Workers, and one origin means no CORS.
Public pages are a React SPA. Phase 5 adds per-route meta tags (injected by the Worker) and a sitemap.

## 2. Folders (target)
    src/            React app: pages/, components/, admin/ (lazy-loaded), data.js
    worker/         index.js, routes/{enquiries,lookup,admin}.js, lib/{auth,validate,ratelimit}.js
    migrations/     D1 SQL
    public/images/  your licensed photographs
    wrangler.jsonc

## 3. Database
    destinations(id, slug UNIQUE, name, intro, attractions_json, days, published)
    packages(id, slug UNIQUE, title, days, price_inr NULL, is_sample, overview,
             inclusions_json, exclusions_json, travel_info, image, published, deleted_at)
    package_destinations(package_id, destination_id)
    itinerary_days(id, package_id, day_no, title, body)
    customers(id, name, email, phone_e164)
    enquiries(id, reference UNIQUE, kind 'tour'|'custom', customer_id, package_id NULL,
             arrival, departure, adults, children, stay_category, budget, interests_json,
             notes, price_snapshot_inr, status, created_at)
    status_history(id, enquiry_id, from_status, to_status, admin_id, at)
    admins(id, email UNIQUE, pw_hash, pw_salt)
    sessions(token_hash, admin_id, expires_at)
    content(key PRIMARY KEY, value, updated_at)
    rate_limits(key, window_start, count)

## 4. Booking workflow
Tour, dates, travellers, stay, requests, contact, review, submit.
The Worker validates everything, checks Turnstile and rate limit, reads the price from D1
(never from the browser), and creates a random reference such as RV-7K3M9QXD2P.
Lookup needs reference AND email, and returns status only.
New enquiry > Under review > Quotation sent > Awaiting confirmation > Confirmed > Completed.
Cancelled is possible before Completed. Only an admin changes status. An enquiry is not a reservation.

## 5. Admin security
- Unlinked /admin route; hiding it is convenience, so every admin API checks the session.
- First admin created from a secret-protected setup step; no password in code.
- PBKDF2 (Web Crypto) with per-user salt. Test CPU time on the free plan early.
- Random session token in an HttpOnly, Secure, SameSite=Strict cookie; only its hash is stored.
- Origin check on writes, login lockout, prepared statements, secrets via `wrangler secret`.
- Optional extra layer: Cloudflare Access on /admin and /api/admin.

## 6. Free-tier deployment
GitHub push > Workers Builds > `npm run build` > `npx wrangler deploy`.
The free plan has 100,000 Worker requests a day; static asset requests are free.
Check current D1 limits before launch. A custom domain is a paid registration.

## 7. Android-only setup
Use GitHub Codespaces in Chrome (monthly free quota; stop it when idle).
Wrangler's local runtime does not run natively in Termux.
