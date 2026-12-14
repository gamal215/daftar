/* دَفْتَر — صفحة واحدة بتقرا مشاريع GitHub وتوريها بالعربي.
   من غير مكتبات، ومن غير أي طلب غير api.github.com. */

const API = 'https://api.github.com';
const CACHE_KEY = 'daftar.cache.v1';
const CACHE_MS = 10 * 60 * 1000;
const DEFAULT_USER = 'gamal215';

const state = { view: 'user', user: DEFAULT_USER, repos: [], filter: '', lang: '', sort: 'updated', fetchedAt: 0, repoMeta: {} };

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
  a.rel = 'noopener';
  a.addEventListener('click', (e) => {
    e.preventDefault();
    openSheet(repo);
  });

  const h2 = document.createElement('h2');
  const desc = (repo.description || '').trim();
  const firstAr = /[\u0600-\u06FF]/.test(desc.slice(0, 12));
  const title = firstAr ? desc.split(/[—\-:|،]/)[0].trim() : repo.name;
  const tspan = document.createElement('span');
  tspan.className = 't';
  tspan.textContent = title || repo.name;
  h2.appendChild(tspan);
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

  const m = state.repoMeta[repo.full_name];
  if (m) {
    if (typeof m.contributors === 'number') {
      const c = document.createElement('span');
      c.textContent = `مساهمين ${arNum(m.contributors)}`;
      meta.appendChild(c);
    }
    if (typeof m.commits30 === 'number') {
      const k = document.createElement('span');
      k.textContent = `كوميتات ٣٠ يوم ${arNum(m.commits30)}${m.commits30 >= 100 ? '+' : ''}`;
      meta.appendChild(k);
    }
  }

  a.appendChild(meta);

  if (state.view === 'discover' && repo.full_name) {
    const own = document.createElement('span');
    own.className = 'owner';
    own.textContent = repo.full_name.split('/')[0];
    a.appendChild(own);
  }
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

/* ------------------------------------------------ مصدر الأرقام وتوقيتها --- */
function showProvenance() {
  const box = el('prov');
  if (!box) return;
  if (!state.fetchedAt) { box.hidden = true; return; }
  const when = new Date(state.fetchedAt);
  const hh = String(when.getHours()).padStart(2, '0');
  const mm = String(when.getMinutes()).padStart(2, '0');
  const label = {
    updated: 'آخر تحديث للمشروع',
    stars: 'عدد النجوم',
    contributors: 'عدد المساهمين',
    activity: 'الكوميتات في آخر ٣٠ يوم'
  }[state.sort] || 'آخر تحديث للمشروع';
  box.hidden = false;
  box.textContent = `الترتيب بـ«${label}» · كل الأرقام مقروءة من GitHub API الساعة ${arNum(hh)}:${arNum(mm)} · المصدر: github.com/${state.user}`;
}

/* hooks للوحدات التانية (المشاريع المقترحة والترتيب بالمصادر) */
window.__daftar = window.__daftar || {};
window.__daftar.setMeta = (meta) => {
  Object.assign(state.repoMeta, meta || {});
  render();
};
window.__daftar.getState = () => state;
window.__daftar.setSort = (key) => { state.sort = key; render(); };

