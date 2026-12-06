# Site Components Implementation Report

Implemented 2026-12-06.

## Decisions

- Used `https://www.cdj-builders.dev/schedula` as the production origin and `/schedula/index.html` as the canonical homepage, matching the supplied URL and existing Vercel redirects.
- Added `www.cdj-builders.dev` to the no-third-party checker's host allowlist because it is the site's own production domain, not a third-party service.
- Added homepage Open Graph and Twitter metadata. Their preview image uses the root `Schedula.png` at `/schedula/Schedula.png`.
- Kept the existing homepage and application page titles/descriptions. Marked application routes `noindex, nofollow` and listed only the public landing page in the sitemap.
- Kept `/admin/` out of crawler access. The custom 404 page also declares `noindex`.
- Removed `novalidate` from the demo and team proposal forms so required fields receive browser validation. Existing JavaScript validation remains for custom constraints.
- Added in-memory per-IP limits to public signup/login/PIN verification and PIN request endpoints, using the existing Express rate-limit dependency and current proxy configuration. PIN requests allow 3 attempts per 15 minutes; other protected auth attempts allow 10 per 15 minutes. This supplements the global API limit without adding a CAPTCHA service or new secrets.
- Did not add CAPTCHA or a honeypot: the public demo stores data only in the visitor's browser, and the only server-side account flows now have route-level IP limits.
- Added the metadata assets and error page to the existing public build copy list.

## Files changed

- `index.html`, all files in `pages/`, `scripts/build-public.js`
- `backend/routes/auth.js`
- `scripts/allowed-hosts.txt`
- `robots.txt`, `sitemap.xml`, `404.html`

## Limitations

- Rate limits are per process and IP. Multiple API instances do not share counters; a distributed limiter would be needed if abuse persists at scale.
- The sitemap intentionally contains only the landing page because the other current pages are account-gated application screens.
- Deployment behavior and social preview rendering still depend on the custom domain serving the Vercel project and the image URL being publicly reachable.
