/* Pinned «مشاريعنا» + «مشاريع مقترحة» + the two extra sort keys.
   The pinned block is static data from ours.js and is labelled as the owner's
   own choice. The suggestion block is static data from picks.js, each entry
   checked on GitHub before it was written down. */
import { OUR_USER, OUR_PROJECTS } from './ours.js';
import { PICKS, PICKS_READ_AT, PICK_RULE } from './picks.js';

/* The day the pinned list was written. Repos created after it are added automatically. */
const OUR_RECORDED = '2026-12-14T00:00:00Z';

const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
const num = (n) => ar(String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '٬'));
const CACHE = 'daftar.meta.v1';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

/* ---------------------------------------------------------- مشاريعنا --- */
function renderOurs() {
  const box = document.getElementById('ours');
  if (!box) return;
  box.innerHTML = '';

  const head = el('div', 'ours-head');
  head.appendChild(el('h2', 'ours-title', 'مشاريعنا'));
  const tag = el('span', 'ours-tag', 'اختيار شخصي');
  head.appendChild(tag);
  box.appendChild(head);

  box.appendChild(el('p', 'ours-note',
    'السكشن ده مثبّت باختيار صاحب الحساب: مشاريع gamal215 اللي بنشتغل عليها. ' +
    'مش ترتيب آلي ومش توصية من دَفْتَر، والأرقام اللي تحت في القايمة هي اللي بتحكم الترتيب.'));

  const acct = el('a', 'ours-acct');
  acct.href = `https://github.com/${OUR_USER}`;
  acct.target = '_blank';
  acct.rel = 'noopener';
  acct.appendChild(el('span', 'ours-acct-name', OUR_USER));
  acct.appendChild(el('span', 'ours-acct-sub', 'الحساب اللي كل المشاريع دي عليه — افتحه على GitHub'));
  box.appendChild(acct);

  const grid = el('div', 'ours-grid');
  OUR_PROJECTS.forEach((p) => {
    const card = el('a', 'ours-card');
    card.href = p.live || `https://github.com/${OUR_USER}/${p.slug}`;
    card.target = '_blank';
    card.rel = 'noopener';
    card.appendChild(el('b', null, p.name));
    card.appendChild(el('span', 'ours-line', p.line));
    grid.appendChild(card);
  });
  box.appendChild(grid);

  addNewRepos(grid);

  box.appendChild(el('p', 'ours-fine',
    'الترتيب الآلي للمشاريع تحت — بالنجوم وآخر تحديث والمساهمين والنشاط — ومشاريعنا بتظهر فيه زي أي مشروع تاني من غير أي دفع لقدام.'));
  box.hidden = false;
}

/* أي مشروع جديد على الحساب بيدخل «مشاريعنا» تلقائي (آخر ٤٥ يوم) */
async function addNewRepos(grid) {
  try {
    const res = await fetch('https://api.github.com/users/' + OUR_USER + '/repos?per_page=100&sort=created', {
      headers: { Accept: 'application/vnd.github+json' }
    });
    if (!res.ok) return;
    const repos = await res.json();
    const known = new Set(OUR_PROJECTS.map((p) => p.slug));
    // The static list was written on OUR_RECORDED; anything created after that
    // is a new project and gets pinned automatically.
    const cutoff = new Date(OUR_RECORDED).getTime();
    repos
      .filter((r) => !known.has(r.name) && new Date(r.created_at).getTime() > cutoff && !r.fork)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 8)
      .forEach((r) => {
        const card = el('a', 'ours-card new');
        card.href = r.homepage || r.html_url;
        card.target = '_blank';
        card.rel = 'noopener';
        card.appendChild(el('b', null, r.name));
        card.appendChild(el('span', 'ours-line', (r.description || '').slice(0, 60) || 'مشروع جديد على الحساب'));
        const tag = el('span', 'ours-new', 'جديد');
        card.appendChild(tag);
        grid.appendChild(card);
      });
  } catch { /* offline: the static list still renders */ }
}

/* ------------------------------------------ إعادة تحقق دورية من المقترحات --- */
const VERIFY_KEY = 'daftar.picks.verify.v1';
const VERIFY_MS = 10 * 60 * 1000;

function readJSON(key) {
  try { return JSON.parse(sessionStorage.getItem(key) || 'null'); } catch { return null; }
}
function writeJSON(key, val) {
  try { sessionStorage.setItem(key, JSON.stringify(val)); } catch { /* private mode */ }
}