/* ---------------------------------------------------------------- العرض --- */
function visible() {
  const q = state.filter.trim().toLowerCase();
  let list = state.repos.filter((r) => {
    if (state.lang && r.language !== state.lang) return false;
    if (!q) return true;
    return `${r.name} ${r.description || ''}`.toLowerCase().includes(q);
  });
  const meta = (r) => state.repoMeta[r.full_name] || {};
  if (state.sort === 'stars') {
    list = list.slice().sort((a, b) => b.stargazers_count - a.stargazers_count);
  } else if (state.sort === 'contributors') {
    list = list.slice().sort((a, b) => (meta(b).contributors || 0) - (meta(a).contributors || 0));
  } else if (state.sort === 'activity') {
    list = list.slice().sort((a, b) => (meta(b).commits30 || 0) - (meta(a).commits30 || 0));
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
  showProvenance();
  const none = list.length === 0;
  el('empty').hidden = !none;
  if (none) {
    const accountEmpty = (state.repos || []).length === 0;
    el('empty').innerHTML = accountEmpty
      ? '<p>الحساب ده مفيهوش مشاريع عامة.</p><p class="small">لو عنده مشاريع خاصة، GitHub ما بيوريهاش لأي حد.</p>'
        + '<p class="cta"><button type="button" class="empty-go" id="emptyDiscover">شوف مشاريع تانية على دَفْتَر</button></p>'
      : '<p>مفيش حاجة هنا.</p><p class="small">جرّب كلمة تانية أو شيل الفلتر.</p>'
        + '<p class="cta"><button type="button" class="empty-go" id="emptyClear">شيل الفلتر</button></p>';
    const go = el('emptyDiscover');
    if (go) go.addEventListener('click', () => { location.href = location.pathname; });
    const clr = el('emptyClear');
    if (clr) clr.addEventListener('click', () => {
      state.filter = '';
      state.lang = '';
      const q = el('q');
      if (q) q.value = '';
      renderStats();
      render();
    });
  }
}

function renderStats() {
  const repos = state.repos;
  el('sRepos').textContent = arNum(repos.length);
  el('sStars').textContent = arNum(repos.reduce((n, r) => n + (r.stargazers_count || 0), 0));
  const langs = new Set(repos.map((r) => r.language).filter(Boolean));
  el('sLangs').textContent = arNum(langs.size);
  const newest = repos.reduce((t, r) => Math.max(t, new Date(r.pushed_at).getTime() || 0), 0);
  el('sFresh').textContent = newest ? relTime(new Date(newest).toISOString()) : '-';
  el('stats').hidden = repos.length === 0;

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
  el('tools').hidden = repos.length === 0;
}

function note(text) {
  const n = el('note');
  if (!text) { n.hidden = true; n.textContent = ''; return; }
  n.hidden = false;
  n.textContent = text;
}

/* ------------------------------------------------------ مشاريع عربية --- */
const DISCOVER_KEY = 'daftar.discover.v1';
const DISCOVER_QUERY = 'العربية in:description';

async function loadDiscover() {
  state.view = 'discover';
  el('hero').hidden = false;
  el('tools').hidden = true;
  el('stats').hidden = true;
  el('empty').hidden = true;
  let cached = null;
  try {
    const raw = localStorage.getItem(DISCOVER_KEY);
    if (raw) cached = JSON.parse(raw);
  } catch { cached = null; }

  if (cached && Array.isArray(cached.repos) && Date.now() - cached.at < CACHE_MS * 3) {
    state.repos = cached.repos;
    render();
    note('');
    return;
  }
  skeletons(6);
  note('');
  try {
    const res = await fetch(`${API}/search/repositories?q=${encodeURIComponent(DISCOVER_QUERY)}&sort=stars&order=desc&per_page=30`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) throw new Error('مش قادر أجيب المشاريع دلوقتي');
    const data = await res.json();
    // نخلّي اللي وصفه فيه عربي فعلاً — البحث لوحده بيجيب مشاريع بتذكر العربية وخلاص
    // الوصف لازم يكون عربي فعلاً، مش إنجليزي فيه كلمة عربية
    const arabicShare = (t) => {
      const text = (t || '').replace(/\s/g, '');
      if (!text) return 0;
      const ar = (text.match(/[\u0600-\u06FF]/g) || []).length;
      return ar / text.length;
    };
    const items = (data.items || []).filter((r) => !r.archived);
    const arabicFirst = items.filter((r) => arabicShare(r.description) >= 0.25);
    state.repos = (arabicFirst.length >= 6 ? arabicFirst : items).slice(0, 12);
    try { localStorage.setItem(DISCOVER_KEY, JSON.stringify({ repos: state.repos, at: Date.now() })); } catch { /* ignore */ }
    render();
  } catch (err) {
    el('grid').innerHTML = '';
    note(err.message === 'Failed to fetch' ? 'مفيش نت، أو GitHub مش رادّ. جرّب تاني.' : err.message);
  }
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

/* نسخة محفوظة جوه الموقع لحساب جمال: بتشتغل بس لما GitHub يرفض الطلبات
   ومفيش كاش على الجهاز. مكتوب عليها تاريخها، ومش بتدّعي إنها لايف. */
async function readSnapshot(user) {
  try {
    const res = await fetch(`data/${encodeURIComponent(user.toLowerCase())}.json`, { cache: 'no-store' });
    if (!res.ok) return null;
    const doc = await res.json();
    if (!doc || !Array.isArray(doc.repos) || !doc.repos.length) return null;
    return { repos: doc.repos, ar: doc.ar || doc.saved_at || '' };
  } catch { return null; }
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
    if (res.status === 404) throw new Error('مفيش حساب GitHub بالاسم ده — اتأكد من الاسم وجرّب تاني.');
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
    if (cached) {
      note(`مش قادر أحدّث دلوقتي (${err.message}). اللي تحت بيانات قديمة متخزّنة.`);
      return;
    }
    // مفيش كاش: لو عندنا نسخة محفوظة للحساب ده، بنستخدمها ونقول تاريخها
    const snap = await readSnapshot(user);
    if (snap) {
      state.repos = snap.repos;
      state.fetchedAt = 0;
      renderStats();
      render();
      note(`GitHub رافض الطلبات دلوقتي (${err.message}). اللي تحت نسخة محفوظة من ${snap.ar} — مش لايف.`);
      return;
    }
    // مفيش كاش للحساب ده: منسيبش كروت حساب تاني معلّقة على الشاشة
    state.repos = [];
    state.fetchedAt = 0;
    el('grid').innerHTML = '';
    el('stats').hidden = true;
    el('tools').hidden = true;
    el('empty').hidden = true;
    note(err.message === 'Failed to fetch' ? 'مفيش نت، أو GitHub مش رادّ. جرّب تاني.' : err.message);
  }
}

/* ------------------------------------------------------ لوحة التفاصيل --- */
function esc(text) {
  return String(text).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}

/* ماركداون مبسّط: عناوين، قوايم، كود، عريض، لينكات. مش بنحاول نغطّي كل حاجة. */
function miniMarkdown(md) {
  const lines = md.replace(/\r/g, '').split('\n');
  const out = [];
  let inCode = false;
  let inList = false;
  const closeList = () => { if (inList) { out.push('</ul>'); inList = false; } };
  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '');
    if (/^```/.test(line)) {
      closeList();
      if (inCode) { out.push('</code></pre>'); inCode = false; } else { out.push('<pre><code>'); inCode = true; }
      continue;
    }
    if (inCode) { out.push(esc(line)); continue; }
    if (!line.trim()) { closeList(); continue; }
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) { closeList(); out.push(`<h3>${inline(h[2])}</h3>`); continue; }
    const li = line.match(/^\s*[-*+]\s+(.*)$/);
    if (li) { if (!inList) { out.push('<ul>'); inList = true; } out.push(`<li>${inline(li[1])}</li>`); continue; }
    if (/^\s*\d+[.)]\s+/.test(line)) { closeList(); out.push(`<p>${inline(line.trim())}</p>`); continue; }
    if (/^\s*\|/.test(line)) { continue; }
    if (/^\s*[-=]{3,}\s*$/.test(line)) { closeList(); out.push('<hr>'); continue; }
    closeList();
    out.push(`<p>${inline(line)}</p>`);
  }
  closeList();
  if (inCode) out.push('</code></pre>');
  return out.join('\n');
}

function inline(text) {
  return esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, text, href) => (href.startsWith('http')
      ? `<a href="${href}" target="_blank" rel="noopener">${text}</a>`
      : `<a href="${href}">${text}</a>`))
    .replace(/\[\s*\]\([^)]*\)/g, '')
    .replace(/(^|\s)(https?:\/\/[^\s<]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
}

function toast(msg) {
  const t = el('toast');
  if (!t) return;
  t.textContent = msg;
  t.hidden = false;
  t.classList.add('on');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => {
    t.classList.remove('on');
    setTimeout(() => { t.hidden = true; }, 200);
  }, 1900);
}

const arabicShare = (str) => {
  const letters = (str || '').replace(/[^\p{L}]/gu, '');
  if (!letters) return 0;
  const ar = (letters.match(/[\u0600-\u06FF]/g) || []).length;
  return ar / letters.length;
};

async function openSheet(repo) {
  const sheet = el('sheet');
  el('sheetTitle').textContent = repo.name;
  el('sheetLink').href = repo.html_url;
  el('readme').innerHTML = '<p class="small">بجيب الـREADME…</p>';
  el('sheetMeta').innerHTML = '';
  const addMeta = (text, cls) => {
    const sp = document.createElement('span');
    if (cls) sp.className = cls;
    sp.textContent = text;
    el('sheetMeta').appendChild(sp);
  };
  for (const bit of [repo.language, repo.stargazers_count ? `★ ${arNum(repo.stargazers_count)}` : '', repo.forks_count ? `${arNum(repo.forks_count)} نسخة` : '', `آخر تحديث ${relTime(repo.pushed_at)}`]) {
    if (!bit) continue;
    addMeta(bit);
  }
  const licence = repo.license && repo.license.spdx_id && repo.license.spdx_id !== 'NOASSERTION' ? repo.license.spdx_id : '';
  if (licence) addMeta(licence);
  if (repo.created_at) {
    const age = Math.floor((Date.now() - new Date(repo.created_at).getTime()) / 86400000);
    if (age >= 30) addMeta(`اتعمل من ${relTime(repo.created_at)}`);
  }
  if (Array.isArray(repo.topics)) {
    for (const t of repo.topics.slice(0, 4)) addMeta(t, 'topic');
  }
  const home = typeof repo.homepage === 'string' ? repo.homepage.trim() : '';
  el('sheetHome').hidden = !home;
  if (home) el('sheetHome').href = home;
  sheet.hidden = false;
  sheet.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  el('sheetScroll').scrollTop = 0;

  const owner = repo.full_name.split('/')[0];
  const name = repo.name;
  try {
    const [readmeRes, commitsRes] = await Promise.all([
      fetch(`${API}/repos/${owner}/${name}/readme`, { headers: { Accept: 'application/vnd.github.raw' } }),
      fetch(`${API}/repos/${owner}/${name}/commits?per_page=5`, { headers: { Accept: 'application/vnd.github+json' } }),
    ]);
    let html = '';
    if (readmeRes.ok) {
      const text = await readmeRes.text();
      if (arabicShare(text.slice(0, 4000)) >= 0.12) addMeta('README عربي', 'topic');
      html += miniMarkdown(text.slice(0, 6000));
      if (text.length > 6000) {
        html += `<p class="small">الـREADME أطول من كده — <a href="${esc(repo.html_url)}" target="_blank" rel="noopener">اقرا الباقي على GitHub</a></p>`;
      }
    } else {
      html += '<p class="small">المشروع ده مفيش له README.</p>';
    }
    if (commitsRes.ok) {
      const commits = await commitsRes.json();
      if (Array.isArray(commits) && commits.length) {
        html += '<h3>آخر الكوميتات</h3><ul class="commits">';
        for (const c of commits) {
          const msg = (c.commit && c.commit.message ? c.commit.message.split('\n')[0] : '').slice(0, 90);
          const when = c.commit && c.commit.author && c.commit.author.date ? relTime(c.commit.author.date) : '';
          html += `<li>${esc(msg)}<span>${esc(when)}</span></li>`;
        }
        html += '</ul>';
      }
    }
    el('readme').innerHTML = html;
  } catch {
    el('readme').innerHTML = '<p class="small">مش قادر أجيب التفاصيل دلوقتي.</p>';
  }
}

function closeSheet() {
  const sheet = el('sheet');
  sheet.hidden = true;
  sheet.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

/* -------------------------------------------------------- كارت المشاركة --- */
/* صورة ١٢٠٠×٦٣٠ بأرقام صاحب الحساب، وعلامة دَفْتَر صغيرة في الآخر. */
function buildShareCard() {
  const W = 1200;
  const H = 630;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const FONT = 'system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif';

  // خلفية رملية
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#fcf6e9');
  bg.addColorStop(1, '#eedfc4');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = `rgba(122, 88, 48, ${0.03 + Math.random() * 0.05})`;
    ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
  }

  // كثبان تحت
  ctx.fillStyle = '#ecdcbe';
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 20) {
    ctx.lineTo(x, H - 82 + Math.sin(x / 160) * 14 + Math.sin(x / 47) * 5);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e2cfa9';
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 20) {
    ctx.lineTo(x, H - 44 + Math.sin(x / 120 + 2) * 10);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  ctx.direction = 'rtl';
  ctx.textAlign = 'right';

  const repos = state.repos || [];
  const stars = repos.reduce((n, r) => n + (r.stargazers_count || 0), 0);
  const byLang = {};
  for (const r of repos) if (r.language) byLang[r.language] = (byLang[r.language] || 0) + 1;
  const langs = Object.entries(byLang).sort((a, b) => b[1] - a[1]);
  const newest = repos.slice().sort((a, b) => new Date(b.pushed_at || 0) - new Date(a.pushed_at || 0));

  // اسم الحساب
  ctx.fillStyle = '#4a3a28';
  ctx.font = `700 56px ${FONT}`;
  ctx.fillText(state.user, W - 70, 106);

  ctx.fillStyle = 'rgba(122, 100, 73, .75)';
  ctx.font = `400 26px ${FONT}`;
  ctx.fillText('حساب على GitHub', W - 70, 148);

  // البطل: العرض مش الشهرة
  ctx.fillStyle = '#4a3a28';
  ctx.font = `700 62px ${FONT}`;
  ctx.fillText(`${arNum(repos.length)} مشروع في ${arNum(langs.length)} لغات`, W - 70, 248);

  // توزيع اللغات كبسولات
  ctx.font = `400 27px ${FONT}`;
  let cx = W - 70;
  const chips = langs.slice(0, 4).map(([name, n]) => `${name} ${arNum(n)}`);
  if (langs.length > 4) chips.push(`و${arNum(langs.length - 4)} كمان`);
  for (const label of chips) {
    const tw = ctx.measureText(label).width;
    const pw = tw + 40, ph = 52;
    cx -= pw;
    ctx.fillStyle = 'rgba(255, 250, 240, .9)';
    ctx.strokeStyle = 'rgba(122, 88, 48, .18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx, 282, pw, ph, 26);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6b4a2a';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx + pw / 2, 316);
    ctx.textAlign = 'right';
    cx -= 14;
  }

  // أحدث ٣ مشاريع
  const cw = (W - 140 - 2 * 22) / 3;
  const top = newest.slice(0, 3);
  const fit = (text, maxW) => {
    if (ctx.measureText(text).width <= maxW) return text;
    let t = text;
    while (t.length > 1 && ctx.measureText(`${t}…`).width > maxW) t = t.slice(0, -1);
    return `${t.trim()}…`;
  };
  // لف على أكتر من سطر بدل ما نقطع الكلمة
  const wrap = (text, maxW, maxLines) => {
    const words = text.split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    for (const w of words) {
      const next = line ? `${line} ${w}` : w;
      if (ctx.measureText(next).width <= maxW) { line = next; continue; }
      if (line) { lines.push(line); line = w; } else { lines.push(w); line = ''; }
      if (lines.length === maxLines) break;
    }
    if (line && lines.length < maxLines) lines.push(line);
    if (lines.length === maxLines) {
      const used = lines.join(' ').split(/\s+/).filter(Boolean).length;
      if (used < words.length) {
        let last = lines[maxLines - 1];
        while (last.length > 1 && ctx.measureText(`${last}…`).width > maxW) last = last.slice(0, -1);
        lines[maxLines - 1] = `${last.replace(/\s+\S*$/, '')}…`;
      }
    }
    return lines;
  };
  let bx = W - 70 - cw;
  for (const r of top) {
    ctx.fillStyle = 'rgba(255, 250, 240, .95)';
    ctx.strokeStyle = 'rgba(122, 88, 48, .18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, 368, cw, 188, 24);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(bx, 368, cw, 188, 24);
    ctx.clip();

    ctx.textAlign = 'right';
    ctx.font = `700 30px ${FONT}`;
    ctx.fillStyle = '#4a3a28';
    ctx.fillText(fit(r.name, cw - 52), bx + cw - 26, 412);

    ctx.fillStyle = 'rgba(122, 100, 73, .8)';
    ctx.font = `400 21px ${FONT}`;
    const meta = [r.language || '', r.stargazers_count ? `★ ${arNum(r.stargazers_count)}` : '']
      .filter(Boolean).join(' · ');
    ctx.fillText(meta, bx + cw - 26, 444);

    ctx.fillStyle = 'rgba(122, 100, 73, .66)';
    ctx.font = `400 20px ${FONT}`;
    let desc = (r.description || '').replace(/\s*©.*$/, '').replace(/\s+/g, ' ').trim().replace(/[—\-–]+$/, '').trim();
    if (desc) {
      const arabic = /[\u0600-\u06FF]/.test(desc);
      ctx.direction = arabic ? 'rtl' : 'ltr';
      const lines = wrap(desc, cw - 52, 3);
      let dy = 474;
      for (const ln of lines) {
        ctx.fillText(ln, bx + cw - 26, dy);
        dy += 26;
      }
      ctx.direction = 'rtl';
    }
    ctx.restore();

    bx -= cw + 22;
  }

  // النجوم والحقيقة، سطر صغير تحت
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(122, 100, 73, .7)';
  ctx.font = `400 22px ${FONT}`;
  const newestAt = newest[0] && newest[0].pushed_at;
  ctx.fillText(
    `${arNum(stars)} نجمة على ${arNum(repos.length)} مشروع${newestAt ? ` · آخر تحديث ${relTime(newestAt)}` : ''}`,
    W - 70,
    H - 38,
  );

  // علامة دَفْتَر، صغيرة وآخر حاجة
  ctx.textAlign = 'left';
  ctx.font = `400 20px ${FONT}`;
  ctx.fillStyle = 'rgba(122, 100, 73, .55)';
  ctx.fillText('daftar', 70, H - 38);
  const markW = ctx.measureText('daftar').width;
  ctx.font = `700 24px ${FONT}`;
  ctx.fillStyle = 'rgba(122, 100, 73, .75)';
  ctx.fillText('دَفْتَر', 70 + markW + 14, H - 38);

  return c;
}

function shareCard() {
  const canvas = buildShareCard();
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daftar-${state.user}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }, 'image/png');
}

/* -------------------------------------------------------------- التشغيل --- */
function normalizeUser(raw) {
  let v = String(raw || '').trim().replace(/^@+/, '');
  if (/github\.com/i.test(v) || /^https?:\/\//i.test(v)) {
    v = v.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/^github\.com\//i, '');
    v = v.split(/[?#]/)[0].replace(/\/+$/, '');
    v = v.split('/').filter(Boolean)[0] || '';
  }
  return v.split(/[?#]/)[0].replace(/\/+$/, '').replace(/\.git$/i, '');
}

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

  el('shareBtn').addEventListener('click', shareCard);

  el('copyLink').addEventListener('click', async () => {
    const url = `${location.origin}${location.pathname}?u=${encodeURIComponent(state.user)}`;
    let done = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        done = true;
      }
    } catch { done = false; }
    if (!done) {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      try { done = document.execCommand('copy'); } catch { done = false; }
      ta.remove();
    }
    toast(done ? 'اتنسخ لينك الصفحة' : url);
  });

  el('heroGo').addEventListener('click', () => {
    const input = el('user');
    input.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  el('sheetClose').addEventListener('click', closeSheet);
  el('sheetBack').addEventListener('click', closeSheet);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

  const params = new URLSearchParams(location.search);
  const asked = normalizeUser(params.get('u') || '') || normalizeUser(location.hash.replace(/^#\/?/, ''));
  if (!asked) {
    // أول زيارة: نوريهم حاجة مفيدة على طول بدل صندوق فاضي
    el('user').placeholder = 'اسم المستخدم على GitHub';
    loadDiscover();
  } else {
    el('user').value = asked;
    setUrl(asked);
    load(asked);
  }

  el('find').addEventListener('submit', (e) => {
    e.preventDefault();
    const next = normalizeUser(el('user').value) || DEFAULT_USER;
    if (!/^[A-Za-z0-9-]{1,39}$/.test(next)) {
      note('اسم المستخدم فيه حروف مش مسموحة.');
      return;
    }
    setUrl(next);
    el('hero').hidden = true;
    state.view = 'user';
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

if (new URLSearchParams(location.search).has('debug')) {
  window.__daftar = Object.assign(window.__daftar || {}, { buildShareCard, state, normalizeUser });
}

start();
