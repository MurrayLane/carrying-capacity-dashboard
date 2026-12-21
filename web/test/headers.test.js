import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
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
  for (const f of ['index.html', 'methods.html', 'public/404.html', 'public/about.html', 'public/changes.html', 'public/mockup.html']) {
    const html = readFileSync(new URL(f, root), 'utf8');
    const m = html.match(/http-equiv="Content-Security-Policy" content="([^"]*)"/);
    assert.ok(m, `${f} has a CSP meta tag`);
    assert.doesNotMatch(m[1], /frame-ancestors/);
  }
});

test('every built page carries the meta policy (when a build exists)', { skip: !existsSync(new URL('dist/index.html', root)) }, () => {
  const pages = readdirSync(new URL('dist/', root)).filter(f => f.endsWith('.html')).sort();
  assert.deepEqual(pages, ['404.html', 'about.html', 'changes.html', 'index.html', 'methods.html', 'mockup.html']);
  for (const f of pages) assert.match(readFileSync(new URL(`dist/${f}`, root), 'utf8'), /http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self';/, f);
});
