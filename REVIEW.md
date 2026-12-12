# Wallet Radar release notes

Wallet lookup now starts on the homepage. The dashboard uses IBM Plex, a total visibility switch, sticky navigation and a mobile flow list. The switch masks only the displayed total, not individual holdings or transaction details.

## Verification

Run `npm ci` and `npm run build`, then run `node tests/entry.mjs`, `node tests/filters.mjs`, `node tests/type.mjs` and `node tests/cache.mjs` with Node 22.22 or newer. The entry test reads the production build. `tests/local.cjs` optionally serves that build on a local Unix socket.

The server shares in-flight requests for the same cache key within a process. The cache test checks simultaneous lookups, network and history depth isolation, expiry and recovery after failure. The cache is not shared across instances.

The public Ethereum lookup and mobile Chromium search succeeded in testing. A blank screen was reported on iPhone Safari and remains unresolved. A successful HTTP response alone is not evidence that Safari renders the page.

## Providers

Keep ALCHEMY_API_KEY server-side. Never commit credentials. `tests/ankr-check.mjs` is an optional live probe requiring a separately configured ANKR_API_KEY. It consumes provider requests and does not enable automatic fallback. Ankr coverage is not yet verified.
