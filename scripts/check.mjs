import { readFile, readdir } from 'node:fs/promises';
import { Marked } from 'marked';
import { pages, slugify } from '../site.config.mjs';

const parser = new Marked();
const known = new Map();
const errors = [];
for (const page of pages) {
  const source = await readFile(`pages/${page.slug}.md`, 'utf8');
  const tokens = parser.lexer(source);
  const headings = new Set(), uses = new Map();
  let top = 0;
  parser.walkTokens(tokens, token => {
    if (token.type !== 'heading') return;
    if (token.depth === 1) top++;
    const seed = slugify(token.text), count = uses.get(seed) || 0;
    uses.set(seed, count + 1);
    headings.add(count ? `${seed}-${count}` : seed);
  });
  if (top !== 1) errors.push(`${page.slug}: expected one H1, found ${top}`);
  if (source.length < 500) errors.push(`${page.slug}: empty or placeholder guide`);
  if (/\b(?:TODO|FIXME|TBD)\b/.test(source)) errors.push(`${page.slug}: unresolved placeholder`);
  known.set(page.slug, { source, tokens, headings });
}
const files = (await readdir('pages')).filter(file => file.endsWith('.md')).map(file => file.slice(0, -3));
if (new Set(pages.map(page => page.slug)).size !== pages.length) errors.push('Duplicate navigation slug');
for (const file of files) if (!known.has(file)) errors.push(`${file}: absent from navigation`);
let links = 0;
for (const [slug, page] of known) {
  parser.walkTokens(page.tokens, token => {
    if (token.type !== 'link' && token.type !== 'image') return;
    links++;
    const href = token.href;
    if (/^https?:\/\//.test(href)) return;
    const match = href.match(/^(?:([a-z0-9-]+)\.md)?(#[a-z0-9-]+)?$/);
    if (!match || (!match[1] && !match[2])) { errors.push(`${slug}: unsupported local link ${href}`); return; }
    const target = known.get(match[1] || slug);
    if (!target) { errors.push(`${slug}: missing linked page ${href}`); return; }
    if (match[2] && !target.headings.has(match[2].slice(1))) errors.push(`${slug}: missing anchor ${href}`);
  });
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Checked ${pages.length} guides and ${links} links; no missing local pages or anchors.`);
