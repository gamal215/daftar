/* Pinned «مشاريعنا» + «مشاريع مقترحة» + the two extra sort keys.
   The pinned block is static data from ours.js and is labelled as the owner's
   own choice. The suggestion block is static data from picks.js, each entry
   checked on GitHub before it was written down. */
import { OUR_USER, OUR_PROJECTS } from './ours.js';
import { PICKS, PICKS_READ_AT } from './picks.js';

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

  box.appendChild(el('p', 'ours-fine',
    'الترتيب الآلي للمشاريع تحت — بالنجوم وآخر تحديث والمساهمين والنشاط — ومشاريعنا بتظهر فيه زي أي مشروع تاني من غير أي دفع لقدام.'));
  box.hidden = false;
}

/* ---------------------------------------------------- مشاريع مقترحة --- */
function renderPicks() {
  const box = document.getElementById('picks');
  if (!box) return;
  box.innerHTML = '';

  const head = el('div', 'picks-head');
  head.appendChild(el('h2', 'picks-title', 'مشاريع مقترحة'));
  head.appendChild(el('span', 'picks-tag', 'متحقَّق منها'));
  box.appendChild(head);

  box.appendChild(el('p', 'picks-note',
    'كل مشروع هنا اتفتح على GitHub واتقرأ بنفسه قبل ما يتكتب: الريبو موجود، مش مؤرشف، الترخيص معروف، آخر كوميت بتاريخه. ' +
    'اللي مش متحقق مش موجود. المصدر هو الريبو الرسمي نفسه — مش صفحة تجميع.'));

  PICKS.forEach((p) => {
    const card = el('article', 'pick');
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
    ev.appendChild(el('span', null, `فوركات ${num(p.forks)}`));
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
  addSorts();
  // The sort bar is rebuilt when the view changes; re-add when it appears.
  const main = document.querySelector('main');
  if (main) {
    new MutationObserver(() => addSorts()).observe(main, { childList: true, subtree: true });
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
