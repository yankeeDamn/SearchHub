# SearchHub

Compare category search results from Amazon India and Flipkart in one Chrome extension. Vanilla HTML, CSS and JavaScript; no backend, account, API keys or runtime libraries.

## Install (Chrome desktop 116+)

1. Download this repository branch as ZIP and extract it.
2. Open chrome://extensions, enable Developer mode and select Load unpacked.
3. Choose the extracted directory containing manifest.json.
4. Pin SearchHub, open it and search (e.g. black guitar or Samsung phone). Use Expand for a full browser tab.

## Features

Parallel user-initiated searches, numeric INR sorting, combined and portal-specific views, per-portal low-price summaries, product links, independent error reporting, 30-minute local cache per portal/query, refresh-free filter tabs, and a clear-cache control. Results are category listings, not verified identical SKU matches. The Lowest Price badge means lowest among all retrieved listings, not lowest across the entire market. Compare model, size, condition, shipping and final checkout price yourself.

## Data access and limitations

This is a prototype for authorized testing. Obtain permission and review both marketplaces' terms before enabling automated retrieval or distributing this extension. The first live search requires explicit confirmation that access is authorized; this is not a substitute for permission. Public HTML may change, omit prices, require JavaScript or return HTTP errors or CAPTCHA. SearchHub does not bypass access controls, retry blocks, use credentials, proxies or private endpoints. If a portal fails, its ordinary search link remains available. No prices are invented. Selectors are heuristic and not live-verified. No affiliate tags are inserted. Search terms are sent to both portals on a live search; product images may contact their image hosts. Successful results and queries are stored locally for up to 30 minutes for reuse, with expired entries removed on later searches or by Clear local data. No analytics or external SearchHub server.

## Architecture

- background.js: fetch, messaging, per-portal caching and error handling.
- offscreen.html / offscreen.js: DOMParser in a Chrome offscreen document (MV3 workers lack DOM APIs).
- parsers/: independent selectors and normalization helpers.
- popup.html / popup.js / popup.css: accessible comparison UI; full-tab view uses the same code.
- tests/: synthetic HTML fixtures (not live marketplace data) and unit tests.

## Verification

Run node --test tests/core.test.js with Node 20+. For parser fixture tests, load the unpacked extension then open the extension's tests/fixtures.html page (copy its ID from chrome://extensions and navigate to chrome-extension://ID/tests/fixtures.html). All fixtures must pass. For live acceptance, only with authorized access: search a category, check portal status, inspect links and prices, repeat the search to verify cache, test each filter and Expand, and verify behavior when a portal is blocked. This repository does not claim live portal acceptance.
