import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pages, normalizeBase } from '../site.config.mjs';

test('invalid mount paths cannot inject HTML or escape the site', () => {
  for (const base of ['https://example.test/', '//evil/', '/../../', '/dart/docs', '/"x/']) {
    assert.throws(() => normalizeBase(base));
  }
});

for (const base of ['/', '/laravel-dart-docs/', '/dart/docs/']) {
  test(`all rendered pages, assets, search, and links resolve at ${base}`, async () => {
    const built = spawnSync(process.execPath, ['scripts/build.mjs'], {
      env: { ...process.env, DOCS_BASE_PATH: base }, encoding: 'utf8',
    });
    assert.equal(built.status, 0, built.stderr);
    const search = JSON.parse(await readFile('dist/search-index.json', 'utf8'));
    assert.equal(search.length, pages.length);
    assert.ok(search.find(page => page.slug === 'inertia').text.includes('Inertia.defer'));
    const htmlCache = new Map();
    for (const page of pages) htmlCache.set(page.slug, await readFile(`dist/${page.slug}/index.html`, 'utf8'));
    for (const [slug, html] of htmlCache) {
      assert.ok(html.includes(`data-base="${base}"`));
      assert.ok(html.includes('aria-current="page"'));
      assert.ok(html.includes('id="content"'));
      assert.ok(!html.includes('http://localhost:'));
      for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
        const url = match[1];
        if (/^https?:/.test(url)) continue;
        if (url.startsWith('#')) {
          assert.ok(html.includes(`id="${url.slice(1)}"`), `${slug}: broken ${url}`);
          continue;
        }
        assert.ok(url.startsWith(base), `${slug}: link escaped mount: ${url}`);
        const [path, anchor] = url.slice(base.length).split('#');
        const target = resolve('dist', path, path.endsWith('/') ? 'index.html' : '');
        assert.ok((await stat(target)).isFile(), `${slug}: missing file ${target}`);
        if (anchor) assert.ok((await readFile(target, 'utf8')).includes(`id="${anchor}"`));
      }
    }
    for (const result of search) assert.ok(result.url.startsWith(base));
    const routing = htmlCache.get('routing');
    assert.ok(routing.includes('class="copy-code"'));
    assert.ok(routing.includes('language-dart'));
  });
}
