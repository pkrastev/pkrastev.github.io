// ── Theme toggle ─────────────────────────────────────────────
const THEME_KEY = 'pkrastev-theme';
const toggle = document.getElementById('theme-toggle');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  if (toggle) toggle.textContent = theme === 'dark' ? '☀' : '☾';
}

const saved = localStorage.getItem(THEME_KEY);
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
applyTheme(saved || (prefersDark ? 'dark' : 'light'));

if (toggle) {
  toggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  });
}

// ── Mobile navigation menu ───────────────────────────────────
const siteNav = document.querySelector('.site-nav');
const menuButton = siteNav && siteNav.querySelector('.nav-menu-toggle');
const navMenu = document.getElementById('nav-menu');
if (siteNav && menuButton && navMenu) {
  const isOpen = () => menuButton.getAttribute('aria-expanded') === 'true';
  const setMenu = (open) => {
    siteNav.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
  };
  menuButton.addEventListener('click', () => setMenu(!isOpen()));
  navMenu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) { setMenu(false); menuButton.focus(); }
  });
  document.addEventListener('click', (e) => { if (isOpen() && !siteNav.contains(e.target)) setMenu(false); });
  window.matchMedia('(min-width: 801px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
}

// ── Active nav link ───────────────────────────────────────────
const path = window.location.pathname;
document.querySelectorAll('.nav-links a').forEach(a => {
  const href = a.getAttribute('href');
  if (href === '/' ? path === '/' : path.startsWith(href)) {
    a.classList.add('active');
  }
});

// ── BibTeX copy ───────────────────────────────────────────────
document.querySelectorAll('.bibtex-copy').forEach(btn => {
  btn.addEventListener('click', () => {
    const pre = btn.parentElement.querySelector('pre');
    if (!pre) return;
    navigator.clipboard.writeText(pre.textContent).then(() => {
      btn.textContent = 'Copied!';
      btn.classList.add('copied');
      setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('copied'); }, 2000);
    });
  });
});

// ── Selected publications: Abs / Bib panels (one open at a time) ──
document.querySelectorAll('.sp-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.sp-item');
    const panel = item.querySelector(`.sp-panel[data-panel="${btn.dataset.panel}"]`);
    const opening = panel.hidden;
    item.querySelectorAll('.sp-panel').forEach(p => { p.hidden = true; });
    item.querySelectorAll('.sp-toggle').forEach(b => b.setAttribute('aria-expanded', 'false'));
    panel.hidden = !opening;
    btn.setAttribute('aria-expanded', String(opening));
  });
});

// ── Figure lightbox ─────────────────────────────────────────────
const lightboxLinks = document.querySelectorAll('[data-lightbox]');
if (lightboxLinks.length) {
  const overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.hidden = true;
  overlay.innerHTML = `
    <button class="lightbox-close" aria-label="Close">&times;</button>
    <div class="lightbox-content">
      <img src="" alt="">
      <div class="lightbox-caption"></div>
    </div>`;
  document.body.appendChild(overlay);

  const img = overlay.querySelector('img');
  const caption = overlay.querySelector('.lightbox-caption');

  function openLightbox(link) {
    img.src = link.getAttribute('href');
    img.alt = link.querySelector('img')?.alt || '';
    caption.textContent = link.getAttribute('data-caption') || '';
    overlay.hidden = false;
  }
  function closeLightbox() { overlay.hidden = true; img.src = ''; }

  lightboxLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      openLightbox(link);
    });
  });
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target.closest('.lightbox-close')) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hidden) closeLightbox();
  });
}

// ── Publications: filter by research area (?area=plasma|ai|gw|nuclear) ──
const pubFilter = document.querySelector('.pub-filter');
if (pubFilter) {
  const items = [...document.querySelectorAll('.pub-section .sp-item')];
  const applyArea = (area) => {
    items.forEach(li => { li.hidden = area !== 'all' && !li.dataset.areas.split(' ').includes(area); });
    document.querySelectorAll('.pub-section').forEach(sec => {
      const n = sec.querySelectorAll('.sp-item:not([hidden])').length;
      sec.hidden = n === 0;
      const link = document.querySelector(`.pub-toc a[href="#${sec.id}"]`);
      if (link) { link.hidden = n === 0; link.querySelector('.pub-toc-count').textContent = n; }
    });
    pubFilter.querySelectorAll('.pub-chip').forEach(b => {
      const on = b.dataset.area === area;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
  };
  pubFilter.addEventListener('click', (e) => {
    const btn = e.target.closest('.pub-chip');
    if (!btn) return;
    applyArea(btn.dataset.area);
    const url = new URL(window.location.href);
    if (btn.dataset.area === 'all') url.searchParams.delete('area'); else url.searchParams.set('area', btn.dataset.area);
    history.replaceState(null, '', url);
  });
  const initial = new URLSearchParams(window.location.search).get('area');
  if (initial && pubFilter.querySelector(`.pub-chip[data-area="${initial}"]`)) applyArea(initial);
}