function applyVerification(map, when) {
  document.querySelectorAll('#picks .pick').forEach((card) => {
    const repo = card.dataset.repo;
    const d = map[repo];
    if (!d) {
      // GitHub did not answer for this one: say when it was last checked by hand
      // instead of showing a number that looks freshly read.
      const ev = card.querySelector('.pick-ev');
      if (ev && !ev.querySelector('.pick-check')) ev.appendChild(el('span', 'pick-check', `تحقق مكتوب ${PICKS_READ_AT.ar}`));
      return;
    }
    if (d.missing) {
      card.classList.add('pick-gone');
      const warn = el('span', 'pick-warn', 'مش موجود على GitHub — اتشال من التوصية');
      card.querySelector('.pick-ev').appendChild(warn);
      card.querySelectorAll('a').forEach((a) => { a.style.display = 'none'; });
      return;
    }
    const ev = card.querySelector('.pick-ev');
    ev.innerHTML = '';
    ev.appendChild(el('span', null, `★ ${num(d.stars)}`));
    ev.appendChild(el('span', null, `ترخيص ${d.license}`));
    ev.appendChild(el('span', null, `آخر كوميت ${d.pushed}`));
    if (d.archived) ev.appendChild(el('span', 'pick-warn', 'مؤرشف'));
    const stamp = el('span', 'pick-check', `اتأكد ${when}`);
    ev.appendChild(stamp);
  });
  const fine = document.querySelector('#picks .picks-fine');
  if (fine) fine.textContent = `الأرقام دي اتقرأت من GitHub API في ${when}، وهي بتتغير بعد كده. الترخيص مكتوب زي ما GitHub بيقراه من الريبو.`;
}

async function verifyPicks() {
  if (!document.getElementById('picks')) return;
  const cached = readJSON(VERIFY_KEY);
  const now = new Date();
  const hhmm = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
  if (cached && Date.now() - cached.at < VERIFY_MS) { applyVerification(cached.map, cached.when); return; }
  const map = {};
  for (const p of PICKS) {
    try {
      const res = await fetch(`https://api.github.com/repos/${p.repo}`, { headers: { Accept: 'application/vnd.github+json' } });
      if (res.status === 404) { map[p.repo] = { missing: true }; continue; }
      if (!res.ok) continue;
      const d = await res.json();
      map[p.repo] = {
        stars: d.stargazers_count,
        license: (d.license && d.license.spdx_id) || p.license,
        pushed: String(d.pushed_at || '').slice(0, 10),
        archived: !!d.archived
      };
    } catch { /* skip this one */ }
  }
  if (Object.keys(map).length) writeJSON(VERIFY_KEY, { at: Date.now(), map, when: hhmm });
  // Always apply: cards GitHub did not answer for get the written-check date.
  applyVerification(map, hhmm);
}

/* ---------------------------------------------------- مشاريع مقترحة --- */
function renderPicks() {
  const box = document.getElementById('picks');
  if (!box) return;
  box.innerHTML = '';

  const head = el('div', 'picks-head');
  head.appendChild(el('h2', 'picks-title', 'مشاريع نتعلم منها'));
  head.appendChild(el('span', 'picks-tag', 'متحقَّق منها'));
  box.appendChild(head);

  box.appendChild(el('p', 'picks-note', PICK_RULE + ' ' +
    'كل مشروع هنا اتفتح على GitHub واتقرأ بنفسه قبل ما يتكتب: الريبو موجود، مش مؤرشف، الترخيص معروف، آخر كوميت بتاريخه. ' +
    'اللي مش متحقق مش موجود، والمصدر هو الريبو الرسمي نفسه — مش صفحة تجميع.'));

  PICKS.forEach((p) => {
    const card = el('article', 'pick');
    card.dataset.repo = p.repo;
    const top = el('div', 'pick-top');
    const a = el('a', 'pick-name', p.name);
    a.href = p.url;
    a.target = '_blank';
    a.rel = 'noopener';
    top.appendChild(a);
    top.appendChild(el('span', 'pick-field', p.field));
    card.appendChild(top);

    card.appendChild(el('p', 'pick-reason', p.reason));

    const ev = el('div', 'pick-ev');
    ev.appendChild(el('span', null, `★ ${num(p.stars)}`));
    ev.appendChild(el('span', null, `ترخيص ${p.license}`));
    ev.appendChild(el('span', null, `آخر كوميت ${p.pushed}`));
    if (typeof p.forks === 'number') ev.appendChild(el('span', null, `فوركات ${num(p.forks)}`));
    if (p.archived) ev.appendChild(el('span', 'pick-warn', 'مؤرشف'));
    card.appendChild(ev);

    const links = el('div', 'pick-links');
    const repo = el('a', 'pick-link', p.repo);
    repo.href = p.url;
    repo.target = '_blank';
    repo.rel = 'noopener';
    links.appendChild(repo);
    if (p.live) {
      const live = el('a', 'pick-link ghost', 'نسخة لايف');
      live.href = p.live;
      live.target = '_blank';
      live.rel = 'noopener';
      links.appendChild(live);
    }
    card.appendChild(links);
    box.appendChild(card);
  });

  box.appendChild(el('p', 'picks-fine',
    `الأرقام دي اتقرأت من GitHub API في ${PICKS_READ_AT.ar}، وهي بتتغير بعد كده. الترخيص مكتوب زي ما GitHub بيقراه من الريبو.`));

  const more = el('p', 'picks-more');
  const a = el('a', null, 'اللي اتعلمناه من المنافسين — سجل علني');
  a.href = 'learnings.html';
  more.appendChild(a);
  box.appendChild(more);
  box.hidden = false;
}

