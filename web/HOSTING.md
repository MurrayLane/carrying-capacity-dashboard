# Hosting the dashboard

The site is static files built by `npm run build` in `web/` (output `web/dist`). Two hosts work from the same repository.

## Cloudflare Pages (an alternative: it serves the security headers; decision 153, amended by 159)

1. Create a free Cloudflare account and a Pages project connected to the GitHub repository `MurrayLane/carrying-capacity-dashboard`, branch `main`.
2. Build settings: root directory `web`; build command `npm ci && npm run build`; output directory `dist`; Node version 22 (`web/.node-version` holds `22`, which Cloudflare reads; `NODE_VERSION=22` as an environment variable does the same).
3. Custom domains: add `carryingcapacity.com.au`, `www.carryingcapacity.com.au` and `dashboard.carryingcapacity.com.au` in the Pages project; Cloudflare gives the DNS records to set at the registrar (a CNAME per name to the project's `pages.dev` address, or move the domain's nameservers to Cloudflare and it sets them itself). HTTPS is issued automatically.
4. The file `web/public/_headers` is copied to `dist/_headers` and Cloudflare serves it, so every page returns `X-Frame-Options: DENY`, `Content-Security-Policy` with `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` and a `Permissions-Policy`.
5. Keep the GitHub Action: it tests on every push; Cloudflare deploys on the same push.

## GitHub Pages (the host in use, decision 159; no custom headers)

1. Repository Settings, Pages, Source: GitHub Actions. The workflow `.github/workflows/pages.yml` already builds and deploys `web/dist`; the site appears at `https://murraylane.github.io/carrying-capacity-dashboard/`.
2. Custom domain (step by step in `qa/DOMAIN_SETUP.md`): no CNAME file is needed, because a site published by GitHub Actions ignores it; the name is set in Settings, Pages, Custom domain. Claim the name first at https://github.com/settings/pages (Add a domain, then a TXT record at the DNS host), so no one else can take it. The domain's DNS must be served by a host the owner controls (the registrar's DNS or Cloudflare), with a CNAME from `dashboard` to `murraylane.github.io`; for the apex the A records 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153. Tick Enforce HTTPS once the certificate is issued. The github.io address then forwards to the custom domain.
   `web/public/404.html` sends any address the site does not have, old links included, to the dashboard at the root of the domain.
3. GitHub Pages ignores `_headers`, so the clickjacking headers are not returned; the content-security-policy meta tag on each page still applies, but a page can be framed. If a security scan must come back clean, use Cloudflare Pages.

## After the switch

* The old server at `dashboard.carryingcapacity.com.au` (131.181.116.10) stops receiving visitors once the DNS points at GitHub; QUT can then switch it off.
* `npm test` runs the 120-case regression against the original program, the release tests, the Since 2011 data test and the headers test on every push.
