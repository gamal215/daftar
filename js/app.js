/* دَفْتَر — صفحة واحدة بتقرا مشاريع GitHub وتوريها بالعربي.
   من غير مكتبات، ومن غير أي طلب غير api.github.com. */

const API = 'https://api.github.com';
const CACHE_KEY = 'daftar.cache.v1';
const CACHE_MS = 10 * 60 * 1000;
const DEFAULT_USER = 'gamal215';

const state = { user: DEFAULT_USER, repos: [], filter: '', lang: '', sort: 'updated', fetchedAt: 0 };

const el = (id) => document.getElementById(id);
const arNum = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);

/* ------------------------------------------------------------ التواريخ --- */
function relTime(iso) {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return '';
  const days = Math.floor((Date.now() - then) / 86400000);
  if (days <= 0) return 'النهارده';
  if (days === 1) return 'إمبارح';
  if (days < 7) return `${arNum(days)} أيام`;
  if (days < 30) return `${arNum(Math.floor(days / 7))} أسابيع`;
  if (days < 365) return `${arNum(Math.floor(days / 30))} شهور`;
  return `${arNum(Math.floor(days / 365))} سنة`;
}

/* --------------------------------------------------------- رسومات صغيرة --- */
function drawDunes() {
  const c = el('dunes');
  if (!c) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = c.clientWidth || 360;
  const h = c.clientHeight || 54;
  c.width = Math.floor(w * dpr);
  c.height = Math.floor(h * dpr);
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  const dune = (yBase, amp, color, phase) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 6) {
      const y = yBase + Math.sin(x / 90 + phase) * amp + Math.sin(x / 31 + phase * 2) * amp * 0.35;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  };
  dune(h * 0.62, 6, '#f0e2c8', 0.6);
  dune(h * 0.78, 5, '#e8d6b6', 2.1);
  dune(h * 0.9, 4, '#dfcaa4', 3.4);
}

/* -------------------------------------------------------------- الشبكة --- */
function card(repo) {
  const a = document.createElement('a');
  a.className = 'card';
  a.href = repo.html_url;
  a.target = '_blank';
  a.rel = 'noopener';

  const h2 = document.createElement('h2');
  const desc = (repo.description || '').trim();
  const firstAr = /[\u0600-\u06FF]/.test(desc.slice(0, 12));
  const title = firstAr ? desc.split(/[—\-:|،]/)[0].trim() : repo.name;
  h2.textContent = title || repo.name;
  if (title !== repo.name) {
    const en = document.createElement('span');
    en.className = 'en';
    en.textContent = repo.name;
    h2.appendChild(en);
  }
  a.appendChild(h2);

  if (desc) {
    const p = document.createElement('p');
    p.textContent = desc;
    a.appendChild(p);
  }

  const meta = document.createElement('div');
  meta.className = 'meta';

  if (repo.language) {
    const lang = document.createElement('span');
    const dot = document.createElement('i');
    dot.className = 'dot';
    dot.style.background = langColor(repo.language);
    lang.appendChild(dot);
    lang.appendChild(document.createTextNode(repo.language));
    meta.appendChild(lang);
  }

  if (repo.stargazers_count > 0) {
    const s = document.createElement('span');
    s.textContent = `★ ${arNum(repo.stargazers_count)}`;
    meta.appendChild(s);
  }

  if (repo.fork) {
    const f = document.createElement('span');
    f.textContent = 'نسخة متفرّعة';
    meta.appendChild(f);
  }

  const upd = document.createElement('span');
  upd.textContent = `آخر تحديث ${relTime(repo.pushed_at)}`;
  meta.appendChild(upd);

  a.appendChild(meta);
  return a;
}

const LANG_COLORS = {
  JavaScript: '#c79a4a', TypeScript: '#3f7fbf', HTML: '#c8674a', CSS: '#3f8f8a',
  Python: '#4a7fa8', Shell: '#7ea254', Dart: '#4aa3c7', Rust: '#9a6a4a',
  Go: '#4aa8b8', Swift: '#c76a4a', Kotlin: '#8a6ab8', Ruby: '#b84a4a',
};

function langColor(name) {
  return LANG_COLORS[name] || '#b9a684';
}

/* ---------------------------------------------------------------- العرض --- */
function visible() {
  const q = state.filter.trim().toLowerCase();
  let list = state.repos.filter((r) => {
    if (state.lang && r.language !== state.lang) return false;
    if (!q) return true;
    return `${r.name} ${r.description || ''}`.toLowerCase().includes(q);
  });
  if (state.sort === 'stars') {
    list = list.slice().sort((a, b) => b.stargazers_count - a.stargazers_count);
  } else {
    list = list.slice().sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
  }
  return list;
}

function render() {
  const grid = el('grid');
  grid.innerHTML = '';
  const list = visible();
  const frag = document.createDocumentFragment();
  for (const repo of list) frag.appendChild(card(repo));
  grid.appendChild(frag);
  el('empty').hidden = list.length > 0;
}

