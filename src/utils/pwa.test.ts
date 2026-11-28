import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('PWA manifest contains valid progressive web app configuration', () => {
  const manifestPath = path.resolve(process.cwd(), 'public/manifest.webmanifest');
  assert.ok(fs.existsSync(manifestPath), 'manifest.webmanifest must exist in public directory');

  const content = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(content.name, 'Interactive Weekly To-Do Dashboard');
  assert.equal(content.short_name, 'Weekly To-Do');
  assert.equal(content.display, 'standalone');
  assert.equal(content.start_url, '/');
  assert.ok(Array.isArray(content.icons), 'icons must be an array');
  assert.ok(content.icons.length >= 2, 'must provide multiple icon resolutions');
});

test('Service worker script defines offline precache and fetch strategies', () => {
  const swPath = path.resolve(process.cwd(), 'public/sw.js');
  assert.ok(fs.existsSync(swPath), 'sw.js must exist in public directory');

  const swContent = fs.readFileSync(swPath, 'utf8');
  assert.ok(swContent.includes('CACHE_NAME'), 'sw.js must define cache name');
  assert.ok(swContent.includes('addEventListener(\'install\''), 'sw.js must handle install event');
  assert.ok(swContent.includes('addEventListener(\'activate\''), 'sw.js must handle activate event');
  assert.ok(swContent.includes('addEventListener(\'fetch\''), 'sw.js must handle fetch event');
  assert.ok(swContent.includes('/manifest.webmanifest'), 'sw.js must precache manifest');
  assert.ok(swContent.includes('/assets/'), 'sw.js must handle static hashed assets');
});

test('GitHub Actions CI workflow enforces cross-LTS matrix and concurrency', () => {
  const ciPath = path.resolve(process.cwd(), '.github/workflows/ci.yml');
  assert.ok(fs.existsSync(ciPath), 'ci.yml must exist');

  const ciContent = fs.readFileSync(ciPath, 'utf8');
  assert.ok(ciContent.includes('concurrency:'), 'CI must configure concurrency management');
  assert.ok(ciContent.includes('cancel-in-progress: true'), 'CI must cancel in-progress runs');
  assert.ok(ciContent.includes('node-version: [20, 22]'), 'CI must test against Node 20 and 22 matrix');
  assert.ok(ciContent.includes('dist/sw.js'), 'CI must verify service worker build artifact');
});

test('Vercel and Nginx configuration include service worker headers and CSP', () => {
  const vercelPath = path.resolve(process.cwd(), 'vercel.json');
  assert.ok(fs.existsSync(vercelPath), 'vercel.json must exist');
  const vercelContent = fs.readFileSync(vercelPath, 'utf8');
  assert.ok(vercelContent.includes('/sw.js'), 'vercel.json must configure sw.js headers');
  assert.ok(vercelContent.includes('Service-Worker-Allowed'), 'vercel.json must set Service-Worker-Allowed');

  const nginxPath = path.resolve(process.cwd(), 'nginx.conf');
  assert.ok(fs.existsSync(nginxPath), 'nginx.conf must exist');
  const nginxContent = fs.readFileSync(nginxPath, 'utf8');
  assert.ok(nginxContent.includes('location = /sw.js'), 'nginx.conf must have dedicated sw.js location block');
});
