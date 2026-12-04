import { readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { Marked } from 'marked';
import hljs from 'highlight.js';
import { pages, site, normalizeBase, slugify } from '../site.config.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'dist');
const base = normalizeBase(process.env.DOCS_BASE_PATH || '/');
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const link = slug => `${base}${slug}/`;
const brand = `<a class="brand" href="${link('introduction')}" aria-label="Laravel Dart documentation"><span class="brand-mark" aria-hidden="true">L<span>D</span></span><span>Laravel <strong>Dart</strong><small>DOCUMENTATION</small></span></a>`;
const searchIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>';

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(resolve(root, 'assets'), resolve(out, 'assets'), { recursive: true });
const search = [];

function template(page, body, headings, index, description) {
  const sidebar = site.groups.map(group => `<section class="nav-group"><h2>${escape(group.title)}</h2><ul>${group.pages.map(([slug,title]) => `<li><a ${slug === page.slug ? 'class="active" aria-current="page"' : ''} href="${link(slug)}">${escape(title)}</a></li>`).join('')}</ul></section>`).join('');
  const toc = headings.filter(h => h.depth === 2 || h.depth === 3).map(h => `<li class="depth-${h.depth}"><a href="#${h.id}">${escape(h.text)}</a></li>`).join('');
  const previous = pages[index - 1], next = pages[index + 1];
  return `<!doctype html>
<html lang="en" data-theme="light">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${escape(description)}"><meta name="color-scheme" content="light dark">
<title>${escape(page.title)} — Laravel Dart</title>
<link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${base}assets/site.css">
<script src="${base}assets/theme.js"></script>
<script type="module" src="${base}assets/site.js"></script></head>
<body data-base="${base}"><a class="skip-link" href="#content">Skip to content</a>
<header class="header">${brand}<div class="header-center"><span class="language-badge">Dart</span><span class="version">${site.version}</span></div>
<div class="header-actions"><button class="search-trigger" type="button" aria-haspopup="dialog">${searchIcon}<span>Search documentation</span><kbd>⌘ K</kbd></button><a class="source-link" href="${site.repository}" aria-label="Documentation on GitHub">GitHub ↗</a><button class="icon-button theme-toggle" type="button" aria-label="Switch color theme">◐</button><button class="icon-button menu-toggle" type="button" aria-controls="sidebar" aria-expanded="false" aria-label="Toggle documentation navigation">☰</button></div></header>
<div class="layout"><aside class="sidebar" id="sidebar"><div class="sidebar-status"><span class="status-dot"></span>Experimental release</div><nav aria-label="Documentation">${sidebar}</nav><a class="sidebar-footer" href="${site.starter}"><span>Start building</span><strong>Get the application starter ↗</strong></a></aside>
<main id="content"><div class="breadcrumbs"><span>Documentation</span><span>/</span><span>${escape(page.group)}</span></div><div class="article-wrap"><article>${body}</article><div class="article-meta"><a href="${site.repository}/edit/main/pages/${page.slug}.md">Improve this page ↗</a><span>Independent · Community maintained</span></div><nav class="page-pagination" aria-label="Adjacent pages">${previous ? `<a href="${link(previous.slug)}"><small>← PREVIOUS</small><strong>${escape(previous.title)}</strong></a>` : '<span></span>'}${next ? `<a href="${link(next.slug)}"><small>NEXT →</small><strong>${escape(next.title)}</strong></a>` : ''}</nav><footer>Laravel Dart is an independent, unofficial project by Lavertia. Laravel is a trademark of its respective owner. This site documents Dart APIs, not the PHP Laravel framework.</footer></div></main>
<aside class="toc"><h2>On this page</h2><nav aria-label="On this page"><ul>${toc}</ul></nav><div class="toc-note"><span>DART + LARAVEL IDEAS</span><p>Familiar conventions.<br>Explicit, typed APIs.</p><a href="${link('support')}">Explore feature support →</a></div></aside></div>
<div class="nav-backdrop" hidden></div><dialog class="search-dialog" aria-label="Search documentation"><form method="dialog"><label class="search-input-wrap">${searchIcon}<input id="search-input" type="search" placeholder="Search routes, Inertia, queues…" autocomplete="off" aria-label="Search documentation"><button class="close-search" type="submit" aria-label="Close search">Esc</button></label></form><p class="search-status" role="status" aria-live="polite">Search across ${pages.length} guides.</p><ul class="search-results"></ul><div class="search-footer">↑ ↓ to select <span>↵ to open</span><span>esc to close</span></div></dialog>
</body></html>`;
}

for (const [index, page] of pages.entries()) {
  const source = await readFile(resolve(root, 'pages', `${page.slug}.md`), 'utf8');
  const headings = [], used = new Map();
  const parser = new Marked({ gfm: true, breaks: false });
  parser.use({ renderer: {
    heading(token) {
      const raw = token.text.replace(/[`*_]/g, '');
      const seed = slugify(raw), count = used.get(seed) || 0;
      used.set(seed, count + 1);
      const id = count ? `${seed}-${count}` : seed;
      headings.push({ depth: token.depth, text: raw, id });
      const heading = this.parser.parseInline(token.tokens);
      return `<h${token.depth} id="${id}">${heading}${token.depth > 1 ? `<a class="heading-anchor" href="#${id}" aria-label="Link to ${escape(raw)}">#</a>` : ''}</h${token.depth}>`;
    },
    code(token) {
      const language = (token.lang || '').split(/\s/)[0];
      const highlighted = language && hljs.getLanguage(language)
        ? hljs.highlight(token.text, { language }).value : escape(token.text);
      return `<div class="code-block"><div class="code-label"><span>${escape(language || 'text')}</span><button type="button" class="copy-code" aria-label="Copy code">Copy</button></div><pre><code class="hljs language-${escape(language)}">${highlighted}</code></pre></div>`;
    },
    html(token) { return escape(token.text); },
    link(token) {
      let href = token.href;
      const internal = href.match(/^([a-z0-9-]+)\.md(#[a-z0-9-]+)?$/);
      if (internal) href = link(internal[1]) + (internal[2] || '');
      if (!/^(https?:|mailto:|#|\/)/.test(href)) {
        throw new Error(`Unsupported link in ${page.slug}: ${href}`);
      }
      if (/^\/\//.test(href)) throw new Error('Protocol-relative link rejected.');
      return `<a href="${escape(href)}"${token.title ? ` title="${escape(token.title)}"` : ''}>${this.parser.parseInline(token.tokens)}</a>`;
    },
  } });
  const rendered = parser.parse(source);
  const prose = source.replace(/```[\s\S]*?```/g, '').replace(/[#*`>|]/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim();
  const description = prose.replace(page.title, '').trim().slice(0, 180);
  const dir = resolve(out, page.slug);
  await mkdir(dir, { recursive: true });
  await writeFile(resolve(dir, 'index.html'), template(page, rendered, headings, index, description));
  search.push({ ...page, url: link(page.slug), description, text: prose.slice(0, 30000), headings });
}
await writeFile(resolve(out, 'search-index.json'), JSON.stringify(search));
await writeFile(resolve(out, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=${link('introduction')}"><title>Laravel Dart documentation</title></head><body><a href="${link('introduction')}">Open Laravel Dart documentation</a></body></html>`);
await writeFile(resolve(out, '.nojekyll'), '');
await writeFile(resolve(out, '404.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Page not found — Laravel Dart</title><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main><h1>Page not found</h1><p>The documentation page may have moved.</p><a href="${link('introduction')}">Open the documentation</a></main></body></html>`);
console.log(`Built ${pages.length} pages for ${base}`);
