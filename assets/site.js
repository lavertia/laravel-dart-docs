const base = document.body.dataset.base;
const themeButton = document.querySelector('.theme-toggle');
themeButton.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('laravel-dart-theme', theme); } catch { /* Optional. */ }
});

const menu = document.querySelector('.menu-toggle');
const sidebar = document.querySelector('.sidebar');
const backdrop = document.querySelector('.nav-backdrop');
const mobileNavigation = matchMedia('(max-width: 760px)');
function syncNavigation() { sidebar.inert = mobileNavigation.matches && !document.body.classList.contains('nav-open'); }
function closeMenu() { document.body.classList.remove('nav-open'); menu.setAttribute('aria-expanded', 'false'); backdrop.hidden = true; syncNavigation(); }
mobileNavigation.addEventListener('change', closeMenu);
syncNavigation();
menu.addEventListener('click', () => {
  const open = document.body.classList.toggle('nav-open');
  menu.setAttribute('aria-expanded', String(open));
  backdrop.hidden = !open;
  syncNavigation();
  if (open) sidebar.querySelector('[aria-current="page"]')?.focus();
});
backdrop.addEventListener('click', closeMenu);
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

document.querySelectorAll('.copy-code').forEach(button => {
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.closest('.code-block').querySelector('code').textContent);
      button.textContent = 'Copied';
    } catch { button.textContent = 'Select to copy'; }
    setTimeout(() => { button.textContent = 'Copy'; }, 1600);
  });
});

const tocLinks = [...document.querySelectorAll('.toc a[href^="#"]')];
const headings = tocLinks.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    const first = entries.find(entry => entry.isIntersecting);
    if (first) tocLinks.forEach(link => link.classList.toggle('current', link.hash === `#${first.target.id}`));
  }, { rootMargin: '-80px 0px -65% 0px' });
  headings.forEach(heading => observer.observe(heading));
}

const dialog = document.querySelector('.search-dialog');
const input = document.querySelector('#search-input');
const results = document.querySelector('.search-results');
const status = document.querySelector('.search-status');
let indexPromise, active = -1, searchRevision = 0;
function openSearch() { dialog.showModal(); input.focus(); renderSearch(); }
document.querySelector('.search-trigger').addEventListener('click', openSearch);
document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (dialog.open) dialog.close(); else openSearch();
  }
});
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
async function renderSearch() {
  const revision = ++searchRevision;
  try {
    indexPromise ||= fetch(`${base}search-index.json`).then(response => {
      if (!response.ok) throw new Error('Search unavailable');
      return response.json();
    });
    const index = await indexPromise;
    if (revision !== searchRevision) return;
    const query = input.value.trim().toLowerCase().slice(0, 160);
    const terms = query.split(/\s+/).filter(Boolean);
    const ranked = index.map(page => {
      const title = page.title.toLowerCase(), group = page.group.toLowerCase(), content = page.text.toLowerCase();
      let score = 0;
      for (const term of terms) {
        if (!content.includes(term) && !title.includes(term)) return { page, score: -1 };
        score += (title.includes(term) ? 12 : 0) + (group.includes(term) ? 3 : 0) + (content.includes(term) ? 1 : 0);
      }
      return { page, score };
    }).filter(result => result.score >= 0).sort((a,b) => b.score - a.score).slice(0, 9);
    results.replaceChildren();
    active = -1;
    status.textContent = query ? `${ranked.length}${ranked.length === 9 ? '+' : ''} matching guides` : 'Popular starting points';
    ranked.forEach(({ page }) => {
      const li = document.createElement('li'), a = document.createElement('a');
      a.href = page.url;
      const title = document.createElement('strong'), group = document.createElement('small'), description = document.createElement('span');
      title.textContent = page.title; group.textContent = page.group; description.textContent = page.description;
      a.append(group, title, description); li.append(a); results.append(li);
    });
    if (query && !ranked.length) status.textContent = 'No matching guides. Try a feature name such as “Inertia” or “queue”.';
  } catch { status.textContent = 'Search could not load. Use the navigation to browse the guides.'; }
}
input.addEventListener('input', renderSearch);
dialog.addEventListener('keydown', event => {
  const links = [...results.querySelectorAll('a')];
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    if (!links.length) return;
    active = (active + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
    links.forEach((link, index) => link.classList.toggle('selected', index === active));
    links[active].scrollIntoView({ block: 'nearest' });
  } else if (event.key === 'Enter' && document.activeElement === input) {
    event.preventDefault();
    if (links.length) links[Math.max(active, 0)].click();
  }
});
