# Hosting the dashboard

The site is static files built by `npm run build` in `web/` (output `web/dist`). Two hosts work from the same repository.

## Cloudflare Pages (the chosen host, decision 153: it serves the security headers)

1. Create a free Cloudflare account and a Pages project connected to the GitHub repository `MurrayLane/carrying-capacity-dashboard`, branch `main`.
2. Build settings: root directory `web`; build command `npm ci && npm run build`; output directory `dist`; Node version 22 (`web/.node-version` holds `22`, which Cloudflare reads; `NODE_VERSION=22` as an environment variable does the same).
3. Custom domains: add `carryingcapacity.com.au`, `www.carryingcapacity.com.au` and `dashboard.carryingcapacity.com.au` in the Pages project; Cloudflare gives the DNS records to set at the registrar (a CNAME per name to the project's `pages.dev` address, or move the domain's nameservers to Cloudflare and it sets them itself). HTTPS is issued automatically.
4. The file `web/public/_headers` is copied to `dist/_headers` and Cloudflare serves it, so every page returns `X-Frame-Options: DENY`, `Content-Security-Policy` with `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` and a `Permissions-Policy`.
5. Keep the GitHub Action: it tests on every push; Cloudflare deploys on the same push.

## GitHub Pages (simpler, but no custom headers)

1. Repository Settings, Pages, Source: GitHub Actions. The workflow `.github/workflows/pages.yml` already builds and deploys `web/dist`; the site appears at `https://murraylane.github.io/carrying-capacity-dashboard/`.
2. Custom domain: add a file `web/public/CNAME` containing one line, `dashboard.carryingcapacity.com.au` (or the apex), set the same name in Settings, Pages, Custom domain, and point the DNS at GitHub (a CNAME to `murraylane.github.io` for a subdomain; for the apex the A records 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153). Tick Enforce HTTPS once the certificate is issued.
3. GitHub Pages ignores `_headers`, so the clickjacking headers are not returned; the content-security-policy meta tag on each page still applies, but a page can be framed. If a security scan must come back clean, use Cloudflare Pages.

## After the switch

* Retire the old Tomcat server at `dashboard.carryingcapacity.com.au` once the DNS points at the new host (its operator does this).
* The About page's contact line is a placeholder for the author to fill.
* `npm test` runs the 120-case regression against the original program, the release tests, the Since 2011 data test and the headers test on every push.
