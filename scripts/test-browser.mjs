import { chromium } from '@playwright/test';
import { spawn, spawnSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';

const base = '/dart/docs/';
const port = 4193;
const origin = `http://127.0.0.1:${port}`;
const built = spawnSync(process.execPath, ['scripts/build.mjs'], {
  env: { ...process.env, DOCS_BASE_PATH: base }, encoding: 'utf8',
});
assert.equal(built.status, 0, built.stderr);
const server = spawn(process.execPath, ['scripts/serve.mjs', '--no-build'], {
  env: { ...process.env, DOCS_BASE_PATH: base, PORT: String(port) },
  stdio: 'pipe',
});
let browser;
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(`${origin}${base}introduction/`)).ok) { ready = true; break; }
    } catch { /* Server is starting. */ }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.ok(ready, 'Preview server did not start.');
  browser = await chromium.launch({
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}),
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${origin}${base}introduction/`);
  await page.getByRole('heading', { name: 'Introduction', exact: true }).waitFor();
  await page.getByRole('button', { name: /Search documentation/ }).click();
  await page.getByRole('searchbox', { name: 'Search documentation' }).fill('inertia');
  await page.locator('.search-results a').first().waitFor();
  await page.waitForFunction(() => document.querySelector('.search-results strong')?.textContent === 'Inertia & React');
  await page.getByRole('searchbox').press('ArrowDown');
  await page.getByRole('searchbox').press('Enter');
  await page.waitForURL('**/inertia/');
  await page.getByRole('heading', { name: 'Inertia & React', exact: true }).waitFor();
  const before = await page.locator('html').getAttribute('data-theme');
  await page.getByRole('button', { name: 'Switch color theme' }).click();
  const after = await page.locator('html').getAttribute('data-theme');
  assert.notEqual(before, after);
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'), after);
  await page.locator('.copy-code').first().click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await page.locator('.code-block code').first().textContent());
  await page.getByRole('button', { name: 'Switch color theme' }).click();
  await mkdir('test-results', { recursive: true });
  await page.screenshot({ path: 'test-results/desktop.png', fullPage: false });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${origin}${base}introduction/`);
  assert.equal(await page.getByRole('button', { name: 'Toggle documentation navigation' }).getAttribute('aria-expanded'), 'false');
  await page.getByRole('button', { name: 'Toggle documentation navigation' }).click();
  await page.locator('#sidebar').getByRole('link', { name: 'macOS setup', exact: true }).click();
  await page.waitForURL('**/macos/');
  await page.getByRole('heading', { name: 'macOS setup', exact: true }).waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Mobile page overflows horizontally.');
  await page.screenshot({ path: 'test-results/mobile.png', fullPage: false });
  assert.deepEqual(errors, [], 'Unexpected browser errors.');
  console.log('Browser checks passed: nested mount, search/keyboard navigation, theme persistence, exact code copy, mobile menu and overflow.');
} finally {
  await browser?.close();
  server.kill('SIGTERM');
  await new Promise(resolve => server.exitCode !== null ? resolve() : server.once('exit', resolve));
}
