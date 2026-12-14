import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Reads dist/_headers when a build exists, otherwise public/_headers (the file Vite copies to dist).
const root = new URL('../', import.meta.url);
const built = new URL('dist/_headers', root);
const path = process.env.HEADERS_FILE || fileURLToPath(existsSync(built) ? built : new URL('public/_headers', root));
const text = readFileSync(path, 'utf8');

test('the headers file sets the three security headers for every path', () => {
  assert.match(text, /^\/\*\s*$/m);
  assert.match(text, /^\s+X-Frame-Options:\s*DENY\s*$/m);
  assert.match(text, /^\s+Content-Security-Policy:.*frame-ancestors 'none'/m);
  assert.match(text, /^\s+X-Content-Type-Options:\s*nosniff\s*$/m);
});

test('the policy blocks inline scripts and styles', () => {
  const csp = text.match(/Content-Security-Policy:\s*(.*)/)[1];
  assert.match(csp, /script-src 'self'(;|$)/);
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval/);
});

test('every page carries the meta policy without frame-ancestors', () => {
  for (const f of ['index', 'about', 'changes', 'methods']) {
    const html = readFileSync(new URL(`${f}.html`, root), 'utf8');
    const m = html.match(/http-equiv="Content-Security-Policy" content="([^"]*)"/);
    assert.ok(m, `${f}.html has a CSP meta tag`);
    assert.doesNotMatch(m[1], /frame-ancestors/);
  }
});
