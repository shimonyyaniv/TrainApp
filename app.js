{
/* ---------- storage (one player, on this phone) ---------- */
const KEY = 'firststep.v1';
const blank = () => ({ v: 1, name: '', skill: null, tests: [], workouts: [] });
let S = blank();
try { const raw = localStorage.getItem(KEY); if (raw) S = { ...blank(), ...JSON.parse(raw) }; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ui-only state (kept across hot reloads) */
let U = { step: 0, draft: 'Etai', month: null, tab: 'training' };

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad2 = n => String(n).padStart(2, '0');
const dayKey = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const todayKey = () => dayKey(new Date());
const fmtSec = s => s.toFixed(2);
const fmtDate = iso => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

const SKILLS = [
  { id: 'first-step', name: 'First step', desc: 'Explode past your defender', ready: true, icon: 'burst' },
  { id: 'handles', name: 'Ball handling', desc: 'Tight, fast handles under pressure', icon: 'ball' },
  { id: 'vertical', name: 'Vertical jump', desc: 'Get up higher, faster', icon: 'jump' },
  { id: 'defense', name: 'Defensive slides', desc: 'Stay in front of anyone', icon: 'slide' },
];

const ICONS = {
  burst: '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="27" cy="9" r="4" fill="currentColor" stroke="none"/><path d="M25 15l-6 11 7 4 3 9M19 26l-8 6M24 18l8 5M4 18h8M2 25h7M6 32h5"/></svg>',
  ball: '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="3"><circle cx="22" cy="22" r="16"/><path d="M6 22h32M22 6v32M11 10c6 6 6 18 0 24M33 10c-6 6-6 18 0 24"/></svg>',
  jump: '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="22" cy="8" r="4" fill="currentColor" stroke="none"/><path d="M22 14v14M14 12l8 6 8-6M22 28l-6 7M22 28l6 7M8 41h28"/></svg>',
  slide: '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="22" cy="9" r="4" fill="currentColor" stroke="none"/><path d="M22 15v11M10 18l12 2 12-2M22 26l-9 10M22 26l9 10M3 40h6M35 40h6"/></svg>',
  stopwatch: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="20" cy="23" r="13"/><path d="M20 23l5-6M16 4h8M20 4v6M31 10l3-3"/></svg>',
  program: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="8" width="30" height="27" rx="5"/><path d="M5 16h30M13 4v7M27 4v7M14 26l4 4 8-8"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  training: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v6M7 8v12M21 8v12M25 11v6M7 14h14"/></svg>',
  trophy: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h12v7a6 6 0 0 1-12 0V4zM8 7H4v2a4 4 0 0 0 4 4M20 7h4v2a4 4 0 0 1-4 4M14 17v4M9 24h10M11 21h6"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
};

/* athlete exploding out of a triple-threat stance, ball low on the drive side */
const ATHLETE = `<svg class="athlete" viewBox="0 0 220 240" aria-hidden="true">
  <ellipse cx="110" cy="226" rx="78" ry="8" fill="#000" opacity=".16"/>
  <g stroke="#ffffff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round">
    <path d="M8 96h40M2 124h34M14 152h30M6 180h26"/>
  </g>
  <g fill="none" stroke="#1a0d04" stroke-linecap="round" stroke-linejoin="round">
    <path d="M126 80l-22 30-14 14" stroke-width="15"/>
    <path d="M92 126l52 22-6 58 20 6" stroke-width="20"/>
    <path d="M92 126l-24 40-38 36 8 10" stroke-width="20"/>
    <path d="M132 66l-38 60" stroke-width="32"/>
    <path d="M136 74l22 26 16 18" stroke-width="15"/>
  </g>
  <circle cx="146" cy="44" r="17" fill="#1a0d04"/>
  <g>
    <circle cx="186" cy="132" r="17" fill="#fff"/>
    <path d="M169 132h34M186 115v34M174 120c7 7 7 17 0 24M198 120c-7 7-7 17 0 24" fill="none" stroke="#1a0d04" stroke-width="2.5"/>
  </g>
</svg>`;

/* sprinter in the "set" position: hands down, hips up, about to explode */
const SPRINT = `<svg viewBox="0 0 320 200" aria-hidden="true">
  <rect width="320" height="200" fill="#f26a1b"/>
  <g stroke="#1a0d04" stroke-opacity=".18" stroke-width="5"><path d="M0 172h320M250 172v28M262 172v28"/></g>
  <g stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"><path d="M14 92h34M6 116h30M18 140h26"/></g>
  <ellipse cx="160" cy="176" rx="96" ry="6" fill="#000" opacity=".16"/>
  <g fill="none" stroke="#1a0d04" stroke-linecap="round" stroke-linejoin="round">
    <path d="M128 92l50 40-12 38" stroke-width="20"/>
    <path d="M128 92l-34 28-30 46 -14 4" stroke-width="20"/>
    <path d="M128 92l70 -12" stroke-width="30"/>
    <path d="M196 84l12 46 2 40" stroke-width="13"/>
    <path d="M188 86l-2 46 -6 38" stroke-width="13"/>
  </g>
  <circle cx="222" cy="98" r="15" fill="#1a0d04"/>
</svg>`;

const TROPHY = `<svg class="athlete" viewBox="0 0 220 240" aria-hidden="true">
  <ellipse cx="120" cy="226" rx="70" ry="8" fill="#000" opacity=".16"/>
  <path d="M70 30h100v70a50 50 0 0 1-100 0z" fill="#1a0d04"/>
  <path d="M70 48H40v18a34 34 0 0 0 34 34M170 48h30v18a34 34 0 0 1-34 34" fill="none" stroke="#1a0d04" stroke-width="12"/>
  <path d="M108 148h24v38h-24z" fill="#1a0d04"/>
  <rect x="78" y="186" width="84" height="34" rx="6" fill="#1a0d04"/>
  <path d="M120 52l9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3z" fill="#fff" fill-opacity=".9"/>
</svg>`;

const COURT = `<svg class="court" viewBox="0 0 400 230" aria-hidden="true">
  <g fill="none" stroke="#1a0d04" stroke-opacity=".22" stroke-width="5">
    <path d="M-10 225h420"/>
    <path d="M40 225a160 160 0 0 1 320 0"/>
    <rect x="135" y="95" width="130" height="130"/>
    <path d="M150 95a50 50 0 0 1 100 0"/>
  </g>
</svg>`;

/* ---------- derived numbers ---------- */
const activeDays = () => {
  const set = new Set();
  S.tests.forEach(t => set.add(dayKey(new Date(t.at))));
  S.workouts.forEach(w => set.add(dayKey(new Date(w.at))));
  return set;
};
const streaks = days => {
  let cur = 0; const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1); // today not done yet keeps yesterday's streak alive
  while (days.has(dayKey(d))) { cur++; d.setDate(d.getDate() - 1); }
  const now = new Date(), thisMonth = [...days].filter(k => k.startsWith(`${now.getFullYear()}-${pad2(now.getMonth() + 1)}`)).length;
  return { cur, thisMonth, total: days.size };
};

/* ---------- views ---------- */
function render() {
  if (!S.name || !S.skill) return renderOnboarding();
  renderHome();
}

function renderOnboarding() {
  const step = S.name ? 1 : U.step;
  const app = $('#app');
  if (step === 0) {
    app.innerHTML = `<section class="ob">
      <div class="ob-hero pad">
        <div class="brand">First Step</div>
        <div style="position:relative">${COURT}<div style="position:absolute;inset:0;display:flex;justify-content:center">${ATHLETE.replace('class="athlete"', 'style="height:100%;width:auto"')}</div></div>
      </div>
      <form class="ob-body pad" id="f-name" autocomplete="off">
        <h1>Win the first step.</h1>
        <p class="lead">Test your burst, follow the drills, and watch your time drop. Let's set you up.</p>
        <div class="field"><label for="name">What should we call you?</label>
          <input id="name" name="name" maxlength="30" placeholder="First name" value="${esc(U.draft)}" enterkeyhint="next"></div>
        <div class="spacer"></div>
        <div class="dots" aria-hidden="true"><i class="on"></i><i></i></div>
        <button class="btn" id="b-next" ${U.draft.trim() ? '' : 'disabled'}>Next</button>
      </form>
    </section>`;
    const inp = $('#name');
    inp.addEventListener('input', () => { U.draft = inp.value; $('#b-next').disabled = !inp.value.trim(); });
    $('#f-name').addEventListener('submit', e => {
      e.preventDefault();
      const n = inp.value.trim(); if (!n) return;
      S.name = n; save(); U.step = 1; render();
    });
    return;
  }
  let pick = S.skill || 'first-step';
  app.innerHTML = `<section class="ob">
    <div class="ob-body pad" style="padding-top:max(32px,env(safe-area-inset-top))">
      <h1>What do you want to work on, ${esc(S.name)}?</h1>
      <p class="lead">Pick one skill. More are on the way.</p>
      <div class="skills" role="group" aria-label="Skills">
        ${SKILLS.map(s => `<button type="button" class="skill" data-id="${s.id}" aria-pressed="${s.id === pick}" ${s.ready ? '' : 'disabled'}>
          ${ICONS[s.icon]}<div><b>${s.name}</b><span>${s.desc}</span></div>${s.ready ? '' : '<span class="tag">Soon</span>'}</button>`).join('')}
      </div>
      <div class="spacer"></div>
      <div class="dots" aria-hidden="true"><i></i><i class="on"></i></div>
      <button class="btn" id="b-go">Let's go</button>
      <button class="btn ghost" id="b-back">Back</button>
    </div>
  </section>`;
  app.querySelectorAll('.skill').forEach(b => b.addEventListener('click', () => {
    pick = b.dataset.id;
    app.querySelectorAll('.skill').forEach(x => x.setAttribute('aria-pressed', x === b));
  }));
  $('#b-go').addEventListener('click', () => { S.skill = pick; save(); render(); });
  $('#b-back').addEventListener('click', () => { U.draft = S.name; S.name = ''; save(); U.step = 0; render(); });
}

function heroStat() {
  if (!S.tests.length) return `
    <div class="stat"><div class="big">--<small>sec</small></div>
      <div class="meta"><b>No time yet</b>Your first test sets the baseline we beat.</div></div>
    <button class="btn dark cta" data-act="measure">Take your baseline test</button>`;
  const best = Math.min(...S.tests.map(t => t.seconds));
  const first = S.tests[0], last = S.tests[S.tests.length - 1];
  const diff = first.seconds - best;
  const meta = S.tests.length > 1 && diff > 0
    ? `<b>${fmtSec(diff)}s faster</b>than your first test on ${fmtDate(first.at)}`
    : `<b>Personal best</b>Last test ${fmtDate(last.at)}`;
  return `<div class="stat"><div class="big">${fmtSec(best)}<small>sec</small></div><div class="meta">${meta}</div></div>`;
}

function calendar() {
  const now = new Date();
  if (!U.month) U.month = { y: now.getFullYear(), m: now.getMonth() };
  const { y, m } = U.month;
  const first = new Date(y, m, 1), daysIn = new Date(y, m + 1, 0).getDate();
  const days = activeDays(), tk = todayKey();
  const cells = [];
  for (let i = 0; i < first.getDay(); i++) cells.push('<div class="day out"></div>');
  for (let d = 1; d <= daysIn; d++) {
    const date = new Date(y, m, d), k = dayKey(date);
    const cls = ['day', days.has(k) && 'done', k === tk && 'today', date > now && k !== tk && 'future'].filter(Boolean).join(' ');
    cells.push(`<div class="${cls}" aria-label="${date.toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}${days.has(k) ? ', trained' : ''}">${days.has(k) ? ICONS.check : d}</div>`);
  }
  const st = streaks(days);
  const label = first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const atNow = y === now.getFullYear() && m === now.getMonth();
  return `<div class="cal">
    <div class="cal-head"><h3>${label}</h3><div class="nav">
      <button class="iconbtn" data-act="prev" aria-label="Previous month">${ICONS.prev}</button>
      <button class="iconbtn" data-act="next" aria-label="Next month" ${atNow ? 'disabled style="opacity:.3"' : ''}>${ICONS.next}</button></div></div>
    <div class="cal-grid">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => `<div class="dow">${d}</div>`).join('')}${cells.join('')}</div>
    <div class="streak"><div><b>${st.cur}</b>day streak</div><div><b>${st.thisMonth}</b>days this month</div><div><b>${st.total}</b>days total</div></div>
  </div>`;
}

function history() {
  if (!S.tests.length) return '<div class="empty">Your test times will show up here.</div>';
  return `<div class="history">${S.tests.slice(-5).reverse().map(t =>
    `<div class="row"><div><b>${fmtSec(t.seconds)}s</b></div><span>${esc(t.method === 'stopwatch' ? 'Stopwatch' : 'Slow-mo')} · ${fmtDate(t.at)}</span></div>`).join('')}</div>`;
}

function renderHome() {
  const skill = SKILLS.find(s => s.id === S.skill) || SKILLS[0];
  const did = activeDays().has(todayKey());
  const tab = U.tab === 'results' ? 'results' : 'training';
  const header = `<header class="top pad"><span class="hi">${tab === 'training' ? 'First Step' : 'Hey, ' + esc(S.name)}</span>
      <button class="iconbtn" data-act="settings" aria-label="Settings">${ICONS.gear}</button></header>`;
  const training = `
    <section class="welcome pad">
      <h1>Hey, ${esc(S.name)}</h1>
      <p class="sub">${did ? 'Nice work today. Keep it rolling.' : 'Ready to train?'}</p>
    </section>
    <section class="pad">
      <article class="excard">
        <div class="exart">${SPRINT}</div>
        <div class="exbody">
          <span class="exkick">${skill.name} · 3-yard burst</span>
          <h2>Burst exercise</h2>
          <p>Explode out of your stance and beat your defender.</p>
          <div class="exbtns">
            <button class="btn" data-act="${S.tests.length ? 'program' : 'measure'}">${S.tests.length ? 'Start' : 'Start: baseline test'}</button>
            <button class="btn ghost" data-act="measure">${ICONS.stopwatch}Measure</button>
          </div>
        </div>
      </article>
    </section>
    <section class="section pad"><h2>This month</h2>${calendar()}</section>`;
  const results = `
    <section class="hero pad">
      ${TROPHY}
      <div class="skillname">${skill.name} · 3-yard burst</div>
      <h1>${S.tests.length ? 'Your best burst' : 'Get your number'}</h1>
      ${heroStat()}
    </section>
    <section class="section pad"><h2>Recent tests</h2>${history()}</section>
    <section class="section pad"><h2>Training days</h2>${calendar()}</section>`;
  $('#app').innerHTML = `${header}${tab === 'training' ? training : results}
    <p class="foot pad">Saved on this phone only.</p>
    <nav class="tabbar" aria-label="Main">
      <button data-act="tab" data-tab="training" aria-current="${tab === 'training' ? 'page' : 'false'}">${ICONS.training}<span>Training</span></button>
      <button data-act="tab" data-tab="results" aria-current="${tab === 'results' ? 'page' : 'false'}">${ICONS.trophy}<span>Results</span></button>
    </nav>`;
}

/* ---------- sheets ---------- */
function sheet(html, bind) {
  const el = $('#sheet');
  el.innerHTML = `<div class="panel" role="dialog" aria-modal="true">${html}</div>`;
  el.hidden = false;
  el.onclick = e => { if (e.target === el || e.target.closest('[data-close]')) closeSheet(); };
  bind && bind(el);
  el.querySelector('input,button')?.focus();
}
function closeSheet() { const el = $('#sheet'); el.hidden = true; el.innerHTML = ''; }

function measureSheet() {
  sheet(`<h2>Log a time</h2>
    <p>The slow-motion video test is coming in the next build. For now, have someone time a 3-yard burst from triple threat and enter it here.</p>
    <form id="f-time" class="field" autocomplete="off">
      <label for="secs">Time in seconds</label>
      <input id="secs" inputmode="decimal" placeholder="e.g. 0.85" enterkeyhint="done">
    </form>
    <button class="btn" id="b-save" disabled>Save time</button>
    <button class="btn ghost" data-close>Cancel</button>`, el => {
    const inp = el.querySelector('#secs'), b = el.querySelector('#b-save');
    const val = () => { const n = parseFloat(inp.value.replace(',', '.')); return n > 0 && n < 10 ? n : null; };
    inp.addEventListener('input', () => { b.disabled = !val(); });
    const go = e => { e?.preventDefault(); const n = val(); if (!n) return;
      S.tests.push({ id: Date.now().toString(36), at: new Date().toISOString(), seconds: n, method: 'stopwatch' });
      save(); closeSheet(); render(); };
    el.querySelector('#f-time').addEventListener('submit', go);
    b.addEventListener('click', go);
  });
}

function programSheet() {
  sheet(`<h2>Workout program</h2>
    <p>Coming soon: a day-by-day first-step program with a coach who does every drill with you, a timer for each set and one for the whole session.</p>
    <button class="btn" data-close>Got it</button>`);
}

function settingsSheet() {
  sheet(`<h2>Settings</h2>
    <form id="f-rename" class="field" autocomplete="off"><label for="rename">Your name</label>
      <input id="rename" maxlength="30" value="${esc(S.name)}"></form>
    <button class="btn" id="b-rename">Save name</button>
    <button class="btn ghost" id="b-reset">Start over</button>
    <button class="btn ghost" data-close>Close</button>`, el => {
    const r = el.querySelector('#rename');
    const go = e => { e?.preventDefault(); const n = r.value.trim(); if (n) { S.name = n; save(); } closeSheet(); render(); };
    el.querySelector('#f-rename').addEventListener('submit', go);
    el.querySelector('#b-rename').addEventListener('click', go);
    el.querySelector('#b-reset').addEventListener('click', () => {
      sheet(`<h2>Start over?</h2><p>This deletes your name, skill choice and every saved time on this phone.</p>
        <button class="btn" id="b-yes">Yes, delete everything</button><button class="btn ghost" data-close>Keep my data</button>`, el2 => {
        el2.querySelector('#b-yes').addEventListener('click', () => { S = blank(); save(); U = { step: 0, draft: 'Etai', month: null, tab: 'training' }; closeSheet(); render(); });
      });
    });
  });
}

/* ---------- events ---------- */
$('#app').addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a || a.disabled) return;
  const act = a.dataset.act;
  if (act === 'measure') measureSheet();
  else if (act === 'program') programSheet();
  else if (act === 'settings') settingsSheet();
  else if (act === 'tab') { U.tab = a.dataset.tab; render(); scrollTo(0, 0); }
  else if (act === 'prev' || act === 'next') {
    const d = new Date(U.month.y, U.month.m + (act === 'prev' ? -1 : 1), 1);
    U.month = { y: d.getFullYear(), m: d.getMonth() }; render();
  }
});
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });

/* ---------- start ---------- */
const hot = self.claude?.hot;
hot?.snapshot(() => U);
const start = d => { if (d && typeof d === 'object' && 'step' in d) U = { ...U, ...d }; render(); };
hot?.ready ? hot.ready(start) : start(hot?.data);

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
}