function renderStats() {
  const repos = state.repos;
  el('sRepos').textContent = arNum(repos.length);
  el('sStars').textContent = arNum(repos.reduce((n, r) => n + (r.stargazers_count || 0), 0));
  const langs = new Set(repos.map((r) => r.language).filter(Boolean));
  el('sLangs').textContent = arNum(langs.size);
  const newest = repos.reduce((t, r) => Math.max(t, new Date(r.pushed_at).getTime() || 0), 0);
  el('sFresh').textContent = newest ? relTime(new Date(newest).toISOString()) : '-';
  el('stats').hidden = false;

  const bar = el('langs');
  bar.innerHTML = '';
  const counts = new Map();
  for (const r of repos) {
    if (!r.language) continue;
    counts.set(r.language, (counts.get(r.language) || 0) + 1);
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const all = document.createElement('button');
  all.type = 'button';
  all.textContent = 'الكل';
  all.className = state.lang ? '' : 'on';
  all.addEventListener('click', () => { state.lang = ''; renderStats(); render(); });
  bar.appendChild(all);
  for (const [name, n] of top) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = state.lang === name ? 'on' : '';
    b.textContent = `${name} ${arNum(n)}`;
    b.addEventListener('click', () => {
      state.lang = state.lang === name ? '' : name;
      renderStats();
      render();
    });
    bar.appendChild(b);
  }
  el('tools').hidden = false;
}

function note(text) {
  const n = el('note');
  if (!text) { n.hidden = true; n.textContent = ''; return; }
  n.hidden = false;
  n.textContent = text;
}

/* -------------------------------------------------------------- الجلب --- */
function readCache(user) {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.user !== user || !Array.isArray(data.repos)) return null;
    return data;
  } catch {
    return null;
  }
}

function writeCache(user, repos) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ user, repos, at: Date.now() }));
  } catch {
    /* التخزين مقفول؟ مفيش مشكلة */
  }
}

function skeletons(n = 4) {
  const grid = el('grid');
  grid.innerHTML = '';
  for (let i = 0; i < n; i += 1) {
    const d = document.createElement('div');
    d.className = 'skel';
    grid.appendChild(d);
  }
}

async function load(user, { force = false } = {}) {
  state.user = user;
  const cached = readCache(user);
  if (cached && !force && Date.now() - cached.at < CACHE_MS) {
    state.repos = cached.repos;
    state.fetchedAt = cached.at;
    note('');
    renderStats();
    render();
    return;
  }
  if (cached) {
    state.repos = cached.repos;
    renderStats();
    render();
    note('بنحدّث البيانات من GitHub…');
  } else {
    skeletons();
    note('');
  }

  try {
    const res = await fetch(`${API}/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (res.status === 404) throw new Error('مفيش مستخدم بالاسم ده');
    if (res.status === 403) throw new Error('GitHub رافض الطلبات دلوقتي، جرّب بعد شوية');
    if (!res.ok) throw new Error('حصلت مشكلة في الجلب');
    const repos = await res.json();
    state.repos = repos.filter((r) => !r.archived);
    state.fetchedAt = Date.now();
    writeCache(user, state.repos);
    note('');
    renderStats();
    render();
  } catch (err) {
    if (state.repos.length) {
      note(`مش قادر أحدّث دلوقتي (${err.message}). اللي تحت بيانات قديمة متخزّنة.`);
      return;
    }
    el('grid').innerHTML = '';
    note(err.message === 'Failed to fetch' ? 'مفيش نت، أو GitHub مش رادّ. جرّب تاني.' : err.message);
    el('empty').hidden = true;
  }
}

/* -------------------------------------------------------------- التشغيل --- */
function userFromUrl() {
  const params = new URLSearchParams(location.search);
  const q = (params.get('u') || '').trim();
  if (q) return q;
  const hash = location.hash.replace(/^#\/?/, '').trim();
  if (hash) return hash;
  return DEFAULT_USER;
}

function setUrl(user) {
  const url = new URL(location.href);
  url.searchParams.set('u', user);
  url.hash = '';
  history.replaceState(null, '', url);
}

function start() {
  drawDunes();
  window.addEventListener('resize', drawDunes);

  const user = userFromUrl();
  el('user').value = user === DEFAULT_USER ? '' : user;
  el('user').placeholder = `اسم المستخدم (افتراضي: ${DEFAULT_USER})`;
  setUrl(user);
  load(user);

  el('find').addEventListener('submit', (e) => {
    e.preventDefault();
    const next = (el('user').value || '').trim().replace(/^@/, '') || DEFAULT_USER;
    if (!/^[A-Za-z0-9-]{1,39}$/.test(next)) {
      note('اسم المستخدم فيه حروف مش مسموحة.');
      return;
    }
    setUrl(next);
    load(next, { force: true });
  });

  el('q').addEventListener('input', (e) => {
    state.filter = e.target.value;
    render();
  });

  for (const btn of document.querySelectorAll('.sort button')) {
    btn.addEventListener('click', () => {
      state.sort = btn.dataset.sort;
      for (const b of document.querySelectorAll('.sort button')) b.classList.toggle('on', b === btn);
      render();
    });
  }

  window.addEventListener('online', () => load(state.user, { force: true }));
}

start();