/* ------------------------------------- ترتيب بالمساهمين والنشاط (عند الطلب) --- */
const sortWrap = () => document.querySelector('.sort');
const api = (path) => fetch(`https://api.github.com${path}`, { headers: { Accept: 'application/vnd.github+json' } });

function readCache() {
  try { return JSON.parse(sessionStorage.getItem(CACHE) || '{}'); } catch { return {}; }
}
function writeCache(obj) {
  try { sessionStorage.setItem(CACHE, JSON.stringify(obj)); } catch { /* private mode */ }
}

async function countContributors(full) {
  const res = await fetch(`https://api.github.com/repos/${full}/contributors?per_page=1&anon=1`, {
    headers: { Accept: 'application/vnd.github+json' }
  });
  if (res.status === 403) throw new Error('rate');
  if (!res.ok) return null;
  const link = res.headers.get('link') || '';
  const m = link.match(/[?&]page=(\d+)>;\s*rel="last"/);
  return m ? Number(m[1]) : 1;
}

async function countCommits30(full) {
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const res = await api(`/repos/${full}/commits?since=${since}&per_page=100`);
  if (res.status === 403) throw new Error('rate');
  if (!res.ok) return null;
  const list = await res.json();
  return Array.isArray(list) ? list.length : null;
}

let busy = false;
async function fillMeta(kind) {
  if (busy) return;
  const state = window.__daftar && window.__daftar.getState && window.__daftar.getState();
  if (!state || !state.repos || !state.repos.length) return;
  busy = true;
  const note = document.getElementById('prov');
  if (note) { note.hidden = false; note.textContent = 'بيتقرأ من GitHub دلوقتي…'; }
  const cache = readCache();
  const out = {};
  const targets = state.repos.slice(0, 12);
  try {
    for (const r of targets) {
      const key = `${kind}:${r.full_name}`;
      if (cache[key]) { out[r.full_name] = Object.assign({}, out[r.full_name], cache[key]); continue; }
      const val = kind === 'contributors'
        ? await countContributors(r.full_name)
        : await countCommits30(r.full_name);
      if (val != null) {
        const patch = kind === 'contributors' ? { contributors: val } : { commits30: val };
        out[r.full_name] = Object.assign({}, out[r.full_name], patch);
        cache[key] = patch;
      }
    }
    writeCache(cache);
    if (window.__daftar && window.__daftar.setMeta) window.__daftar.setMeta(out);
  } catch (err) {
    if (note) {
      note.hidden = false;
      note.textContent = 'GitHub مش سامح بقراءة زيادة دلوقتي (حد الاستخدام). الأرقام دي هتظهر بعد شوية.';
    }
  } finally {
    busy = false;
  }
}

function addSorts() {
  const wrap = sortWrap();
  if (!wrap || wrap.dataset.extended) return;
  wrap.dataset.extended = '1';
  const mk = (key, label) => {
    const b = el('button', null, label);
    b.type = 'button';
    b.dataset.sort = key;
    b.addEventListener('click', () => {
      wrap.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      if (window.__daftar && window.__daftar.setSort) window.__daftar.setSort(key);
      fillMeta(key);
    });
    return b;
  };
  wrap.appendChild(mk('contributors', 'المساهمين'));
  wrap.appendChild(mk('activity', 'النشاط'));
}

function boot() {
  renderOurs();
  renderPicks();
  verifyPicks();
  addSorts();
  // The sort bar is rebuilt when the view changes; re-add when it appears.
  const main = document.querySelector('main');
  if (main) {
    new MutationObserver(() => addSorts()).observe(main, { childList: true, subtree: true });
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
