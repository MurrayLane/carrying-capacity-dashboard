# B156 report: site hardening (headers, content security policy, dependency audit)

## Result
The clickjacking finding is closed by a `frame-ancestors 'none'` policy and an `X-Frame-Options: DENY` header in `web/public/_headers`. The policy needs no `'unsafe-inline'` for scripts or styles. `npm test` passes (51 tests: the 48 existing plus 3 new). `npm run build` passes.

## Headers as written (`web/public/_headers`)
```
/*
  X-Frame-Options: DENY
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; worker-src 'self'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=()
```
`style-src` is tightened to `'self'` (see inline findings). Vite copies `public/_headers` to `dist/_headers`: confirmed, the built file is identical.

## Meta fallback
Each of `index.html`, `about.html`, `changes.html`, `methods.html` has a `<meta http-equiv="Content-Security-Policy">` with the same policy minus `frame-ancestors`, plus a comment saying browsers ignore `frame-ancestors` in a meta tag. All four are present in `dist/`.

## Inline code findings
- Inline `<script>`: none in any page (each loads one module file). Vite adds no inline script.
- Inline `<style>` blocks: none. Built CSS is one external file.
- `style=` attributes: none in the HTML. The JavaScript helper `h()` in `web/src/lib.js` set them with `setAttribute('style', ...)` for 11 elements (legend and tooltip swatches, rail marks, meter bar, spacing on a few headings, captions and cards). A style attribute is blocked by `style-src 'self'`. Change made: `h()` now assigns `el.style.cssText = v` for the `style` key. Setting styles through the style object is allowed by the policy, so the appearance is unchanged and `'unsafe-inline'` for styles is not needed. The other places that set styles (`charts.js` fill, tooltip position, `dashboard.js` default mark) already used the style object.
- `innerHTML` is used only for help text shipped with the site; none of it contains `style=` or scripts.
- Worker is a separate module file (`worker-*.js`), covered by `worker-src 'self'`. No `blob:` or `eval`.

## Playwright results (Chrome 153, `dist` served locally, meta policy active)
- `index.html#r=2011&z=1`: worker loaded (1), hero capacity 40,450,144 (matches the baseline short-term figure for Australia, 40450143.64), meter bar width set (27.5974%), no CSP violation, no page error.
- `methods.html`, `changes.html`, `about.html`: render their headings, no console messages.
- The only console line was one 404 from the static server (the browser asking for a favicon that does not exist); it is not a policy event. A second run listing all responses with status 400 or above found none.
- Negative control: in the same page an inline script and a `setAttribute('style', ...)` were both blocked and reported, so the policy was active.

## New test
`web/test/headers.test.js` reads `dist/_headers` (falls back to `public/_headers` when there is no build) and asserts: `/*` block, `X-Frame-Options: DENY`, `frame-ancestors 'none'` in the policy, `X-Content-Type-Options: nosniff`, no `unsafe-inline` or `unsafe-eval`, and that each page's meta policy exists without `frame-ancestors`.

Wrong-value check: a scratch copy of `_headers` with the `X-Frame-Options` line removed (scratchpad, passed through the `HEADERS_FILE` variable) made the test fail ("did not match /^\s+X-Frame-Options:\s*DENY\s*$/m"); the real file passes.

## Dependencies
- Runtime: `hyperformula` ^3.0.0 (installed 3.5.0; its own dependencies are `chevrotain` and `tiny-emitter`, with `regexp-to-ast` below chevrotain).
- Dev: `vite` ^6.0.0 and `xlsx` 0.18.5.
- `npm audit --omit=dev --offline` printed "found 0 vulnerabilities". An audit normally asks the registry, and no network was available, so treat this as unconfirmed rather than a clean bill; no earlier lockfile audit is stored in the repository to quote. From general knowledge (not checked here), `xlsx` 0.18.5 has published advisories (prototype pollution, CVE-2023-30533; regular expression slowdown, CVE-2024-22363), fixed only in releases SheetJS ships from its own site. It is a dev dependency used by `scripts/build-data.mjs` at build time; it never ships to the browser (the built `dist/assets` do not contain it) and only reads the project's own workbook.

## Hosting
`_headers` is read by Cloudflare Pages and Netlify, which will serve the frame-ancestors policy and `X-Frame-Options`. GitHub Pages does not serve custom headers, so on GitHub Pages only the meta policy applies and the page can still be framed (a meta tag cannot carry `frame-ancestors`, and `X-Frame-Options` cannot be set in HTML). To close the clickjacking finding fully, deploy on Cloudflare Pages or Netlify. I could not confirm which host is in use.

## Changed files
- `web/public/_headers` (new)
- `web/index.html`, `web/about.html`, `web/changes.html`, `web/methods.html` (meta policy)
- `web/src/lib.js` (style handling in `h()`)
- `web/test/headers.test.js` (new)
- `web/dist/` was rebuilt by `npm run build`.
