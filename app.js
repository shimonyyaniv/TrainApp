{
/* ---------- storage (one player, on this phone) ---------- */
const KEY = 'firststep.v1';
const blank = () => ({ v: 1, name: '', skill: null, tests: [], workouts: [], levels: {}, equip: null, place: null, schedule: null, badges: {}, sport: 'basketball', gameDay: null, skillLv: {}, setups: [] });
let S = blank();
try { const raw = localStorage.getItem(KEY); if (raw) S = { ...blank(), ...JSON.parse(raw) }; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ui-only state (kept across hot reloads) */
let U = { step: 0, draft: 'Etai', tab: 'training', view: null, sel: null };

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad2 = n => String(n).padStart(2, '0');
const dayKey = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const todayKey = () => dayKey(new Date());
const fmtSec = s => s.toFixed(2);
const fmtDate = iso => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

/* practices come from playbooks/<id>/ (see playbooks.js); READY lists their ids in home-page order */
const READY = [];
const practice = sk => PRACTICES.find(p => p.id === sk);

/* Only drills with a coach clip are offered, and a practice opens once its clips cover the kinds of drill in
   its playbook's "open" list. Both follow content/drills/index.json, so new clips need no code change.
   If that list could not be read (CLIPS is null), everything is offered. */
const filmed = d => !CLIPS || CLIPS.has(d.id);
const isOpen = sk => Object.entries(practice(sk)?.open || {}).every(([cat, n]) => drillsOf(sk).filter(d => d.cat === cat).length >= n);
const openSks = () => READY.filter(isOpen);

/* ---------- per-skill measurement ---------- */
const cmToIn = cm => cm / 2.54;
/* The two filmed tests need their own wording. Their benchmarks and level bars live in playbook.json.
   Every other practice is measured by typing in a number, and is built by entryMet() from its playbook. */
const MET = {
  'first-step': {
    title: 'Burst exercise', kick: '5 m burst', blurb: 'Explode out of your stance and beat your defender.',
    lower: true, fmt: v => v.toFixed(2), unit: 'sec', u: 's', sub: () => '', disp: v => v, axisDp: 2,
    note: 'Seconds · lower is faster', best: 'Your best burst', none: 'No time yet', better: 'faster', worse: 'slower',
    diff: d => `${d.toFixed(2)}s`, measureTitle: 'Burst measurement', filmTitle: 'Film your burst', markTitle: 'Mark your burst',
    marks: ['1 · First movement', '2 · Crosses finish'], setLbl: ['Set start', 'Set finish'], result: 'Your time',
    markTip: 'Scrub to the first frame where you move and tap Set start, then to where you cross the finish and tap Set finish.',
    camMsg: 'Prop the phone on its side so you can see both marks.', goMsg: 'Explode!', readyMsg: 'Go to the start mark and get in your stance.',
    manualBtn: 'Use a stopwatch time instead',
    gainLbl: 'Faster by', what: 'burst', art: 'SPRINT',
  },
  'vertical': {
    title: 'Jump High', kick: 'Vertical jump', blurb: 'Get up higher and finish above the rim.',
    lower: false, fmt: cm => cmToIn(cm).toFixed(1), unit: 'in', u: ' in', sub: cm => `${Math.round(cm)} cm`, disp: cmToIn, axisDp: 1,
    note: 'Inches · higher is better', best: 'Your best jump', none: 'No jump yet', better: 'higher', worse: 'lower',
    diff: d => `${cmToIn(d).toFixed(1)} in`, measureTitle: 'Jump measurement', filmTitle: 'Film your jump', markTitle: 'Mark your jump',
    marks: ['1 · Take-off', '2 · Landing'], setLbl: ['Set take-off', 'Set landing'], result: 'Your jump',
    markTip: 'Scrub to the last frame where your toes touch the floor and tap Set take-off, then to the first frame they touch again and tap Set landing.',
    camMsg: 'Put the phone low, on its side, so it sees your feet clearly.', goMsg: 'Jump!', readyMsg: 'Stand on your spot, side-on to the phone.',
    manualBtn: 'Enter a measured height instead',
    gainLbl: 'Higher by', what: 'jump', art: 'JUMPART',
  },
};
const BIG_ART = { SPRINT: () => SPRINT, JUMPART: () => JUMPART };
function entryMet(p) {
  const m = p.measure, u = { sec: 's', '%': '%', reps: ' reps' }[m.unit] || ' ' + m.unit, lower = m.better === 'lower';
  const num = v => v.toFixed(m.dp);
  return { entry: true, title: m.title, kick: m.kick, blurb: m.blurb, lower, fmt: num, unit: m.unit, u, sub: () => '', disp: v => v, axisDp: m.dp,
    best: m.best, none: m.none, better: lower ? 'faster' : 'better', worse: lower ? 'slower' : 'lower', gainLbl: lower ? 'Faster by' : 'Up by',
    diff: d => num(d) + (m.unit === 'reps' && num(d) === '1' ? ' rep' : u), measureTitle: m.name, result: m.name, what: m.what, attempts: m.attempts };
}
/* called once the playbooks are loaded */
function setupPractices() {
  PRACTICES.forEach(p => {
    const m = p.measure;
    MET[p.id] = { ...(m.kind === 'video' ? MET[p.id] : entryMet(p)), retestDays: m.retestDays, benchNote: m.benchNote,
      bench: (m.benchIn ? m.benchIn.map(([n, v]) => [n, v * 2.54]) : m.bench), bars: m.barsIn ? m.barsIn.map(v => v * 2.54) : m.bars };
    READY.push(p.id);
  });
  /* equipment added with the playbooks: tick it for athletes whose saved place already implies it */
  if (!S.eqv) {
    const pl = PLACES.find(x => x.id === S.place), NEW = ['court', 'weights', 'pullbar', 'medball', 'rope', 'ladder', 'roller', 'bike'];
    if (pl && S.equip) S.equip = [...new Set([...S.equip, ...pl.equip.filter(e => NEW.includes(e))])];
    S.eqv = 2; save();
  }
}
const curSk = () => READY.includes(U.sk) ? U.sk : (READY.includes(S.skill) && isOpen(S.skill) ? S.skill : 'first-step');
const MX = (sk = curSk()) => MET[sk];
const val = t => t.v ?? t.seconds;
const testsOf = (sk = curSk()) => S.tests.filter(t => (t.skill || 'first-step') === sk);
const isBetter = (a, b, sk = curSk()) => MET[sk].lower ? a < b : a > b;
const bestOf = (arr, sk = curSk()) => arr.length ? (MET[sk].lower ? Math.min(...arr) : Math.max(...arr)) : null;
const gain = (from, to, sk = curSk()) => MET[sk].lower ? from - to : to - from;
const SPORT = () => SPORTS[S.sport] || SPORTS.basketball;
/* flight-time method: jump height = g · t² / 8 */
const flightToCm = t => 9.81 * t * t / 8 * 100;

const ICONS = {
  burst: '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="27" cy="9" r="4" fill="currentColor" stroke="none"/><path d="M25 15l-6 11 7 4 3 9M19 26l-8 6M24 18l8 5M4 18h8M2 25h7M6 32h5"/></svg>',
  ball: '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="3"><circle cx="22" cy="22" r="16"/><path d="M6 22h32M22 6v32M11 10c6 6 6 18 0 24M33 10c-6 6-6 18 0 24"/></svg>',
  jump: '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="22" cy="8" r="4" fill="currentColor" stroke="none"/><path d="M22 14v14M14 12l8 6 8-6M22 28l-6 7M22 28l6 7M8 41h28"/></svg>',
  slide: '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="22" cy="9" r="4" fill="currentColor" stroke="none"/><path d="M22 15v11M10 18l12 2 12-2M22 26l-9 10M22 26l9 10M3 40h6M35 40h6"/></svg>',
  cut: '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 38L18 22 10 14 28 8M28 8l-8-3M28 8l-3 8M30 38l4-8 4 8zM22 30l3-6 3 6z"/></svg>',
  weight: '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 22h16M11 12v20M33 12v20M5 17v10M39 17v10"/></svg>',
  heart: '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 37C10 29 5 22 5 15.5a8.5 8.5 0 0 1 17-2 8.500 8.500 0 0 1 17 2C39 22 34 29 22 37z"/><path d="M11 21h6l3-6 4 11 3-5h6"/></svg>',
  flow: '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="13" r="4" fill="currentColor" stroke="none"/><path d="M15 19l5 11h18M20 30L6 34M16 22l14 2M5 40h34"/></svg>',
  guard: '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 5l14 5v11c0 9-6 15-14 18C14 36 8 30 8 21V10z"/><path d="M15 21l5 5 9-10"/></svg>',
  stopwatch: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="20" cy="23" r="13"/><path d="M20 23l5-6M16 4h8M20 4v6M31 10l3-3"/></svg>',
  program: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="8" width="30" height="27" rx="5"/><path d="M5 16h30M13 4v7M27 4v7M14 26l4 4 8-8"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 2 5 13.5h6L10 22l9-12h-6.2z"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-5 1-8z"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3"/></svg>',
  training: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v6M7 8v12M21 8v12M25 11v6M7 14h14"/></svg>',
  practices: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="8" height="8" rx="2.5"/><rect x="16" y="4" width="8" height="8" rx="2.5"/><rect x="4" y="16" width="8" height="8" rx="2.5"/><rect x="16" y="16" width="8" height="8" rx="2.5"/></svg>',
  coaches: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="9" r="4.5"/><path d="M3 24c0-5 3.5-8 8-8s8 3 8 8M19 5a4.5 4.5 0 0 1 0 8M22 17c2 1 3 3.5 3 7"/></svg>',
  trophy: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h12v7a6 6 0 0 1-12 0V4zM8 7H4v2a4 4 0 0 0 4 4M20 7h4v2a4 4 0 0 1-4 4M14 17v4M9 24h10M11 21h6"/></svg>',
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
/* player in the air, reaching for the rim */
const JUMPART = `<svg viewBox="0 0 320 200" aria-hidden="true">
    <rect x="236" y="14" width="70" height="46" rx="3" fill="#fff" fill-opacity=".85" stroke="#1a0d04" stroke-width="4"/>
  <rect x="258" y="32" width="26" height="18" fill="none" stroke="#1a0d04" stroke-width="3"/>
  <path d="M244 62h40" stroke="#1a0d04" stroke-width="5" stroke-linecap="round"/>
  <path d="M248 64l6 22h22l6-22" fill="none" stroke="#fff" stroke-width="2.5" stroke-opacity=".8"/>
  <g stroke="#1a0d04" stroke-opacity=".18" stroke-width="5"><path d="M0 180h320"/></g>
  <ellipse cx="160" cy="184" rx="44" ry="5" fill="#000" opacity=".14"/>
  <g stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"><path d="M140 168v-22M160 172v-26M180 168v-22"/></g>
  <g fill="none" stroke="#1a0d04" stroke-linecap="round" stroke-linejoin="round">
    <path d="M160 98l-8 26 -6 24" stroke-width="18"/>
    <path d="M160 98l14 22 -10 24" stroke-width="18"/>
    <path d="M166 50l-6 48" stroke-width="28"/>
    <path d="M170 56l22 -22 16 -18" stroke-width="13"/>
    <path d="M162 58l-20 14 -10 18" stroke-width="13"/>
  </g>
  <circle cx="172" cy="34" r="14" fill="#1a0d04"/>
  <circle cx="216" cy="10" r="11" fill="#fff"/><path d="M205 10h22M216 -1v22" stroke="#1a0d04" stroke-width="2"/>
</svg>`;

const SPRINT = `<svg viewBox="0 0 320 200" aria-hidden="true">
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
/* ---------- views ---------- */
function render() {
  if (U.view !== 'rec' && typeof stopCamera === 'function') stopCamera();
  if (U.view !== 'play' && typeof P === 'object') clearInterval(P.timer);
  if (!S.name || !S.skill) return renderOnboarding();
  if (U.view && VIEWS[U.view]) return VIEWS[U.view]();
  renderHome();
}

function renderOnboarding() {
  const step = S.name ? 1 : U.step;
  const app = $('#app');
  if (step === 0) {
    app.innerHTML = `<section class="ob">
      <div class="ob-hero pad">
        <div class="brand"><span class="logo inv">${ICONS.bolt}</span>TrainApp</div>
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
  let pick = READY.includes(S.skill) && isOpen(S.skill) ? S.skill : 'first-step';
  app.innerHTML = `<section class="ob">
    <div class="ob-body pad" style="padding-top:max(32px,env(safe-area-inset-top))">
      <h1>What do you want to work on, ${esc(S.name)}?</h1>
      <p class="lead">Pick where to start. You can switch any time.</p>
      <div class="skills" role="group" aria-label="Skills">
        ${PRACTICE_GROUPS.map(g => `<h2 class="sk-group">${g.name}</h2>${g.practices.map(practice).map(p => `<button type="button" class="skill" data-id="${p.id}" aria-pressed="${p.id === pick}"${isOpen(p.id) ? '' : ' disabled'}>
          ${ICONS[p.icon]}<div><b>${p.name}</b><span>${isOpen(p.id) ? p.desc : 'Coming soon'}</span></div></button>`).join('')}`).join('')}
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

function resultsCard() {
  const m = MX(), ts = testsOf();
  if (!ts.length) return `<div class="rtop"><div><span class="rlbl">${m.best}</span><div class="rbig">--<small>${m.unit === 'sec' ? 's' : m.unit}</small></div></div></div>
    <p class="muted">Your first test sets the baseline we beat.</p>
    <button class="btn" data-act="measure">Take your baseline test</button>`;
  const best = bestOf(ts.map(val)), g = gain(val(ts[0]), best);
  const pill = ts.length > 1 && g > 0 ? `<span class="gpill">${ICONS.up}${m.diff(g)} ${m.better}</span>` : '';
  return `<div class="rtop"><div><span class="rlbl">${m.best}</span><div class="rbig">${m.fmt(best)}<small>${m.unit === 'sec' ? 's' : m.unit}</small></div>${m.sub(best) ? `<span class="rlbl">${m.sub(best)}</span>` : ''}</div>${pill}</div>
    ${chartBox()}`;
}

/* ---------- benchmarks: where he stands vs pro, college, high school ---------- */
function nextLevel(v, sk = curSk()) {
  const b = MET[sk].bench, above = b.filter(([, x]) => !isBetter(v, x, sk) && v !== x);
  return above.length ? above[above.length - 1] : null;
}
function benchSection() {
  const m = MX(), ts = testsOf(), best = ts.length ? bestOf(ts.map(val)) : null;
  const rows = m.bench.map(([lv, x]) => ({ lv, x }));
  if (best != null) rows.push({ lv: 'You', x: best, you: true });
  rows.sort((a, b) => m.lower ? a.x - b.x : b.x - a.x);
  const nx = best != null ? nextLevel(best) : null;
  const top = best != null && !nx;
  const head = best == null ? 'Take a test to see where you stand.'
    : top ? (/NBA/.test(m.bench[0][0]) ? 'You are at NBA level. Unreal.' : 'You are past every mark on this list.')
    : `<b>${m.diff(Math.abs(nx[1] - best))}</b> to reach ${nx[0]}.`;
  return `<section class="section pad"><h2>How you compare</h2>
    <div class="bench">
      <p class="bench-head">${head}</p>
      ${rows.map(r => `<div class="brow${r.you ? ' you' : ''}"><span>${r.you ? esc(S.name) : r.lv}</span><b>${m.fmt(r.x)}${m.u}</b></div>`).join('')}
      <p class="bench-note">${m.benchNote}</p>
    </div></section>`;
}

function history() {
  const m = MX(), ts = testsOf();
  if (!ts.length) return '<div class="empty">Your measurements will show up here.</div>';
  const how = t => t.method === 'stopwatch' ? 'Stopwatch' : t.method === 'manual' ? 'Measured' : 'Video';
  return `<div class="history">${ts.map((t, i) => ({ t, i })).reverse().map(({ t, i }) =>
    `<button class="row${U.sel === i ? ' sel' : ''}" data-act="sel" data-i="${i}"><span class="uicon sm">${t.method === 'video' || !t.method ? ICONS.video : ICONS.stopwatch}</span><span class="utxt"><b>Measurement #${i + 1}</b><span>${how(t)} · ${fmtDate(t.at)}${i === ts.length - 1 && ts.length > 1 && val(t) === bestOf(ts.map(val)) ? ' · new best' : ''}</span></span><b class="rv">${m.fmt(val(t))}${m.u}</b></button>`).join('')}</div>`;
}

/* ---------- progress chart: x = measurement number, y = seconds ---------- */
function chartBox() {
  return `<div class="chartbox"><svg id="chart" role="img" aria-label="${esc(MX().kick)} for each measurement"></svg><div class="chart-note">${MX().lower ? 'Faster is higher' : 'Higher is better'}</div></div>`;
}
let chartRO = null;
function drawChart() {
  const svg = document.getElementById('chart');
  chartRO?.disconnect(); chartRO = null;
  if (!svg) return;
  const paint = () => {
    const W = svg.clientWidth || 320, H = 220, L = 40, R = 18, T = 34, B = 34;
    const m = MX(), ts = testsOf(), pts = ts.map(t => m.disp(val(t))), n = pts.length;
    if (!n) return;
    let lo = Math.min(...pts), hi = Math.max(...pts);
    const padv = Math.max(m.entry ? Math.max(hi * 0.04, m.lower ? 0.05 : 1) : m.lower ? 0.05 : 1, (hi - lo) * 0.25); lo = Math.max(0, lo - padv); hi = hi + padv;
    const step = (hi - lo) / 3;
    const x = i => n === 1 ? L + (W - L - R) / 2 : L + (W - L - R) * i / (n - 1);
    const y = v => T + (H - T - B) * (m.lower ? (v - lo) : (hi - v)) / (hi - lo);   // faster is higher
    const every = Math.ceil(n / Math.max(1, Math.floor((W - L - R) / 34)));
    let g = '';
    for (let k = 0; k <= 3; k++) { const v = lo + step * k, yy = y(v);
      g += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" class="grid"/><text x="${L - 8}" y="${yy + 4}" class="ax" text-anchor="end">${v.toFixed(m.axisDp)}</text>`; }
    pts.forEach((_, i) => { if (i % every === 0 || i === n - 1) g += `<text x="${x(i)}" y="${H - 10}" class="ax" text-anchor="middle">#${i + 1}</text>`; });
    const P = pts.map((v, i) => `${x(i)},${y(v)}`).join(' ');
    const by = y(pts[0]);
    const base = n > 1 ? `<line x1="${L}" x2="${W - R}" y1="${by}" y2="${by}" class="base"/><text x="${W - R}" y="${by - 7}" class="ax" text-anchor="end">Baseline ${m.fmt(val(ts[0]))}${m.u}</text>` : '';
    const line = n > 1 ? `<polygon class="area" points="${x(0)},${H - B} ${P} ${x(n - 1)},${H - B}"/>${base}<polyline class="ln" points="${P}"/>` : '';
    const sel = U.sel != null && U.sel < n ? U.sel : n - 1;
    const dots = pts.map((v, i) => `<g class="pt${i === sel ? ' on' : ''}" data-act="sel" data-i="${i}" tabindex="0" role="button" aria-label="Measurement ${i + 1}: ${m.fmt(val(ts[i]))} ${m.unit}, ${fmtDate(ts[i].at)}">
      <circle cx="${x(i)}" cy="${y(v)}" r="20" class="hit"/><circle cx="${x(i)}" cy="${y(v)}" r="${i === sel ? 8 : 6}" class="dot"/></g>`).join('');
    const sx = x(sel), sy = y(pts[sel]), lbl = `#${sel + 1} · ${m.fmt(val(ts[sel]))}${m.u} · ${fmtDate(ts[sel].at)}`;
    const tw = lbl.length * 7.4 + 16, tx = Math.min(Math.max(sx - tw / 2, 4), W - tw - 4), ty = 2;
    const tip = `<g class="tip"><line x1="${sx}" x2="${sx}" y1="${ty + 26}" y2="${sy - 9}" class="guide"/><rect x="${tx}" y="${ty}" width="${tw}" height="26" rx="8"/><text x="${tx + tw / 2}" y="${ty + 17}" text-anchor="middle">${lbl}</text></g>`;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
    svg.innerHTML = g + line + dots + tip;
  };
  paint();
  chartRO = new ResizeObserver(paint); chartRO.observe(svg);
}

function skillCard(sk) {
  const m = MET[sk], ts = testsOf(sk), banner = retestBanner(sk);
  let stats = '';
  if (ts.length) {
    const base = val(ts[0]), best = bestOf(ts.map(val), sk), g = gain(base, best, sk);
    const num = v => `${m.fmt(v)}<small>${m.unit === 'sec' ? 's' : m.unit}</small>`;
    stats = `<div class="exstats">
      <div><span>Baseline</span><b>${num(base)}</b></div>
      <div><span>Best</span><b>${num(best)}</b></div>
      <div><span>${m.gainLbl}</span><b class="hl">${g > 0 ? num(g) : '–'}</b></div></div>`;
  }
  return `<section class="pad cardwrap">
      <article class="excard">
        <div class="extop"><span class="pill">${m.kick}</span></div>
        ${ts.length ? '' : `${m.art ? `<div class="exart">${BIG_ART[m.art]()}</div>` : `<div class="exart ico">${ICONS[practice(sk).icon]}</div>`}`}
        <div class="exbody">
          <h2>${m.title}</h2>
          <p>${m.blurb}</p>
          ${banner || stats}
          <div class="exbtns">
            <button class="btn ink" data-act="t-start" data-sk="${sk}">Start workout</button>
            <button class="btn outline" data-act="measure" data-sk="${sk}">${ICONS.stopwatch}Measure</button>
          </div>
        </div>
      </article>
    </section>`;
}

/* one line about where the athlete stands in a practice */
const levelText = sk => { const lv = S.skillLv?.[sk]; return lv ? (lv.due ? 'Bar test due' : tierName(lv.tier, sk)) : 'Not tested yet'; };

/* home: switch today's practice without leaving the page */
const practiceSwitch = () => `<nav class="pswitch" aria-label="Choose a practice">${openSks().map(sk => `<button data-act="pick" data-sk="${sk}" aria-pressed="${sk === curSk()}">${ICONS[practice(sk).icon]}<span>${esc(practice(sk).tab)}</span></button>`).join('')}</nav>`;

/* the head coach's pick for today, from simple load rules (see content/coach/sam-whitaker/prompt.md):
   no hard legs the day after hard legs, two hard leg days a week, then the practice left alone the longest */
function headPick() {
  const now = new Date(), wk = mondayKey(now), tk = todayKey(), y = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  const log = S.workouts.filter(w => practice(w.skill || 'first-step')).map(w => ({ sk: w.skill || 'first-step', at: new Date(w.at) }));
  const hard = [...new Set(log.filter(w => hardLegs(w.sk) && mondayKey(w.at) === wk).map(w => dayKey(w.at)))];
  const recent = log.some(w => hardLegs(w.sk) && [tk, y].includes(dayKey(w.at)));
  const light = recent || hard.length >= 2;
  const doneToday = new Set(log.filter(w => dayKey(w.at) === tk).map(w => w.sk));
  const last = sk => Math.max(0, ...log.filter(w => w.sk === sk).map(w => +w.at));
  const pool = openSks().filter(sk => !doneToday.has(sk) && !(light && hardLegs(sk)));
  if (!pool.length) return null;
  const sk = pool.reduce((a, b) => last(b) < last(a) ? b : a), days = Math.round((new Date(tk) - new Date(dayKey(new Date(last(sk))))) / DAY_MS);
  const why = recent ? 'Your legs worked hard, so go lighter next.'
    : light ? 'Two hard leg days this week is enough. Go lighter.'
    : !last(sk) ? 'You have not trained this one yet.'
    : `It has been ${days} day${days === 1 ? '' : 's'} since your last one.`;
  return { sk, why };
}
function headPickRow() {
  const c = headCoach(), p = c && headPick(); if (!p) return '';
  return `<div class="pad"><button class="br-coach hpick" data-act="pick" data-sk="${p.sk}">${face(c)}<span class="bc-txt"><small>${esc(coachName(c))}'s pick for today</small><b>${esc(practice(p.sk).name)}</b><small>${esc(p.why)}</small></span>${NEXT}</button></div>`;
}

/* Practices tab: every practice, grouped by what it builds */
function practiceTile(sk) {
  const p = practice(sk), c = coachForSkill(sk);
  return `<button class="ptile${isOpen(sk) ? '' : ' soon'}" data-act="p-open" data-sk="${sk}">
      <span class="uicon">${ICONS[p.icon]}</span><b>${esc(p.name)}</b><span class="pt-sub">${esc(isOpen(sk) ? levelText(sk) : 'Coming soon')}</span>${c ? `<span class="pt-coach">${esc(coachName(c))}</span>` : ''}</button>`;
}
const practiceLibrary = () => `<section class="pad ptab">${PRACTICE_GROUPS.map(g => `<h2 class="pt-group">${esc(g.name)}</h2><div class="ptiles">${g.practices.map(practiceTile).join('')}</div>`).join('')}</section>`;

/* one practice: what it is for, the coach, the level, and its whole drill library */
const drillsOf = sk => DRILLS.filter(d => d.cat !== 'gameday' && d.goals.includes(sk) && filmed(d));
const dots = n => `<i class="ddots" role="img" aria-label="${DIFF_NAME[n]}">${[1, 2, 3, 4, 5].map(k => `<s class="${k <= n ? 'on' : ''}"></s>`).join('')}</i>`;
function drillRows() {
  const sk = curSk(), have = new Set(S.equip || []);
  const list = drillsOf(sk).filter(d => (!U.pcat || catName(d) === U.pcat) && (!U.pfit || d.equip.every(e => have.has(e))))
    .sort((a, b) => a.tags.difficulty - b.tags.difficulty);
  return `<p class="muted small" aria-live="polite">${list.length} drill${list.length === 1 ? '' : 's'}, easiest first</p>
    ${list.map(d => `<button class="bd-row" data-act="d-open" data-id="${esc(d.id)}"><span class="dicon">${drillArt(d.id)}</span><b>${esc(d.name)}</b>${dots(d.tags.difficulty)}</button>`).join('')
      || '<div class="empty">No drills match. Try another filter.</div>'}`;
}
function renderPractice() {
  const sk = curSk(), p = practice(sk), m = MX(), c = coachForSkill(sk), open = isOpen(sk), cats = [...new Set(drillsOf(sk).map(catName))];
  const more = DRILLS.some(d => d.goals.includes(sk) && !filmed(d));
  $('#app').innerHTML = bar(p.name) + `
    <section class="pad prpage">
      <div class="prhero"><span class="prart">${ICONS[p.icon]}</span><p>${esc(p.goal)}</p>
        ${open ? `<div class="exbtns"><button class="btn ink" data-act="t-start" data-sk="${sk}">Start workout</button>
          <button class="btn outline" data-act="measure" data-sk="${sk}">${ICONS.stopwatch}Measure</button></div>`
          : '<div class="minibanner"><b>Workouts coming soon</b><span>We are still filming the drills for this one.</span></div>'}</div>
      ${c ? coachRow(c) : ''}
    </section>
    ${open || testsOf(sk).length ? levelBar(sk) : ''}
    <section class="pad prpage">
      <div class="prfacts"><div><span>Each week</span><b>${esc(p.dose.perWeek)}</b></div><div><span>Test</span><b>${esc(m.entry ? m.measureTitle : m.kick)}</b></div></div>
      ${p.dose.notes ? `<p class="muted">${esc(p.dose.notes)}</p>` : ''}
      <h2>${open ? 'Drills' : 'Drills you can watch now'}</h2>
      ${more && open ? '<p class="muted">More drills are added as their coach videos are ready.</p>' : ''}
      <div class="pcats" role="group" aria-label="Filter drills">
        ${S.equip ? `<button class="chip" data-act="p-fit" aria-pressed="${!!U.pfit}">Fits my gear</button>` : ''}
        ${cats.map(k => `<button class="chip" data-act="p-cat" data-c="${esc(k)}" aria-pressed="${U.pcat === k}">${esc(k)}</button>`).join('')}</div>
      <div class="stack" id="p-list">${drillRows()}</div>
    </section>`;
}
/* one drill from the library: demo, steps, all three levels and the source */
const MATCH_TEXT = { same: 'Source', variation: 'Based on', book: 'From the book', supports: 'Supported by', own: 'Our own drill', none: 'Source still needed' };
function renderDrill() {
  const d = drillById(U.did); if (!d) { U.view = 'practice'; return render(); }
  const src = d.source, now = lvlOf(d.id), gear = EQUIPMENT.filter(e => d.equip.includes(e.id)).map(e => e.name);
  const label = MATCH_TEXT[src.match], title = ['own', 'none'].includes(src.match) ? '' : src.title;
  $('#app').innerHTML = bar(practice(curSk()).name, 'd-close') + `
    <section class="pad br-body">
      ${demoPanel(d)}
      ${coachChip(d)}
      <div class="br-title"><span class="br-kick">${esc(catName(d))}</span><h1>${esc(d.name)}</h1></div>
      ${drillTags(d)}
      <ol class="br-how">${d.how.map((h, k) => `<li><b>${k + 1}</b>${esc(h)}</li>`).join('')}</ol>
      <h2>Levels</h2>
      <div class="dlevels">${d.levels.map((L, k) => `<div class="${k + 1 === now ? 'on' : ''}"><b>${k + 1}</b><span>${esc(L.label)}<small>${setsLine(L)}, rest ${L.rest} s${k + 1 === now ? ' · You are here' : ''}</small></span></div>`).join('')}</div>
      <p class="muted">${gear.length ? `You need: ${esc(gear.join(', '))}.` : 'No equipment needed.'}</p>
      <p class="muted small">${label}${title ? `: ${src.url ? `<a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(title)}</a>` : esc(title)}` : ''}</p>
    </section>`;
}
function libraryAction(act, a) {
  if (act === 'p-open') { U.pcat = null; U.pfit = false; U.view = 'practice'; render(); scrollTo(0, 0); }
  else if (act === 'p-cat' || act === 'p-fit') {
    if (act === 'p-fit') U.pfit = !U.pfit; else U.pcat = U.pcat === a.dataset.c ? null : a.dataset.c;
    document.querySelectorAll('.pcats .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.act === 'p-fit' ? !!U.pfit : b.dataset.c === U.pcat));
    $('#p-list').innerHTML = drillRows();
  }
  else if (act === 'd-open') { U.py = scrollY; U.did = a.dataset.id; U.view = 'drill'; render(); scrollTo(0, 0); }
  else if (act === 'd-close') { U.did = null; U.view = 'practice'; render(); scrollTo(0, U.py || 0); }
}

const TABS = [['training', 'Today'], ['practices', 'Practices'], ['coaches', 'Coaches'], ['results', 'Results']];

function renderHome() {
  checkLevels();
  checkBadges();
  const tab = TABS.some(t => t[0] === U.tab) ? U.tab : 'training';
  /* a practice that is not open yet can't be today's; Results keeps it if it has measurements */
  const resultSks = READY.filter(sk => isOpen(sk) || testsOf(sk).length);
  if (!(tab === 'results' ? resultSks : openSks()).includes(curSk())) U.sk = null;
  const did = activeDays().has(todayKey()), m = MX();
  const header = tab === 'training'
    ? `<header class="top pad"><span class="brand"><span class="logo">${ICONS.bolt}</span>TrainApp</span>
      <button class="iconbtn round" data-act="settings" aria-label="Settings">${ICONS.gear}</button></header>`
    : `<header class="top pad"><h1 class="ptitle">${TABS.find(t => t[0] === tab)[1]}</h1>
      <button class="iconbtn round" data-act="settings" aria-label="Settings">${ICONS.gear}</button></header>`;
  const sc = S.schedule, wk = sc?.days?.length ? weekDoneCount() : null;
  const subline = wk != null ? `${Math.min(wk, sc.days.length)} of ${sc.days.length} workouts this week` : did ? 'Nice work today. Keep it rolling.' : 'Ready to train?';
  const dashes = wk != null ? `<div class="wdash" aria-hidden="true">${sc.days.map((_, i) => `<i class="${i < wk ? 'on' : ''}"></i>`).join('')}</div>` : '';
  const cur = curSk();
  const training = `
    <section class="welcome pad">
      <div><h1>Hey, ${esc(S.name)}</h1><p class="sub">${subline}</p></div>${dashes}
    </section>
    <div class="pad">${streakChips()}</div>
    ${headPickRow()}
    ${practiceSwitch()}
    ${levelBar(cur)}
    ${skillCard(cur)}
    ${gameDayRow()}
    <section class="section pad stack">${weekStrip()}</section>`;
  const ts = testsOf();
  const results = `
    <div class="pad"><div class="skilltabs" role="tablist">${resultSks.map(sk => `<button role="tab" data-act="r-sk" data-sk="${sk}" aria-selected="${sk === curSk()}">${esc(practice(sk).tab)}</button>`).join('')}</div></div>
    <section class="pad"><div class="rcard">${resultsCard()}</div></section>
    ${ts.length ? `<section class="section pad"><h2>All measurements</h2>${history()}</section>` : ''}
    ${benchSection()}
    ${badgesSection()}`;
  $('#app').innerHTML = `${header}${tab === 'training' ? training : tab === 'practices' ? practiceLibrary() : tab === 'coaches' ? staffSection() : results}
    <p class="foot pad">Saved on this phone only.</p>
    <nav class="tabbar" aria-label="Main">
      ${TABS.map(([id, name]) => `<button data-act="tab" data-tab="${id}" aria-current="${tab === id ? 'page' : 'false'}">${ICONS[id === 'results' ? 'trophy' : id]}<span>${name}</span></button>`).join('')}
    </nav>`;
  drawChart();
  /* keep the chosen practice in view in the sideways-scrolling rows */
  document.querySelectorAll('.skilltabs, .pswitch').forEach(row => {
    const at = row.querySelector('[aria-selected=true], [aria-pressed=true]');
    if (at) row.scrollLeft = at.offsetLeft - (row.clientWidth - at.offsetWidth) / 2;
  });
}

/* ---------- weekly schedule, re-test prompts, calendar reminders ---------- */
const RETEST_EVERY = 4;                          // prompt a burst re-test every 4 sessions
const WEEK = [1, 2, 3, 4, 5, 6, 0];              // Monday first
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_LETTER = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const SUGGEST = { 2: [2, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 4, 5] };
const fmtTime = t => { const [h, m] = t.split(':').map(Number); return new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };
const workoutDays = () => new Set(S.workouts.map(w => dayKey(new Date(w.at))));

function nextSession() {
  const sc = S.schedule; if (!sc?.days?.length) return null;
  const done = workoutDays(), d = new Date();
  for (let i = 0; i < 14; i++) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
    if (sc.days.includes(x.getDay()) && !(i === 0 && done.has(dayKey(x)))) return x;
  }
  return null;
}

function sessionsSinceTest(sk) {
  const ts = testsOf(sk); if (!ts.length) return null;
  const last = new Date(ts[ts.length - 1].at);
  return S.workouts.filter(w => (w.skill || 'first-step') === sk && new Date(w.at) > last).length;
}

function retestBanner(sk) {
  const n = sessionsSinceTest(sk), { what, retestDays } = MET[sk];
  if (n === null) return `<button class="minibanner" data-act="measure" data-sk="${sk}"><b>Get your baseline</b><span>Do the ${what} test before your first workout.</span></button>`;
  if (retestDays) {
    const ts = testsOf(sk), days = Math.floor((Date.now() - new Date(ts[ts.length - 1].at)) / DAY_MS);
    return days < retestDays ? '' : `<button class="minibanner" data-act="measure" data-sk="${sk}"><b>Re-test day</b><span>${Math.round(days / 7)} weeks since your last ${what} test.</span></button>`;
  }
  if (n >= RETEST_EVERY) return `<button class="minibanner" data-act="measure" data-sk="${sk}"><b>Re-test day</b><span>${n} sessions since your last ${what} test.</span></button>`;
  return '';
}

function weekDoneCount() {
  const now = new Date(), done = workoutDays();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  return WEEK.filter((_, i) => done.has(dayKey(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)))).length;
}

function weekStrip() {
  const sc = S.schedule;
  if (!sc?.days?.length) return `<button class="setsched" data-act="s-open"><b>Set your training days</b><span>Pick how many days a week and get reminders.</span></button>`;
  const now = new Date(), tk = todayKey(), done = workoutDays(), grace = streakInfo().grace;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const cells = WEEK.map((wd, i) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i), k = dayKey(d);
    const plan = sc.days.includes(wd), did = done.has(k), past = k < tk, rest = grace.has(k);
    const cls = ['wd', plan && 'plan', did && 'did', k === tk && 'today', past && plan && !did && !rest && 'miss', rest && 'grace'].filter(Boolean).join(' ');
    return `<div class="${cls}" aria-label="${DAY_SHORT[wd]}${plan ? ', training day' : ''}${did ? ', done' : ''}${rest ? ', rest token used' : ''}"><span>${DAY_LETTER[wd]}</span><i>${did ? ICONS.check : rest ? ICONS.shield : ''}</i></div>`;
  }).join('');
  const nx = nextSession(), todayPlan = sc.days.includes(now.getDay()), todayDone = done.has(tk);
  const line = todayDone ? 'Done for today. Nice work.'
    : todayPlan ? `Today is a training day · ${fmtTime(sc.time)}`
    : nx ? `Rest day. Next session ${DAY_SHORT[nx.getDay()]} ${fmtTime(sc.time)}` : '';
  const weekDone = WEEK.filter((wd, i) => { const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i); return done.has(dayKey(d)); }).length;
  return `<div class="week">
    <div class="week-head"><h3>This week</h3><span>${weekDone} of ${sc.days.length} done</span><button class="linkbtn" data-act="s-open">Edit</button></div>
    <div class="wds">${cells}</div>
    <p class="week-line">${line}</p>
  </div>`;
}

function renderSched() {
  const sc = U.sdraft || (S.schedule ? { ...S.schedule, days: [...S.schedule.days] } : { days: [...SUGGEST[3]], time: '16:00' });
  U.sdraft = sc;
  const n = sc.days.length;
  $('#app').innerHTML = bar('Training schedule') + `
    <section class="pad guide">
      <h2>How many days a week?</h2>
      <div class="chips">${[2, 3, 4, 5].map(k => `<button class="chip" data-act="s-count" data-n="${k}" aria-pressed="${n === k}">${k} days</button>`).join('')}</div>
      <h2>Which days?</h2>
      <div class="daypick">${WEEK.map(wd => `<button class="dp" data-act="s-day" data-d="${wd}" aria-pressed="${sc.days.includes(wd)}" aria-label="${DAY_SHORT[wd]}">${DAY_SHORT[wd]}</button>`).join('')}</div>
      <p class="muted small">Leave a rest day between sessions when you can. Your legs get faster while they recover.</p>
      <div class="field"><label for="s-time">What time?</label><input type="time" id="s-time" value="${esc(sc.time)}"></div>
      <p class="muted small">The app tells you when it is time to re-test, so your graph keeps growing.</p>
      <button class="btn" data-act="s-save" ${n ? '' : 'disabled'}>Save schedule</button>
      ${S.schedule ? '<button class="btn ghost" data-act="s-clear">Remove schedule</button>' : ''}
    </section>`;
  $('#s-time').addEventListener('input', e => { U.sdraft.time = e.target.value || '16:00'; });
}

function renderSchedDone() {
  const sc = S.schedule; if (!sc) { U.view = null; return render(); }
  const days = [...sc.days].sort((a, b) => WEEK.indexOf(a) - WEEK.indexOf(b)).map(d => DAY_SHORT[d]).join(', ');
  $('#app').innerHTML = bar('Reminders', 's-open') + `
    <section class="pad guide">
      <h2>You're set: ${days} at ${fmtTime(sc.time)}</h2>
      <p class="muted">Add your training days to your phone's calendar. You get an alert 15 minutes before and at the start of each session.</p>
      <a class="btn" id="ics" download="first-step-training.ics">Add reminders to my calendar</a>
      <p class="muted small">On iPhone, tap the button, then Add All. If you change your days later, delete the old events and add them again.</p>
      <button class="btn ghost" data-act="back">Done</button>
    </section>`;
  const url = URL.createObjectURL(new Blob([icsFor(sc)], { type: 'text/calendar' }));
  $('#ics').href = url;
}

function icsFor(sc) {
  const BY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  const [h, m] = sc.time.split(':').map(Number);
  const first = nextSession() || new Date();
  const start = new Date(first.getFullYear(), first.getMonth(), first.getDate(), h, m);
  const end = new Date(start.getTime() + 30 * 60000);
  const f = d => `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}T${pad2(d.getHours())}${pad2(d.getMinutes())}00`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const link = location.href.split('#')[0];
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TrainApp//Training//EN', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT', `UID:first-step-${Date.now()}@trainapp`, `DTSTAMP:${stamp}`,
    `DTSTART:${f(start)}`, `DTEND:${f(end)}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${sc.days.map(d => BY[d]).join(',')}`,
    'SUMMARY:TrainApp workout', `DESCRIPTION:Time to train. Open the app: ${link}`, `URL:${link}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:TrainApp workout in 15 minutes', 'TRIGGER:-PT15M', 'END:VALARM',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:TrainApp workout: time to train', 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}

function schedAction(act, a) {
  if (act === 's-open') { U.sdraft = null; U.view = 'sched'; render(); scrollTo(0, 0); }
  else if (act === 's-count') { U.sdraft.days = [...SUGGEST[+a.dataset.n]]; render(); }
  else if (act === 's-day') { const d = +a.dataset.d, ds = U.sdraft.days; U.sdraft.days = ds.includes(d) ? ds.filter(x => x !== d) : [...ds, d]; render(); }
  else if (act === 's-save') { const t = $('#s-time')?.value || U.sdraft.time || '16:00';
    S.schedule = { days: U.sdraft.days, time: t, since: new Date().toISOString() }; save(); U.sdraft = null; U.view = 'sdone'; render(); scrollTo(0, 0); }
  else if (act === 's-clear') { S.schedule = null; save(); U.sdraft = null; U.view = null; render(); }
}

/* ---------- motivation: badges, week streak, reveal and celebration ---------- */
const bestBefore = (n, sk = 'first-step') => n > 0 ? bestOf(testsOf(sk).slice(0, n).map(val), sk) : null;
const pbCount = (sk = 'first-step') => testsOf(sk).reduce((c, t, i) => c + (i > 0 && isBetter(val(t), bestBefore(i, sk), sk) ? 1 : 0), 0);
const bestTime = () => bestOf(testsOf('first-step').map(val), 'first-step');
const bestJump = () => bestOf(testsOf('vertical').map(val), 'vertical');
const jumpGain = () => testsOf('vertical').length > 1 ? bestJump() - val(testsOf('vertical')[0]) : 0;
const maxLevel = () => Math.max(1, ...Object.values(S.levels || {}).map(l => l.level || 1));

/* weeks in a row with at least the planned number of sessions (2 if no schedule) */
function weekStreak() {
  const need = S.schedule?.days?.length || 2, now = new Date();
  const monday = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return dayKey(x); };
  const perWeek = {};
  [...new Set(S.workouts.map(w => dayKey(new Date(w.at))))].forEach(k => { const [y, m, d] = k.split('-').map(Number); const wk = monday(new Date(y, m - 1, d)); perWeek[wk] = (perWeek[wk] || 0) + 1; });
  let n = 0; const w = new Date(now);
  if ((perWeek[monday(w)] || 0) < need) w.setDate(w.getDate() - 7); // this week still in progress
  while ((perWeek[monday(w)] || 0) >= need) { n++; w.setDate(w.getDate() - 7); }
  return n;
}
function perfectWeek() {
  const sc = S.schedule; if (!sc?.days?.length) return false;
  const done = new Set(S.workouts.map(w => dayKey(new Date(w.at)))), now = new Date();
  const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  return WEEK.every((wd, i) => !sc.days.includes(wd) || done.has(dayKey(new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i))));
}

/* best level in the practices rated on player levels (Rookie to NBA); strength, mobility and others have their own names */
const playerTier = () => Math.max(0, ...READY.filter(sk => !practice(sk).tiers).map(sk => S.skillLv?.[sk]?.tier || 0));

const BADGES = [
  { id: 'baseline', mark: '1st', name: 'Baseline set', hint: 'Do your first measurement', test: () => testsOf('first-step').length >= 1 },
  { id: 'pb1', mark: 'PB', name: 'New best', hint: 'Beat your best time', test: () => pbCount() >= 1 },
  { id: 'pb3', mark: 'PB×3', name: 'Hat trick', hint: 'Set 3 personal bests', test: () => pbCount() >= 3 },
  { id: 'tenth', mark: '−0.1', name: 'Tenth faster', hint: '0.10 s faster than your baseline', test: () => testsOf('first-step').length > 1 && val(testsOf('first-step')[0]) - bestTime() >= 0.1 },
  { id: 'quarter', mark: '−0.25', name: 'Quarter second', hint: '0.25 s faster than your baseline', test: () => testsOf('first-step').length > 1 && val(testsOf('first-step')[0]) - bestTime() >= 0.25 },
  ...[1.3, 1.2, 1.1, 1.0].map(t => ({ id: 'sub' + t, mark: '<' + t.toFixed(1), name: `Under ${t.toFixed(2)}`, hint: `Run 5 m under ${t.toFixed(2)} s`, test: () => bestTime() != null && bestTime() < t })),
  { id: 'jbase', mark: 'J1', name: 'Jump baseline', hint: 'Measure your first jump', test: () => testsOf('vertical').length >= 1 },
  { id: 'jpb', mark: 'JPB', name: 'Higher than ever', hint: 'Beat your best jump', test: () => pbCount('vertical') >= 1 },
  { id: 'j2', mark: '+2"', name: 'Two inches up', hint: 'Jump 2 in higher than your baseline', test: () => jumpGain() >= 2 * 2.54 },
  { id: 'j4', mark: '+4"', name: 'Four inches up', hint: 'Jump 4 in higher than your baseline', test: () => jumpGain() >= 4 * 2.54 },
  ...[20, 24, 28, 32].map(n => ({ id: 'j' + n, mark: n + '"', name: `${n} inch club`, hint: `Jump ${n} in or higher`, test: () => bestJump() != null && bestJump() >= n * 2.54 - 0.01 })),
  { id: 's1', mark: '1', name: 'First workout', hint: 'Finish a workout', test: () => S.workouts.length >= 1 },
  { id: 's10', mark: '10', name: '10 workouts', hint: 'Finish 10 workouts', test: () => S.workouts.length >= 10 },
  { id: 's25', mark: '25', name: '25 workouts', hint: 'Finish 25 workouts', test: () => S.workouts.length >= 25 },
  { id: 's50', mark: '50', name: '50 workouts', hint: 'Finish 50 workouts', test: () => S.workouts.length >= 50 },
  { id: 'perfect', mark: '7/7', name: 'Perfect week', hint: 'Train on every planned day of a week', test: perfectWeek },
  { id: 'd10', mark: '10D', name: 'Locked in', hint: '10 training days in a row', test: () => streakInfo().n >= 10 },
  { id: 'd30', mark: '30D', name: 'No days off', hint: '30 training days in a row', test: () => streakInfo().n >= 30 },
  { id: 'w3', mark: '3W', name: 'On a roll', hint: '3 weeks in a row on plan', test: () => weekStreak() >= 3 },
  { id: 'w8', mark: '8W', name: 'Unstoppable', hint: '8 weeks in a row on plan', test: () => weekStreak() >= 8 },
  { id: 'lv2', mark: 'L2', name: 'Level up', hint: 'Get any drill to level 2', test: () => maxLevel() >= 2 },
  { id: 'lv3', mark: 'L3', name: 'Maxed out', hint: 'Get any drill to level 3', test: () => maxLevel() >= 3 },
  { id: 'varsity', mark: 'VAR', name: 'Varsity', hint: 'Pass a Varsity bar', test: () => playerTier() >= 3 },
  { id: 'college', mark: 'D1', name: 'College ready', hint: 'Pass a College D1 bar', test: () => playerTier() >= 4 },
];

/* award new badges; returns the ones just earned */
function checkBadges() {
  S.badges = S.badges || {};
  const fresh = BADGES.filter(b => !S.badges[b.id] && b.test());
  fresh.forEach(b => { S.badges[b.id] = new Date().toISOString(); });
  if (fresh.length) save();
  return fresh;
}
const medal = (b, on = true) => `<div class="medal${on ? '' : ' off'}"><i>${b.mark}</i><b>${b.name}</b><span>${on ? fmtDate(S.badges[b.id]) : b.hint}</span></div>`;

function badgesSection() {
  S.badges = S.badges || {};
  const got = BADGES.filter(b => S.badges[b.id]).length, ds = streakInfo().n;
  return `<section class="section pad"><h2>Badges</h2>
    <div class="streaks"><button data-act="k-open"><b>${ds}</b>day streak · best ${streakInfo().best}</button><div><b>${S.workouts.length}</b>workouts</div><div><b>${got}/${BADGES.length}</b>badges</div></div>
    <div class="medals">${BADGES.map(b => medal(b, !!S.badges[b.id])).join('')}</div></section>`;
}

/* ---------- skill levels: pass a bar test to move up, a long break means a new bar test ---------- */
const BREAK_DAYS = 21;                           // days without training or testing a skill before a bar test is due
const DAY_MS = 864e5;
const tiers = (sk = curSk()) => practice(sk).tiers || SPORT().tiers;
const meets = (v, bar, sk) => !isBetter(bar, v, sk);           // v is at or past the bar
const tierFor = (v, sk) => { const b = MET[sk].bars; let t = 0; for (let i = 1; i < b.length; i++) if (meets(v, b[i], sk)) t = i; return t; };
function lastActive(sk) {
  const at = [...testsOf(sk).map(t => t.at), ...S.workouts.filter(w => (w.skill || 'first-step') === sk).map(w => w.at)];
  return at.length ? Math.max(...at.map(x => new Date(x).getTime())) : null;
}
/* give a level to skills tested before levels existed, and mark bar tests due after a long break */
function checkLevels() {
  S.skillLv = S.skillLv || {};
  let dirty = false;
  openSks().forEach(sk => {
    const ts = testsOf(sk), lv = S.skillLv[sk];
    if (!lv && ts.length) { S.skillLv[sk] = { tier: tierFor(bestOf(ts.map(val), sk), sk), at: ts[ts.length - 1].at }; dirty = true; return; }
    const last = lastActive(sk);
    if (lv && !lv.due && last && Date.now() - last >= BREAK_DAYS * DAY_MS) { lv.due = new Date().toISOString(); lv.off = Math.floor((Date.now() - last) / DAY_MS); dirty = true; }
  });
  if (dirty) save();
}
/* apply a new test result to the skill level; returns what happened */
function levelAfterTest(sk, v) {
  const lv = S.skillLv[sk], passed = tierFor(v, sk), at = new Date().toISOString();
  if (!lv) { S.skillLv[sk] = { tier: passed, at }; return { kind: 'placed', tier: passed }; }
  const was = lv.tier, due = !!lv.due;
  delete lv.due; delete lv.off;
  if (passed > was) { lv.tier = passed; lv.at = at; return { kind: 'up', tier: passed, was }; }
  if (due && passed < was) { lv.tier = was - 1; lv.at = at; return { kind: 'down', tier: was - 1, was }; }
  return { kind: due ? 'kept' : 'same', tier: was };
}
const tierName = (t, sk) => tiers(sk)[t];
function levelBar(sk) {
  const m = MET[sk], lv = S.skillLv?.[sk], T = tiers(sk), top = T.length - 1;
  if (!lv) return `<section class="pad"><div class="lvcard">
      <div class="lvhead"><span class="lvk">${m.kick} level</span></div>
      <div class="lvname">Not rated yet</div>
      <div class="lvbar" aria-hidden="true">${T.slice(1).map(() => '<i></i>').join('')}</div>
      <div class="lvends"><span>${T[0]}</span><span>${T[top]}</span></div>
      <button class="lvcta" data-act="measure" data-sk="${sk}">Take your bar test to get your level</button></div></section>`;
  const ts = testsOf(sk), recent = ts.length ? val(ts[ts.length - 1]) : null, b = m.bars, t = lv.tier;
  const frac = t >= top || recent == null ? 0 : Math.max(0, Math.min(1, (gain(b[t], recent, sk)) / gain(b[t], b[t + 1], sk)));
  const segs = T.slice(1).map((_, i) => i + 1 <= t ? '<i class="on"></i>' : i + 1 === t + 1 ? `<i><s style="width:${Math.round(frac * 100)}%"></s></i>` : '<i></i>').join('');
  const foot = lv.due
    ? `<button class="lvcta due" data-act="measure" data-sk="${sk}"><b>Bar test due</b><span>${lv.off || BREAK_DAYS}+ days off. Pass the ${T[t]} bar (${m.fmt(b[t])}${m.u}) to keep your level.</span></button>`
    : t >= top ? `<p class="lvnext">Top level. Keep it there.</p>`
    : `<p class="lvnext">Next bar: <b>${T[t + 1]}</b> at ${m.fmt(b[t + 1])}${m.u}${recent != null ? ` · ${m.diff(Math.abs(gain(recent, b[t + 1], sk)))} to go` : ''}</p>`;
  return `<section class="pad"><div class="lvcard${lv.due ? ' isdue' : ''}">
      <div class="lvhead"><span class="lvk">${m.kick} level</span><span class="lvn">Level ${t + 1} of ${T.length}</span></div>
      <div class="lvname">${T[t]}</div>
      <div class="lvbar" role="img" aria-label="Level ${t + 1} of ${T.length}">${segs}</div>
      <div class="lvends"><span>${T[0]}</span><span>${T[top]}</span></div>
      ${foot}</div></section>`;
}
/* result screen line about the level */
function levelLine(r, sk) {
  if (!r) return '';
  const m = MET[sk], T = tiers(sk), b = m.bars, nx = r.tier < T.length - 1 ? `Next bar: <b>${T[r.tier + 1]}</b> at ${m.fmt(b[r.tier + 1])}${m.u}` : 'You are at the top level.';
  if (r.kind === 'placed') return `<p class="nextlv">Your level: <b>${T[r.tier]}</b>. ${nx}</p>`;
  if (r.kind === 'up') return `<p class="lvup">${ICONS.up}Level up: ${T[r.tier]}</p><p class="nextlv">${nx}</p>`;
  if (r.kind === 'down') return `<p class="nextlv">Back to <b>${T[r.tier]}</b> after your break. Pass the ${T[r.was]} bar (${m.fmt(b[r.was])}${m.u}) to win it back.</p>`;
  if (r.kind === 'kept') return `<p class="nextlv">Bar passed. You keep <b>${T[r.tier]}</b>. ${nx}</p>`;
  return `<p class="nextlv">${nx}</p>`;
}

/* ---------- streak with grace days: one rest token a week covers a missed day ---------- */
const GRACE_PER_WEEK = 1;
const REST_GAP = 2;                              // with no schedule, a 3rd rest day in a row counts as a missed day
const mondayKey = d => dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)));
/* n = training days in the current streak, best = longest streak ever, grace = days a token covered,
   tokenLeft = this week's token unused, risk = what skipping today does to a live streak: null, 'token' or 'reset' */
function streakInfo() {
  const days = workoutDays(), tk = todayKey(), used = {}, grace = new Set();
  if (!days.size) return { n: 0, best: 0, grace, tokenLeft: true, risk: null };
  const sc = S.schedule, since = sc?.since ? dayKey(new Date(sc.since)) : '';
  const isMiss = (d, k, gap) => sc?.days?.length && k >= since ? sc.days.includes(d.getDay()) : gap > REST_GAP;
  const [y, mo, da] = [...days].sort()[0].split('-').map(Number);
  let n = 0, best = 0, gap = 0;
  for (const d = new Date(y, mo - 1, da); dayKey(d) <= tk; d.setDate(d.getDate() + 1)) {
    const k = dayKey(d);
    if (days.has(k)) { n++; gap = 0; best = Math.max(best, n); continue; }
    if (k === tk) break;                         // today isn't over yet
    gap++;
    if (!isMiss(d, k, gap)) continue;
    const wk = mondayKey(d);
    if ((used[wk] || 0) < GRACE_PER_WEEK) { used[wk] = (used[wk] || 0) + 1; grace.add(k); }
    else n = 0;
  }
  const now = new Date(), tokenLeft = (used[mondayKey(now)] || 0) < GRACE_PER_WEEK;
  const risk = n && !days.has(tk) && isMiss(now, tk, gap + 1) ? (tokenLeft ? 'token' : 'reset') : null;
  return { n, best, grace, tokenLeft, risk };
}
/* the flame grows at 3, 7 and 14 days */
const FLAME_AT = [3, 7, 14];
const flameLv = n => FLAME_AT.filter(x => n >= x).length;
const flame = n => `<span class="flame f${flameLv(n)}" aria-hidden="true">${ICONS.flame}</span>`;
function streakChips() {
  const st = streakInfo();
  return `<div class="streakrow">
    <button class="schip${st.n ? ' hot' : ''}" data-act="k-open" aria-label="${st.n} day streak, best ${st.best}. Open streak calendar">${flame(st.n)}<b>${st.n}</b> day streak</button>
    <span class="schip${st.tokenLeft ? '' : ' used'}">${ICONS.shield}${st.tokenLeft ? 'Rest token ready' : 'Rest token used'}</span>
  </div>${streakNudge(st)}`;
}
/* a gentle reminder, only on a day when skipping would cost something */
function streakNudge(st) {
  if (!st.risk) return '';
  const msg = st.risk === 'reset'
    ? `Your rest token is used this week, so skipping today resets it.`
    : `Skipping today uses your rest token for the week.`;
  return `<button class="knudge" data-act="k-open">${flame(st.n)}<span><b>Keep your ${st.n}-day streak</b><span>${msg}</span></span></button>`;
}

/* monthly streak calendar: trained days filled, rest-token days marked, game days with a ball */
function renderStreak() {
  const st = streakInfo(), done = workoutDays(), tk = todayKey(), sc = S.schedule;
  const gd = new Set(S.workouts.filter(w => w.skill === 'gameday').map(w => dayKey(new Date(w.at))));
  const now = new Date(), first = done.size ? [...done].sort()[0] : tk;
  const minOff = (Number(first.slice(0, 4)) - now.getFullYear()) * 12 + Number(first.slice(5, 7)) - 1 - now.getMonth();
  U.cm = Math.max(minOff, Math.min(0, U.cm || 0));
  const m0 = new Date(now.getFullYear(), now.getMonth() + U.cm, 1), dim = new Date(m0.getFullYear(), m0.getMonth() + 1, 0).getDate();
  const since = sc?.since ? dayKey(new Date(sc.since)) : '';
  const lead = (m0.getDay() + 6) % 7;
  let trained = 0;
  const cells = Array.from({ length: lead }, () => '<i class="kc pad0"></i>').concat(Array.from({ length: dim }, (_, i) => {
    const d = new Date(m0.getFullYear(), m0.getMonth(), i + 1), k = dayKey(d);
    const did = done.has(k), isGd = gd.has(k), rest = st.grace.has(k), past = k < tk;
    const plan = sc?.days?.length && sc.days.includes(d.getDay()) && k >= since;
    if (did) trained++;
    const cls = ['kc', did && 'did', isGd && 'gd', rest && 'grace', past && plan && !did && !rest && 'miss', !past && k !== tk && plan && 'plan', k === tk && 'today', k > tk && 'fut'].filter(Boolean).join(' ');
    const lbl = `${d.toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}${isGd ? ', game day' : did ? ', trained' : ''}${rest ? ', rest token used' : ''}`;
    return `<i class="${cls}" aria-label="${lbl}"><span>${i + 1}</span>${isGd ? ICONS.ball : rest ? ICONS.shield : ''}</i>`;
  })).join('');
  const title = m0.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const lv = flameLv(st.n), nextAt = FLAME_AT[lv];
  $('#app').innerHTML = bar('Streak', 'k-back') + `
    <section class="pad kpage">
      <div class="kstats">
        <div class="kcur${st.n ? ' hot' : ''}">${flame(st.n)}<b>${st.n}</b><span>Current streak</span></div>
        <div><b>${st.best}</b><span>Best streak</span></div>
      </div>
      <p class="kline">${nextAt ? `${nextAt - st.n} more day${nextAt - st.n === 1 ? '' : 's'} and your flame grows.` : 'Your flame is at full size. Keep it burning.'}
        ${st.tokenLeft ? 'Rest token ready this week.' : 'Rest token used this week.'}</p>
      <div class="kcal">
        <div class="khead"><button class="iconbtn" data-act="k-prev" aria-label="Previous month" ${U.cm <= minOff ? 'disabled' : ''}>${PREV}</button>
          <h3>${title}</h3><button class="iconbtn" data-act="k-next" aria-label="Next month" ${U.cm >= 0 ? 'disabled' : ''}>${NEXT}</button></div>
        <div class="kgrid kdow" aria-hidden="true">${WEEK.map(wd => `<span>${DAY_LETTER[wd]}</span>`).join('')}</div>
        <div class="kgrid" role="group" aria-label="${title}">${cells}</div>
        <p class="kmonth">${trained} training day${trained === 1 ? '' : 's'} this month</p>
      </div>
      <div class="klegend">
        <span><i class="kc did"></i>Trained</span>
        <span><i class="kc did gd">${ICONS.ball}</i>Game day</span>
        <span><i class="kc grace">${ICONS.shield}</i>Rest token</span>
        ${sc?.days?.length ? '<span><i class="kc plan"></i>Training day</span>' : ''}
      </div>
      <p class="muted small">One rest token a week covers a missed day, so one skip doesn't wipe out your streak. A second miss in the same week starts it over.</p>
    </section>`;
}
function streakAction(act) {
  if (act === 'k-open') { U.cm = 0; U.kback = U.view; U.view = 'streak'; render(); scrollTo(0, 0); }
  else if (act === 'k-back') { U.view = U.kback || null; U.kback = null; render(); scrollTo(0, 0); }
  else if (act === 'k-prev') { U.cm = (U.cm || 0) - 1; render(); }
  else if (act === 'k-next') { U.cm = (U.cm || 0) + 1; render(); }
}

/* ---------- game day: a short warm-up that touches every part of the game ---------- */
function gdPlan() {
  const pick = S.gameDay || {};
  return SPORT().gameDay.aspects.map(a => ({ id: a.drills.includes(pick[a.id]) ? pick[a.id] : a.drills[0], level: 1, aspect: a.id }));
}
const aspectOf = id => SPORT().gameDay.aspects.find(a => a.id === id);
function gameDayRow() {
  return `<section class="section pad"><div class="shead"><h3>Game day</h3></div>
    <button class="upnext" data-act="g-open"><span class="uicon">${ICONS.ball}</span>
      <span class="utxt"><b>Game day warm-up</b><span>${fmtMin(planSec(gdPlan()))} · every part of your game</span></span>${ICONS.chev}</button></section>`;
}
function renderGameDay() {
  const plan = gdPlan(), need = new Set(plan.flatMap(p => drillById(p.id).equip));
  $('#app').innerHTML = bar('Game day warm-up') + `
    <section class="pad guide">
      <div class="planhead"><div><b>${fmtMin(planSec(plan))}</b><span>${plan.length} drills</span></div>
        <p class="muted small">${need.size ? 'With: ' + [...need].map(id => EQUIPMENT.find(e => e.id === id)?.short).join(', ') : 'No equipment'}</p></div>
      <p class="muted">One drill for each part of your game, done right before you play. Tap Swap to change a drill. Your picks are saved.</p>
      <ol class="plan gd">${plan.map((p, i) => { const d = drillById(p.id), L = d.levels[0], a = aspectOf(p.aspect);
        return `<li><span class="pnum">${i + 1}</span><span class="dicon">${drillArt(d.id)}</span><div><span class="lv">${a.name}</span><b>${d.name}</b>
          <span class="muted small">${L.sets} × ${L.work}s, rest ${L.rest}s</span></div>
          ${a.drills.length > 1 ? `<button class="swap" data-act="g-swap" data-a="${a.id}" aria-label="Swap ${a.name} drill">Swap</button>` : ''}</li>`; }).join('')}</ol>
      <button class="btn" data-act="g-play">Start warm-up</button>
    </section>`;
}
function gameAction(act, a) {
  if (act === 'g-open') { U.view = 'gameday'; render(); scrollTo(0, 0); }
  else if (act === 'g-swap') {
    const asp = aspectOf(a.dataset.a), cur = gdPlan().find(p => p.aspect === asp.id).id;
    S.gameDay = { ...(S.gameDay || {}), [asp.id]: asp.drills[(asp.drills.indexOf(cur) + 1) % asp.drills.length] };
    save(); render();
  }
  else if (act === 'g-play') { U.mode = 'gameday'; U.plan = gdPlan(); U.bi = 0; U.view = 'brief'; render(); scrollTo(0, 0); }
}

/* sounds */
function fanfare() { [[523, 0], [659, 140], [784, 280], [1047, 440]].forEach(([f, t]) => setTimeout(() => beep(f, t === 440 ? 700 : 160), t)); }

/* confetti on a canvas over the screen */
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c);
  const ctx = c.getContext('2d'), dpr = devicePixelRatio || 1;
  c.width = innerWidth * dpr; c.height = innerHeight * dpr; ctx.scale(dpr, dpr);
  const cols = ['#c6f432', '#ffffff', '#f4f4f1', '#8fb81f', '#23262b'];
  const ps = Array.from({ length: 140 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 80, y: innerHeight * .35, vx: (Math.random() - .5) * 12, vy: -Math.random() * 12 - 4,
    s: 6 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now();
  const step = now => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ps.forEach(p => { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
    if (now - t0 < 3500) requestAnimationFrame(step); else c.remove();
  };
  requestAnimationFrame(step);
}

/* drumroll reveal of a time, then onDone() */
function revealTime(el, v, fmt, onDone) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = fmt(v); return onDone(); }
  const t0 = performance.now(), dur = 1800; let lastTick = 0;
  const step = now => {
    const k = (now - t0) / dur;
    if (k >= 1) { el.textContent = fmt(v); el.classList.add('pop'); beep(1200, 160); return onDone(); }
    const gap = 40 + 220 * k * k;                     // ticks slow down like a drumroll ending
    if (now - lastTick > gap) { lastTick = now; el.textContent = fmt(v * (1 + (Math.random() - .5) * 0.6 * (1 - k))); beep(300 + 500 * k, 30); }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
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

/* ---------- measurement flow ---------- */
/* M holds the video being marked; it is not saved (a reload sends you back to pick the video) */
const M = { url: null, start: null, finish: null, factor: 1, result: null, live: false };
const resetM = () => { if (M.url) URL.revokeObjectURL(M.url); Object.assign(M, { url: null, start: null, finish: null, factor: 1, result: null, live: false }); };

function go(view) {
  if (view === 'measure' || view === null) resetM();
  U.view = view; render(); scrollTo(0, 0);
}

const bar = (title, back = 'back') => `<header class="mbar pad">
  <button class="iconbtn" data-act="${back}" aria-label="Back">${ICONS.back}</button><h3>${title}</h3><span style="width:44px"></span></header>`;

/* top-down picture of the setup: two marks 5 m apart, phone 4–5 m off the middle, field of view covering both */
const SETUP = `<svg class="setup" viewBox="0 0 340 250" role="img" aria-label="Setup from above: start and finish marks 5 metres apart, phone propped 4 to 5 metres from the middle, filming from the side">
  <rect width="340" height="250" fill="var(--wood)"/>
  <g stroke="var(--wood2)" stroke-width="2">${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${i * 22 + 6}h340"/>`).join('')}</g>
  <path d="M170 206L32 66H308Z" fill="#fff" fill-opacity=".38"/>
  <path d="M40 62h260" stroke="#1a0d04" stroke-width="3" stroke-dasharray="8 7" opacity=".55"/>
  <g fill="#fff" stroke="#1a0d04" stroke-width="3" stroke-linejoin="round"><path d="M60 46l12 26H48z"/><path d="M280 46l12 26h-24z"/></g>
  <circle cx="60" cy="40" r="11" fill="#1a0d04"/><path d="M71 40h28M84 31l12 9-12 9" stroke="#1a0d04" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <g font-family="Inter, system-ui, sans-serif" font-weight="700" font-size="15" fill="#1a0d04">
    <text x="60" y="94" text-anchor="middle">Start</text><text x="280" y="94" text-anchor="middle">Finish</text>
  </g>
  <g stroke="#1a0d04" stroke-width="2.5" fill="none" stroke-linecap="round">
    <path d="M60 22h220M60 16v12M280 16v12"/>
    <path d="M196 76v118M190 76h12M190 194h12"/>
  </g>
  <g font-family="Space Grotesk, system-ui, sans-serif" font-weight="700" fill="#1a0d04">
    <rect x="150" y="10" width="40" height="22" rx="6" fill="var(--wood)"/><text x="170" y="27" text-anchor="middle" font-size="18">5 m</text>
    <text x="204" y="140" font-size="18">4–5 m</text>
  </g>
  <rect x="146" y="200" width="48" height="26" rx="6" fill="#1a0d04"/><circle cx="170" cy="203" r="4" fill="#fff"/>
  <text x="170" y="244" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-weight="700" font-size="14" fill="#1a0d04">Phone on its side</text>
</svg>`;

/* side view: phone low on the floor 2–3 m away, filming the feet */
const SETUP_J = `<svg class="setup" viewBox="0 0 340 250" role="img" aria-label="Side view: phone propped low on the floor 2 to 3 metres away, filming the jumper's feet">
  <rect width="340" height="250" fill="var(--wood)"/>
  <rect y="196" width="340" height="54" fill="var(--wood2)"/>
  <path d="M74 186L250 120V230Z" fill="#fff" fill-opacity=".35"/>
  <g fill="none" stroke="#1a0d04" stroke-linecap="round" stroke-linejoin="round">
    <path d="M262 112l-2 44" stroke-width="20"/><path d="M260 154l-8 22 2 18M260 154l8 22 -2 18" stroke-width="13"/>
    <path d="M262 118l-14 18 4 16M262 118l14 18 -4 16" stroke-width="10"/>
  </g>
  <circle cx="263" cy="98" r="12" fill="#1a0d04"/>
  <path d="M232 70v-22M262 64v-22M292 70v-22" stroke="#1a0d04" stroke-width="4" stroke-linecap="round" opacity=".5"/>
  <rect x="56" y="176" width="34" height="20" rx="4" fill="#1a0d04"/><circle cx="86" cy="186" r="3.5" fill="#fff"/>
  <path d="M74 214h186M74 208v12M260 208v12" stroke="#1a0d04" stroke-width="2.5" fill="none"/>
  <rect x="140" y="203" width="56" height="22" rx="6" fill="var(--wood2)"/>
  <text x="168" y="220" text-anchor="middle" font-family="Space Grotesk, system-ui, sans-serif" font-weight="700" font-size="18" fill="#1a0d04">2–3 m</text>
  <text x="73" y="166" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-weight="700" font-size="14" fill="#1a0d04">Phone low</text>
</svg>`;
const GUIDE_J = [
  ['Hard, flat floor', 'Pick a spot with room above your head. No mats or grass.'],
  ['Phone low and sideways', 'Stand the phone on its side on the floor, 2–3 m away, so your feet are clearly in the frame.'],
  ['Same jump every time', 'Quick dip, swing your arms and jump straight up as high as you can. Land on the same spot, legs straight at touch-down.'],
  ['Jump on GO', 'Tap Start, get to your spot. After the 3-2-1 beeps, one max jump. Recording stops by itself.'],
];

const GUIDE_STEPS = [
  ['Mark 5 metres', 'Put a cone, shoe or tape at the start and another 5 m away at the finish.'],
  ['Prop up the phone', 'Stand it on its side (landscape), 4–5 m from the middle of the line, leaning on a bottle or bag. Check that both marks are in the frame.'],
  ['Start the countdown', 'Tap Start. You get 10 seconds to walk to the start mark and get in your stance. It beeps on 3, 2, 1.'],
  ['Explode on GO', 'Burst past the finish mark. Recording stops by itself a few seconds later.'],
];

function renderMeasurePage() {
  const m = MX(), ts = testsOf(), n = ts.length;
  const body = !n ? `
    <section class="mempty pad">
      <div class="mempty-art">${ICONS.stopwatch}</div>
      <h2>No measurements yet</h2>
      <p>Your first measurement is your baseline. Every one after it adds a point to your graph.</p>
      <button class="btn" data-act="m-start">Start to measure</button>
    </section>` : `
    <section class="mhead pad">
      <div><span>Latest</span><b>${m.fmt(val(ts[n - 1]))}<small>${m.u}</small></b></div>
      <div><span>Best</span><b>${m.fmt(bestOf(ts.map(val)))}<small>${m.u}</small></b></div>
      <div><span>Measurements</span><b>${n}</b></div>
    </section>
    <section class="pad">${chartBox()}</section>
    <section class="section pad"><button class="btn" data-act="m-start">New measurement</button></section>
    <section class="section pad"><h2>All measurements</h2>${history()}</section>`;
  $('#app').innerHTML = bar(m.measureTitle) + body + '<p class="foot pad">Saved on this phone only.</p>';
  drawChart();
}

function renderEntryGuide() {
  const p = practice(curSk()), m = p.measure;
  $('#app').innerHTML = bar('How to measure', 'm-home') + `
    <section class="pad guide">
      <div class="testhead"><span class="uicon">${ICONS[p.icon]}</span><div><h2>${esc(m.name)}</h2><span class="muted small">${m.attempts > 1 ? `Best of ${m.attempts} tries` : 'One good try'}</span></div></div>
      <ol class="steps">${m.steps.map(([h, t], i) => `<li><span class="stepn">${i + 1}</span><div><b>${esc(h)}</b><p>${esc(t)}</p></div></li>`).join('')}</ol>
      <button class="btn" data-act="m-enter">Enter my result</button>
    </section>`;
}
const YB_REACH = ['front', 'backout', 'backin'];
const FORMULA = { ybalance: v => YB_REACH.reduce((t, k) => t + v[k], 0) / (3 * v.leg) * 100 };
function entrySheet() {
  const m = practice(curSk()).measure, x = MX();
  const fields = m.fields || [['v', m.ask, m.placeholder]];
  sheet(`<h2>${esc(m.name)}</h2>
    <form id="f-entry" class="field" autocomplete="off">
      ${fields.map(([id, label, ph], i) => `<label for="en-${id}">${esc(label)}</label><input id="en-${id}" data-k="${id}" inputmode="decimal" placeholder="${esc(ph)}" enterkeyhint="${i + 1 < fields.length ? 'next' : 'done'}">`).join('')}
      <button type="submit" hidden></button></form>
    <p class="muted small" id="en-msg" aria-live="polite"></p>
    <button class="btn" id="b-entry" disabled>Save result</button>
    <button class="btn ghost" data-close>Cancel</button>`, el => {
    const inputs = [...el.querySelectorAll('input[data-k]')], b = el.querySelector('#b-entry'), msg = el.querySelector('#en-msg');
    const read = () => {
      const raw = inputs.map(i => i.value.trim().replace(',', '.'));
      if (raw.some(t => t === '' || !/^\d+(\.\d+)?$/.test(t))) return null;
      const o = Object.fromEntries(inputs.map((i, k) => [i.dataset.k, +raw[k]]));
      if (m.formula && !(o.leg > 0)) return null;
      return m.formula ? FORMULA[m.formula](o) : o.v;
    };
    const ok = v => v != null && v >= m.min && v <= m.max && (m.unit !== 'reps' || Number.isInteger(v));
    const check = () => {
      const v = read(); b.disabled = !ok(v);
      msg.textContent = v == null ? '' : !ok(v) ? (m.unit === 'reps' && !Number.isInteger(v) ? 'Count whole reps only.' : `Check your numbers. A result is between ${m.min} and ${m.max}${x.u}.`) : m.formula ? `Your score: ${x.fmt(v)}${x.u}` : '';
    };
    inputs.forEach(i => i.addEventListener('input', check));
    const go = e => {
      e?.preventDefault(); const v = read();
      if (!ok(v)) { inputs.find(i => !i.value.trim())?.focus(); return; }
      beep(1, 1); closeSheet(); addAttempt(v, m.method);
    };
    el.querySelector('#f-entry').addEventListener('submit', go);
    b.addEventListener('click', go);
  });
}

function renderGuide() {
  if (MX().entry) return renderEntryGuide();
  const j = curSk() === 'vertical';
  $('#app').innerHTML = bar('How to measure', 'm-home') + `
    <section class="pad guide">
      ${j ? SETUP_J : SETUP}
      <ol class="steps">${(j ? GUIDE_J : GUIDE_STEPS).map(([h, p], i) => `<li><span class="stepn">${i + 1}</span><div><b>${h}</b><p>${p}</p></div></li>`).join('')}</ol>
      ${j ? '<p class="muted small">How it works: the app times how long you are in the air and turns that into height, the same flight-time method used in research-tested jump apps.</p>' : ''}
      <button class="btn" data-act="m-film">I'm set up</button>
    </section>`;
}

function renderFilm() {
  $('#app').innerHTML = bar(MX().filmTitle, att().list.length ? 'm-quit' : 'm-start') + attBar() + `
    <section class="pad guide">
      <h2>Ready to film?</h2>
      <p class="muted">The app opens the camera. Tap Start, put the phone down, and you get a 10-second countdown to get in position.</p>
      <button class="btn" data-act="m-rec">Open camera</button>
      <label class="btn ghost" for="vid-pick">Choose a Slo-Mo video instead</label>
      <input type="file" id="vid-pick" accept="video/*" hidden>
      <button class="linkbtn" data-act="m-stopwatch">${MX().manualBtn}</button>
    </section>`;
  $('#vid-pick').addEventListener('change', e => { const f = e.target.files?.[0]; if (!f) return; resetM(); M.url = URL.createObjectURL(f); U.view = 'mark'; render(); });
}

/* ---------- in-app recording with a 10-second countdown ---------- */
const COUNT = 10, PRE_ROLL = 2, AFTER_GO = 6; // start recording 2 s before GO, stop 6 s after
const R = { stream: null, rec: null, chunks: [], timers: [], audio: null, lock: null };
function stopCamera() {
  R.timers.forEach(clearTimeout); R.timers = [];
  if (R.rec && R.rec.state !== 'inactive') { R.rec.onstop = null; try { R.rec.stop(); } catch (e) {} }
  R.rec = null; R.chunks = [];
  R.stream?.getTracks().forEach(t => t.stop()); R.stream = null;
  R.lock?.release?.().catch(() => {}); R.lock = null;
}
function beep(freq, ms) {
  try {
    const ac = R.audio || (R.audio = new (window.AudioContext || window.webkitAudioContext)());
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = freq; o.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(0.4, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + ms / 1000);
    o.start(); o.stop(ac.currentTime + ms / 1000);
  } catch (e) {}
}
function pickMime() {
  const opts = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  return window.MediaRecorder && opts.find(m => MediaRecorder.isTypeSupported?.(m)) || '';
}

function renderRec() {
  $('#app').innerHTML = `<section class="rec">
    <video id="cam" playsinline muted autoplay></video>
    <div class="rec-top pad"><button class="iconbtn" data-act="m-film" aria-label="Back">${ICONS.back}</button><span id="rec-state">Camera</span><span style="width:44px"></span></div>
    <div class="rec-count" id="rec-count" aria-live="assertive"></div>
    <div class="rec-bottom pad">
      <p id="rec-msg">${MX().camMsg}</p>
      <button class="btn" id="b-rec" data-act="m-rec-go" disabled>Start 10-second countdown</button>
    </div>
  </section>`;
  stopCamera();
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return recFail('This browser can\'t record here.');
  navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 60 } }, audio: false })
    .then(st => {
      if (U.view !== 'rec') { st.getTracks().forEach(t => t.stop()); return; }
      R.stream = st; const v = $('#cam'); v.srcObject = st; v.play?.().catch(() => {});
      $('#b-rec').disabled = false;
    })
    .catch(() => recFail('The camera is blocked. Allow camera access for this site in Settings, or choose a video instead.'));
}
function recFail(msg) {
  const m = $('#rec-msg'); if (m) m.textContent = msg;
  const b = $('#b-rec'); if (b) { b.textContent = 'Choose a video instead'; b.disabled = false; b.dataset.act = 'm-film'; }
}

function recGo() {
  if (!R.stream) return;
  beep(1, 1); // unlock audio inside the tap
  navigator.wakeLock?.request?.('screen').then(l => { R.lock = l; }).catch(() => {});
  const b = $('#b-rec'); b.textContent = 'Cancel'; b.dataset.act = 'm-rec-cancel'; b.classList.add('ghost');
  $('#rec-msg').textContent = MX().readyMsg;
  const show = n => { const c = $('#rec-count'); if (c) { c.textContent = n; c.classList.toggle('go', n === 'GO'); } };
  for (let i = 0; i <= COUNT; i++) {
    R.timers.push(setTimeout(() => {
      const left = COUNT - i;
      if (left === 0) { show('GO'); beep(1320, 600); $('#rec-msg').textContent = MX().goMsg; }
      else { show(left); if (left <= 3) beep(880, 180); }
      if (left === PRE_ROLL) startRecording();
    }, i * 1000));
  }
  R.timers.push(setTimeout(() => { if (R.rec && R.rec.state !== 'inactive') R.rec.stop(); }, (COUNT + AFTER_GO) * 1000));
}
function startRecording() {
  const mime = pickMime();
  try { R.rec = new MediaRecorder(R.stream, mime ? { mimeType: mime } : undefined); } catch (e) { return recFail('Recording failed to start.'); }
  R.chunks = [];
  R.rec.ondataavailable = e => { if (e.data?.size) R.chunks.push(e.data); };
  R.rec.onstop = () => {
    const blob = new Blob(R.chunks, { type: R.rec?.mimeType || mime || 'video/webm' });
    stopCamera(); resetM();
    M.url = URL.createObjectURL(blob); M.factor = 1; M.live = true;
    U.view = 'mark'; render();
  };
  R.rec.start(250);
  const st = $('#rec-state'); if (st) { st.textContent = '● Recording'; st.classList.add('on'); }
}

const FACTORS = [[1, 'Normal speed'], [4, 'Slo-Mo 120'], [8, 'Slo-Mo 240']];
const FRAME = 1 / 30;

function renderMark() {
  if (!M.url) { U.view = 'film'; return render(); }
  const m = MX();
  $('#app').innerHTML = bar(m.markTitle, 'm-film') + attBar() + `
    <section class="pad mark">
      <div class="vwrap"><video id="vid" src="${M.url}" playsinline muted preload="auto"></video></div>
      <input type="range" id="scrub" min="0" max="1" step="0.001" value="0" aria-label="Video position">
      <div class="frames">
        <button class="btn ghost" data-act="m-step" data-d="-1" aria-label="Back one frame">− frame</button>
        <button class="btn ghost" data-act="m-play" id="b-play">Play</button>
        <button class="btn ghost" data-act="m-step" data-d="1" aria-label="Forward one frame">+ frame</button>
      </div>
      <div class="marks">
        <button class="markbtn" data-act="m-set" data-k="start"><span>${m.marks[0]}</span><b id="t-start">${m.setLbl[0]}</b></button>
        <button class="markbtn" data-act="m-set" data-k="finish"><span>${m.marks[1]}</span><b id="t-finish">${m.setLbl[1]}</b></button>
      </div>
      <fieldset class="seg" ${M.live ? 'hidden' : ''}><legend>What kind of video is it?</legend>
        ${FACTORS.map(([f, l]) => `<label><input type="radio" name="factor" value="${f}" ${M.factor === f ? 'checked' : ''}><span>${l}</span></label>`).join('')}
      </fieldset>
      <div class="result"><span>${m.result}</span><b id="t-result">--</b><p id="t-hint" class="muted small"></p></div>
      <button class="btn" id="b-save-m" data-act="m-save" disabled>Save attempt ${Math.min(att().list.length + 1, attempts())}</button>
    </section>`;
  const v = $('#vid'), sc = $('#scrub');
  v.addEventListener('loadedmetadata', () => { sc.max = v.duration || 1; });
  v.addEventListener('timeupdate', () => { sc.value = v.currentTime; });
  v.addEventListener('pause', () => { $('#b-play').textContent = 'Play'; });
  v.addEventListener('play', () => { $('#b-play').textContent = 'Pause'; });
  sc.addEventListener('input', () => { v.pause(); v.currentTime = +sc.value; });
  document.querySelectorAll('input[name=factor]').forEach(r => r.addEventListener('change', () => { M.factor = +r.value; updateMark(); }));
  updateMark();
}

function markTime() { return M.start != null && M.finish != null && M.finish > M.start ? (M.finish - M.start) / M.factor : null; }
/* the value to save: seconds for the burst, centimetres for the jump */
function markValue() {
  const t = markTime(); if (!t) return null;
  if (curSk() !== 'vertical') return t;
  return t >= 0.15 && t <= 1.2 ? flightToCm(t) : null;
}

function updateMark() {
  const m = MX(), f = x => x == null ? null : `${x.toFixed(2)}s in video`;
  $('#t-start').textContent = f(M.start) || m.setLbl[0];
  $('#t-finish').textContent = f(M.finish) || m.setLbl[1];
  const t = markTime(), v = markValue(), hint = $('#t-hint'), j = curSk() === 'vertical';
  $('#t-result').textContent = v ? `${m.fmt(v)}${m.u}` : '--';
  $('#b-save-m').disabled = !v;
  hint.textContent = M.start != null && M.finish != null && M.finish <= M.start ? `The ${j ? 'landing' : 'finish'} has to come after the ${j ? 'take-off' : 'start'}.`
    : j && t && !v ? (t < 0.15 ? 'That is too short for a jump. Check your two frames.' : 'That is too long for a jump. If the video plays in slow motion, pick the Slo-Mo option above.')
    : j && v && v > 110 && M.factor === 1 ? `${m.sub(v)}? That is very high. If the video plays in slow motion, pick the Slo-Mo option above.`
    : j && v ? `${m.sub(v)} · ${t.toFixed(3)} s in the air`
    : !j && t && t > 2.5 && M.factor === 1 ? 'That looks slow for 5 m. If the video plays in slow motion, pick the Slo-Mo option above.'
    : v ? '' : m.markTip;
}

function markAction(act, a) {
  const v = $('#vid'); if (!v) return;
  if (act === 'm-play') v.paused ? v.play().catch(() => {}) : v.pause();
  else if (act === 'm-step') { v.pause(); v.currentTime = Math.min(Math.max(0, v.currentTime + (M.live ? 1 / 60 : FRAME) * +a.dataset.d), v.duration || 0); }
  else if (act === 'm-set') { M[a.dataset.k] = v.currentTime; updateMark(); }
}

/* ---------- attempts per measurement (3 when filmed, set in playbook.json otherwise): the best one is saved ---------- */
const attempts = () => MX().attempts || 3;
const att = () => (U.att && U.att.sk === curSk()) ? U.att : (U.att = { sk: curSk(), list: [] });
function attBar() {
  const a = att(), of = attempts(), k = Math.min(a.list.length + 1, of);
  return `<div class="attbar pad"><span>Attempt ${k} of ${of}</span>
    <div class="adash" aria-hidden="true">${Array.from({ length: of }, (_, i) => `<i class="${i < a.list.length ? 'fin' : i === a.list.length ? 'on' : ''}"></i>`).join('')}</div></div>`;
}
function addAttempt(v, method) {
  const a = att(); a.list.push({ v: Math.round(v * 1000) / 1000, method });
  if (M.url) URL.revokeObjectURL(M.url);
  Object.assign(M, { url: null, start: null, finish: null, live: false });
  if (a.list.length >= attempts()) return finishAttempts();
  U.view = 'attempt'; render(); scrollTo(0, 0);
}
function finishAttempts() {
  const a = att(); if (!a.list.length) return go('measure');
  const vals = a.list.map(x => x.v), best = bestOf(vals), bi = vals.indexOf(best);
  saveTest(best, a.list[bi].method, vals);
  U.att = null; U.view = 'done'; render(); scrollTo(0, 0);
}
function renderAttempt() {
  const m = MX(), a = att(); if (!a.list.length) { U.view = m.entry ? 'guide' : 'film'; return render(); }
  const last = a.list[a.list.length - 1].v, best = bestOf(a.list.map(x => x.v));
  $('#app').innerHTML = bar(`Measure · ${m.kick}`, 'm-quit') + attBar() + `
    <section class="pad guide attempt">
      <span class="pill acc">${ICONS.check}Attempt ${a.list.length} saved</span>
      <div class="abig">${m.fmt(last)}<small>${m.unit === 'sec' ? 's' : m.unit}</small></div>
      <p class="muted">${a.list.length > 1 ? `Best so far: ${m.fmt(best)}${m.u}. ` : ''}Take a short rest, then go again. Your best attempt counts.</p>
      ${attList(a.list)}
      <button class="btn" data-act="m-next">Attempt ${a.list.length + 1} of ${attempts()}</button>
      <button class="btn ghost" data-act="m-finish">Finish with best of ${a.list.length}</button>
    </section>`;
}
function attList(vals) {
  const m = MX(), vs = vals.map(x => x.v ?? x), best = bestOf(vs);
  return `<div class="history">${vs.map((v, i) => `<div class="row arow${v === best && vs.length > 1 ? ' best' : ''}"><span class="utxt"><b>Attempt ${i + 1}</b></span>${v === best && vs.length > 1 ? '<span class="btag">Best</span>' : ''}<b class="rv">${m.fmt(v)}${m.u}</b></div>`).join('')}</div>`;
}

function saveTest(v, method, attempts) {
  checkLevels();
  const sk = curSk(), ts = testsOf(sk), prev = ts[ts.length - 1], prevBest = bestOf(ts.map(val), sk);
  v = Math.round(v * 1000) / 1000;
  const lv = levelAfterTest(sk, v);
  S.tests.push({ id: Date.now().toString(36), at: new Date().toISOString(), skill: sk, v, ...(sk === 'first-step' ? { seconds: v } : {}), method, ...(attempts?.length > 1 ? { att: attempts } : {}) });
  save();
  M.result = { sk, v, prev: prev ? val(prev) : null, prevBest, n: ts.length + 1, badges: checkBadges().map(b => b.id), att: attempts, lv };
  U.sel = ts.length;
}

function renderDone() {
  if (!M.result) { U.view = 'measure'; return render(); }
  const { sk, v, prev, prevBest, n, badges = [], att: tries, lv } = M.result, m = MET[sk];
  const d = prev == null ? null : gain(prev, v, sk), eps = m.lower ? 0.004 : 0.4;
  const pb = prevBest != null && isBetter(v, prevBest, sk) && Math.abs(v - prevBest) > eps / 8;
  const line = d == null ? 'This is your baseline. Beat it next time.'
    : pb ? `${m.diff(gain(prevBest, v, sk))} ${m.better} than your best.`
    : d > eps ? `${m.diff(d)} ${m.better} than last time.` : d < -eps ? `${m.diff(-d)} ${m.worse} than last time. Keep at it.` : 'Same as last time.';
  const earned = BADGES.filter(x => badges.includes(x.id));
  $('#app').innerHTML = `<section class="done pad" id="reveal">
      <span class="kick" id="rv-kick">Measurement #${n} · ${esc(m.result.toLowerCase())}…</span>
      <div class="big"><span id="rv">--</span><small>${m.unit === 'sec' ? 's' : m.unit}</small></div>
      <div class="after" id="rv-after" hidden>
        ${m.sub(v) ? `<p class="subval">${m.sub(v)}</p>` : ''}
        <p class="line">${tries?.length > 1 ? `Your best of ${tries.length} attempts. ` : ''}${line}</p>
        ${levelLine(lv, sk)}
        ${earned.length ? `<div class="newbadges"><span>Badge${earned.length > 1 ? 's' : ''} earned</span><div class="medals">${earned.map(x => medal(x)).join('')}</div></div>` : ''}
        ${tries?.length > 1 ? `<div class="atts"><h2>Attempts</h2>${attList(tries)}</div>` : ''}
        <p class="muted">Added to your graph.</p>
        ${n === 1 ? `<button class="btn" data-act="t-start" data-sk="${sk}">Start first workout</button>` : `<button class="btn" data-act="m-home">See my graph</button>`}
        <button class="btn ghost" data-act="measure" data-sk="${sk}">Measure again</button>
        ${n === 1 ? `<button class="linkbtn" data-act="m-home">See my graph</button>` : ''}
      </div>
    </section>`;
  revealTime($('#rv'), v, m.fmt, () => {
    const after = $('#rv-after'); if (!after) return;
    after.hidden = false;
    const k = $('#rv-kick'); k.classList.add('pill');
    k.innerHTML = pb ? `${ICONS.check}New personal best` : n === 1 ? `${ICONS.check}Baseline set` : `Measurement #${n}`;
    if (pb) { $('#reveal').classList.add('pb'); confetti(); fanfare(); }
    else if (earned.length || lv?.kind === 'up') { confetti(); fanfare(); }
  });
}

function stopwatchSheet() {
  const j = curSk() === 'vertical';
  sheet(j ? `<h2>Enter a measured height</h2>
    <p>For example from a wall test: mark your standing reach, jump and touch as high as you can, and measure the difference.</p>
    <form id="f-time" class="field" autocomplete="off">
      <label for="secs">Jump height in inches</label>
      <input id="secs" inputmode="decimal" placeholder="e.g. 21.5" enterkeyhint="done">
    </form>
    <button class="btn" id="b-save" disabled>Save jump</button>
    <button class="btn ghost" data-close>Cancel</button>` : `<h2>Enter a stopwatch time</h2>
    <p>Have someone time your 5 m burst, from your first movement to crossing the finish.</p>
    <form id="f-time" class="field" autocomplete="off">
      <label for="secs">Time in seconds</label>
      <input id="secs" inputmode="decimal" placeholder="e.g. 1.25" enterkeyhint="done">
    </form>
    <button class="btn" id="b-save" disabled>Save time</button>
    <button class="btn ghost" data-close>Cancel</button>`, el => {
    const inp = el.querySelector('#secs'), b = el.querySelector('#b-save');
    const read = () => { const n = parseFloat(inp.value.replace(',', '.')); return j ? (n >= 2 && n <= 60 ? n * 2.54 : null) : (n > 0 && n < 10 ? n : null); };
    inp.addEventListener('input', () => { b.disabled = !read(); });
    const ok = e => { e?.preventDefault(); const n = read(); if (!n) return; beep(1, 1); closeSheet(); addAttempt(n, j ? 'manual' : 'stopwatch'); };
    el.querySelector('#f-time').addEventListener('submit', ok);
    b.addEventListener('click', ok);
  });
}

const VIEWS = { practice: renderPractice, drill: renderDrill, gameday: renderGameDay, attempt: renderAttempt, measure: renderMeasurePage, guide: renderGuide, film: renderFilm, rec: renderRec, mark: renderMark, done: renderDone,
  equip: renderEquip, sched: renderSched, sdone: renderSchedDone, plan: renderPlan, coach: renderCoach, streak: renderStreak, brief: () => U.plan?.length ? renderBrief() : (U.view = 'plan', render()), play: () => P.results.length && U.plan ? renderPlay() : (U.view = 'plan', render()), wdone: renderWDone };

function quitAttempts() {
  const a = att(); if (!a.list.length) return go('measure');
  sheet(`<h2>Stop measuring?</h2><p>You have ${a.list.length} attempt${a.list.length > 1 ? 's' : ''}. Save your best one, or throw them away.</p>
    <button class="btn" id="b-keep">Save best attempt</button><button class="btn ghost" id="b-drop">Throw away</button><button class="btn ghost" data-close>Keep measuring</button>`, el => {
    el.querySelector('#b-keep').addEventListener('click', () => { closeSheet(); finishAttempts(); });
    el.querySelector('#b-drop').addEventListener('click', () => { closeSheet(); U.att = null; go('measure'); });
  });
}

function measureAction(act, a) {
  if (act === 'm-start') { U.att = null; U.view = 'guide'; render(); scrollTo(0, 0); }
  else if (act === 'm-home') go('measure');
  else if (act === 'm-film') { U.view = 'film'; render(); scrollTo(0, 0); }
  else if (act === 'm-stopwatch') stopwatchSheet();
  else if (act === 'm-rec') { U.view = 'rec'; render(); }
  else if (act === 'm-rec-go') recGo();
  else if (act === 'm-rec-cancel') { U.view = 'rec'; render(); }
  else if (act === 'm-save') { const t = markValue(); if (!t) return; beep(1, 1); addAttempt(t, 'video'); }
  else if (act === 'm-enter' || (act === 'm-next' && MX().entry)) entrySheet();
  else if (act === 'm-next') { U.view = 'film'; render(); scrollTo(0, 0); }
  else if (act === 'm-finish') finishAttempts();
  else if (act === 'm-quit') quitAttempts();
  else markAction(act, a);
}

/* ---------- training: equipment check, session builder, player ---------- */
const targetSec = () => (practice(curSk()).session?.minutes || 20) * 60;  // aim for about this long
const HARD_AFTER = 4;                 // sessions of a practice before its hardest landings and lifts appear
const LEVEL_UP_AFTER = 3;             // completions at a level before moving up
const catName = d => practice(curSk())?.cats[d.cat] || PRACTICES.find(p => p.cats[d.cat])?.cats[d.cat] || d.cat;

const drillById = id => DRILLS.find(d => d.id === id);
const lvlOf = id => Math.min(3, Math.max(1, S.levels?.[id]?.level || 1));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const drillSec = (d, level) => { const L = d.levels[level - 1]; return L.sets * (L.work + L.rest) - L.rest + 20; };
const planSec = plan => plan.reduce((t, p) => t + drillSec(drillById(p.id), p.level), 0);
const fmtMin = s => `${Math.max(1, Math.round(s / 60))} min`;

function buildSession(equip) {
  const have = new Set(equip), used = new Set(), plan = [];
  const ready = S.workouts.filter(w => (w.skill || 'first-step') === curSk()).length >= HARD_AFTER;
  const heavy = t => t && (t.supervise || t.difficulty === 5 || (t.difficulty === 4 && t.impact === 'high'));
  const fits = d => filmed(d) && d.goals.includes(curSk()) && d.equip.every(e => have.has(e)) && (ready || !heavy(d.tags));
  // when each drill was last done (session index); never done = -1. Picking the oldest keeps sessions different.
  const last = {};
  S.workouts.forEach((w, i) => (w.drills || []).forEach(x => { last[x.id] = i; }));
  const pick = cats => {
    const pool = DRILLS.filter(d => fits(d) && cats.includes(d.cat) && !used.has(d.id));
    if (!pool.length) return false;
    const oldest = Math.min(...pool.map(d => last[d.id] ?? -1));
    const d = shuffle(pool.filter(x => (last[x.id] ?? -1) === oldest))[0];
    used.add(d.id); plan.push({ id: d.id, level: lvlOf(d.id) }); return true;
  };
  pick(['warmup']); pick(['warmup']);
  // with few drills available (e.g. at home) use at most half of them, so the next session can be different
  const MAINS = [...new Set(DRILLS.filter(fits).map(d => d.cat))].filter(c => c !== 'warmup');
  const maxMain = Math.max(3, Math.floor(DRILLS.filter(d => fits(d) && MAINS.includes(d.cat)).length / 2));
  let mains = 0;
  const room = () => mains < maxMain && planSec(plan) < targetSec() - 180;
  for (const c of shuffle(MAINS)) if (room() && pick([c])) mains++;
  while (room() && pick(MAINS)) mains++;
  // while clips are few, a fuller session matters more than saving drills for next time
  while (planSec(plan) < targetSec() * 0.7 && pick(MAINS)) mains++;
  // some kinds of drill belong at the end, such as core work after the big lifts
  const finish = practice(curSk()).session?.finish || [], late = p => finish.includes(drillById(p.id).cat);
  return [...plan.filter(p => !late(p)), ...plan.filter(late)];
}

/* equipment question: suggested places, the athlete's own saved setups, and the equipment list */
const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const mySetups = () => S.setups || (S.setups = []);
const allBoxes = () => [...mySetups().map(x => ({ ...x, mine: true })), ...PLACES];
const boxById = id => allBoxes().find(b => b.id === id);
const eqShort = eq => eq.length ? EQUIPMENT.filter(e => eq.includes(e.id)).map(e => e.short).join(', ') : 'No equipment';
/* the box that matches what is ticked right now: the one picked if it still matches, else any exact match */
const pressedBox = () => { const b = boxById(U.place); return b && sameSet(b.equip, U.equip) ? b : allBoxes().find(x => sameSet(x.equip, U.equip)) || null; };

function renderEquip() {
  if (!U.equip) U.equip = [...(S.equip || PLACES[0].equip)];
  if (U.place === undefined || (U.place && !boxById(U.place))) U.place = boxById(S.place) ? S.place : null;
  const box = b => `<button class="place${b.mine ? ' mine' : ''}" data-act="t-place" data-id="${esc(b.id)}" aria-pressed="false"><b>${esc(b.name)}</b><span>${b.mine ? esc(eqShort(b.equip)) : b.desc}</span></button>`;
  const mine = mySetups();
  $('#app').innerHTML = bar('Before you start') + `
    <section class="pad guide">
      <h2>Where are you training today?</h2>
      ${mine.length ? `<h3 class="plabel">Your setups</h3><div class="places">${mine.map(x => box({ ...x, mine: true })).join('')}</div><h3 class="plabel">Suggested</h3>` : ''}
      <div class="places">${PLACES.map(box).join('')}</div>
      <h2 style="margin-top:8px">What do you have?</h2>
      <div class="equips">${EQUIPMENT.map(e => `<label class="equip"><input type="checkbox" id="eq-${e.id}" value="${e.id}" ${U.equip.includes(e.id) ? 'checked' : ''}><span>${e.name}</span></label>`).join('')}</div>
      <div id="savebar" aria-live="polite"></div>
      <button class="btn" data-act="t-build">Build my session</button>
    </section>`;
  document.querySelectorAll('.equip input').forEach(i => i.addEventListener('change', () => { U.equip = [...document.querySelectorAll('.equip input:checked')].map(x => x.value); refreshEquip(); }));
  refreshEquip();
}

/* keep the boxes and the save card in step with the ticked equipment, without redrawing the list */
function refreshEquip() {
  const on = pressedBox();
  document.querySelectorAll('.place').forEach(b => b.setAttribute('aria-pressed', !!on && b.dataset.id === on.id));
  const el = $('#savebar'); if (!el) return;
  const base = boxById(U.place);
  if (on && on.mine) el.innerHTML = `<div class="savebar saved"><span>${ICONS.check || ''}Saved setup</span><span class="sblinks"><button class="linkbtn" data-act="t-rename" data-id="${esc(on.id)}">Rename</button><button class="linkbtn" data-act="t-del" data-id="${esc(on.id)}">Delete</button></span></div>`;
  else if (on) el.innerHTML = '';
  else if (base && base.mine) el.innerHTML = `<div class="savebar">
      <div><b>You changed ${esc(base.name)}</b><span>Keep it for next time?</span></div>
      <div class="sbbtns"><button class="btn sm" data-act="t-update">Update setup</button><button class="btn sm ghost" data-act="t-save">Save as new</button></div></div>`;
  else el.innerHTML = `<div class="savebar">
      <div><b>Train here often?</b><span>Save this setup and next time it is one tap.</span></div>
      <div class="sbbtns"><button class="btn sm" data-act="t-save">Save this setup</button></div></div>`;
}

/* name sheet for saving a new setup or renaming one */
function setupNameSheet(title, value, okLabel, onOk, selfId) {
  sheet(`<h2>${title}</h2>
    <form id="f-setup" class="field" autocomplete="off"><label for="setup-name">Name</label>
      <input id="setup-name" maxlength="24" placeholder="e.g. School gym" value="${esc(value)}" enterkeyhint="done"></form>
    <p class="muted small" id="setup-err" hidden></p>
    <p class="muted small">${esc(eqShort(U.equip))}. Saved on this phone only.</p>
    <button class="btn" id="b-setup">${okLabel}</button><button class="btn ghost" data-close>Cancel</button>`, el => {
    const inp = el.querySelector('#setup-name'), err = el.querySelector('#setup-err');
    const go = e => {
      e?.preventDefault();
      const n = inp.value.trim();
      const clash = mySetups().find(x => x.id !== selfId && x.name.toLowerCase() === n.toLowerCase());
      if (!n || clash) { err.textContent = n ? `You already have a setup called ${clash.name}.` : 'Give it a name.'; err.hidden = false; inp.focus(); return; }
      onOk(n); save(); closeSheet(); render();
    };
    el.querySelector('#f-setup').addEventListener('submit', go);
    el.querySelector('#b-setup').addEventListener('click', go);
    inp.select();
  });
}

function setupAction(act, a) {
  if (act === 't-save') {
    const base = boxById(U.place);
    const guess = base && !base.mine ? `My ${base.name.toLowerCase()}` : '';
    setupNameSheet('Save this setup', guess, 'Save setup', n => {
      const id = 'my-' + Date.now().toString(36);
      mySetups().push({ id, name: n, equip: [...U.equip] }); U.place = id;
    });
  } else if (act === 't-update') {
    const x = mySetups().find(s => s.id === U.place); if (!x) return;
    x.equip = [...U.equip]; save(); render();
  } else if (act === 't-rename') {
    const x = mySetups().find(s => s.id === a.dataset.id); if (!x) return;
    setupNameSheet('Rename setup', x.name, 'Save name', n => { x.name = n; }, x.id);
  } else if (act === 't-del') {
    const x = mySetups().find(s => s.id === a.dataset.id); if (!x) return;
    sheet(`<h2>Delete ${esc(x.name)}?</h2><p>The equipment stays ticked for today.</p>
      <button class="btn" id="b-del">Delete setup</button><button class="btn ghost" data-close>Keep it</button>`, el => {
      el.querySelector('#b-del').addEventListener('click', () => {
        S.setups = mySetups().filter(s => s.id !== x.id); if (U.place === x.id) U.place = null;
        if (S.place === x.id) S.place = null; save(); closeSheet(); render();
      });
    });
  }
}

/* ---------- session flow: board → coach briefing → get ready / work / rest ---------- */
const SHUFFLE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>';
const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>';
const CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const PREV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>';
const NEXT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const REPLAY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4"/></svg>';
const BOLT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>';
const SOUND = on => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/>${on ? '<path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>' : '<path d="m16 9 6 6M22 9l-6 6"/>'}</svg>`;

const DIFF_NAME = ['', 'Beginner', 'Easy', 'Medium', 'Hard', 'Very hard'];  // tags.difficulty, 1 to 5
const WITH_NAME = { partner: 'Needs a partner' };
const PLACE_PILL = { home: 'At home', outside: 'Outside', court: 'At the court', gym: 'At the gym' };
const setSec = L => L.sets * L.work + (L.sets - 1) * L.rest;           // one drill, without the get-ready time
const setsLine = L => `${L.sets} × ${L.work} s`;
const fmtClock = s => `${Math.floor(s / 60)}:${pad2(Math.max(0, s % 60))}`;
const planDrill = p => { const d = drillById(p.id); return { p, d, L: d.levels[p.level - 1] }; };
/* the label above a drill: its game-day aspect, or its category and level */
const drillKick = (p, d) => p.aspect ? aspectOf(p.aspect).name : `${catName(d)} · Level ${p.level}`;

/* thin bar across the top: one segment per drill, the current one filled by `part` (0–1) */
function segBar(i, part, n = U.plan.length) {
  return `<div class="segs" role="img" aria-label="Drill ${i + 1} of ${n}" style="--n:${n}">${Array.from({ length: n }, (_, k) =>
    `<i style="--f:${k < i ? 1 : k === i ? part : 0}"></i>`).join('')}</div>`;
}
/* a countdown ring; the arc is kept in step by tick() */
const RING = { r: 128, w: 14, size: 280 };
function ring(cls, num, sub = '') {
  const { r, w, size } = cls === 'rest' ? { r: 120, w: 10, size: 260 } : RING, c = 2 * Math.PI * r;
  return `<div class="ring ${cls}" style="--sz:${size}px"><svg viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${w}" class="track"/>
    <circle id="p-arc" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${w}" class="arc" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${arcOff(c).toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>
    <div class="ring-num"><span id="p-time">${num}</span>${sub ? `<small>${sub}</small>` : ''}</div></div>`;
}
const arcOff = c => c * (1 - Math.max(0, Math.min(1, P.sec ? (P.end - Date.now()) / (P.sec * 1000) : 0)));

/* 1 · today's board */
function renderPlan() {
  if (!U.plan?.length) { U.view = 'equip'; return render(); }
  const rows = U.plan.map((p, i) => ({ ...planDrill(p), i }));
  const warm = rows.filter(r => r.d.cat === 'warmup'), main = rows.filter(r => r.d.cat !== 'warmup');
  const sk = practice(curSk());
  const box = boxById(U.place);
  const pill = box ? (box.mine ? box.name : PLACE_PILL[box.id] || box.name) : '';
  const avg = U.plan.reduce((t, p) => t + p.level, 0) / U.plan.length;
  const inten = avg < 1.67 ? 1 : avg < 2.34 ? 2 : 3;
  const gear = [...new Set(U.plan.flatMap(p => drillById(p.id).equip))];
  const cats = [...new Set(main.map(r => catName(r.d)))];
  const mins = list => fmtMin(list.reduce((t, r) => t + drillSec(r.d, r.p.level), 0)).toUpperCase();
  const row = r => `<button class="bd-row" data-act="t-brief" data-i="${r.i}"><span class="dicon">${drillArt(r.d.id)}</span><b>${esc(r.d.name)}</b><span>${setsLine(r.L)}</span></button>`;
  $('#app').innerHTML = `<section class="board">
    <header class="mbar pad"><button class="iconbtn" data-act="t-equip" aria-label="Back">${ICONS.back}</button><h3>Today's session</h3>
      <button class="iconbtn accent" data-act="t-shuffle" aria-label="Shuffle drills">${SHUFFLE}</button></header>
    <div class="pad bd-body">
      ${boardStreak()}
      <div class="bd-hero">
        <div class="bd-top"><div><span class="bd-kick">${esc(sk.name)}</span>
          <span class="bd-min">${Math.max(1, Math.round(planSec(U.plan) / 60))}<small> min</small></span></div>
          ${pill ? `<span class="bd-pill">${esc(pill)}</span>` : ''}</div>
        <div class="bd-stats">
          <div><span>Drills</span><b>${U.plan.length}</b></div>
          <div><span>Intensity</span><b class="inten"><span aria-hidden="true">${[1, 2, 3].map(k => `<i class="${k <= inten ? 'on' : ''}"></i>`).join('')}</span>${['Low', 'Medium', 'High'][inten - 1]}</b></div>
          <div><span>Gear</span><b>${esc(gear.length > 3 ? eqShort(gear.slice(0, 2)) + ' +' + (gear.length - 2) : eqShort(gear))}</b></div>
        </div>
        ${cats.length ? `<div class="bd-chips">${cats.map(c => `<span>${esc(c)}</span>`).join('')}</div>` : ''}
      </div>
      ${safetyNote(sk)}
      ${warm.length ? `<h4 class="bd-h">WARM-UP · ${mins(warm)}</h4>${warm.map(row).join('')}` : ''}
      ${main.length ? `<h4 class="bd-h">MAIN · ${mins(main)}</h4>${main.map(row).join('')}` : ''}
    </div>
    <div class="dock pad"><button class="btn" data-act="t-brief" data-i="0">${PLAY}Start session</button></div>
  </section>`;
}

/* one safety line per practice; it changes when yesterday was already hard on the legs */
const hardLegs = sk => /legs|whole body/.test(practice(sk)?.dose.hardOn || '');
function safetyNote(p) {
  const y = new Date(); y.setDate(y.getDate() - 1); const yk = dayKey(y);
  const twice = hardLegs(p.id) && S.workouts.some(w => dayKey(new Date(w.at)) === yk && hardLegs(w.skill || 'first-step'));
  return `<p class="bd-safe${twice ? ' warn' : ''}">${ICONS.shield}<span>${esc(twice ? 'You trained your legs yesterday. Mobility is a better pick for today, or keep this one easy.' : p.safety)}</span></p>`;
}

/* streak line at the top of the board: today's session adds a day */
function boardStreak() {
  const st = streakInfo(), today = workoutDays().has(todayKey()), next = today ? st.n : st.n + 1;
  const sub = today ? 'Today already counts.' : st.n ? `Finish this to make it ${next}.` : 'Finish this to start a streak.';
  return `<button class="bd-streak${st.n ? ' hot' : ''}" data-act="k-open">${flame(st.n)}<b>${st.n}</b><span>day streak</span><em>${sub}</em></button>`;
}

/* drill media: content/drills/<id>/drill.json, listed in content/drills/index.json */
const MEDIA = {};
const DRILL_DIR = 'content/drills/';
fetch(DRILL_DIR + 'index.json').then(r => r.ok ? r.json() : { drills: [] })
  .then(ix => Promise.all((ix.drills || []).map(id => fetch(`${DRILL_DIR}${id}/drill.json`).then(r => r.ok ? r.json() : null).then(m => {
    if (!m) return;
    const f = n => n ? `${DRILL_DIR}${id}/${n}` : null;
    MEDIA[id] = { video: m.status === 'ready' ? f(m.video) : null, poster: f(m.poster), title: m.title || '' };
  }).catch(() => {}))))
  .then(() => { if (U.view === 'brief' || U.view === 'drill') render(); }).catch(() => {});

/* the drill's coach clip: muted loop; if it can't load (offline), its poster stays */
function clipTag(d, id) {
  const m = MEDIA[d.id];
  return `<video id="${id}" src="${esc(m.video)}" poster="${esc(m.poster || '')}" autoplay muted loop playsinline preload="metadata" aria-label="Coach demo of ${esc(d.name)}"
    onerror="this.parentNode.classList.add('no-vid')"></video>`;
}
function demoPanel(d) {
  const m = MEDIA[d.id], replay = `<button class="br-replay" data-act="t-replay" aria-label="Replay demo">${REPLAY}</button>`;
  if (m?.video) return `<div class="br-demo has-media"><span class="br-tag">Coach demo</span>${clipTag(d, 'br-vid')}${replay}</div>`;
  if (m?.poster) return `<div class="br-demo has-media"><span class="br-tag">Coach demo · video coming</span>
    <img src="${esc(m.poster)}" alt="Coach showing ${esc(d.name)}"></div>`;
  return `<div class="br-demo"><span class="br-tag">Demo · coach video coming</span>
    <span class="br-art" id="br-art">${drillArt(d.id)}</span>${replay}</div>`;
}

/* coaches: content/coach/<id>/coach.json, listed in content/coach/index.json.
   A coach leads the drills whose goals overlap the coach's goals. The intro clip plays once its status is "ready".
   The head coach leads no drills: one is assigned to each athlete (S.headCoach) and leads the staff. */
const COACHES = [];
const COACH_DIR = 'content/coach/';
fetch(COACH_DIR + 'index.json').then(r => r.ok ? r.json() : { coaches: [] })
  .then(ix => Promise.all((ix.coaches || []).map(id => fetch(`${COACH_DIR}${id}/coach.json`).then(r => r.ok ? r.json() : null).then(c => {
    if (!c) return;
    const f = n => n ? `${COACH_DIR}${id}/${n}` : null, it = c.intro || {};
    return { ...c, id, avatar: f(c.avatar), image: f(c.image), video: it.status === 'ready' ? f(it.video) : null, poster: f(it.poster), secs: it.durationSeconds,
      talk: c.motivation?.status === 'ready' ? { video: f(c.motivation.video), poster: f(c.motivation.poster), secs: c.motivation.durationSeconds } : null };
  }).catch(() => null))))
  .then(list => { COACHES.push(...list.filter(Boolean)); if (!S.headCoach) { S.headCoach = COACHES.find(c => c.head)?.id || null; save(); }
    if (READY.length && S.name && S.skill && (!U.view || U.view === 'brief' || U.view === 'coach')) render(); }).catch(() => {});
const headCoach = () => COACHES.find(c => c.id === S.headCoach) || COACHES.find(c => c.head);
const initials = n => n.split(' ').map(w => w[0]).join('');
const face = c => c.avatar ? `<img src="${esc(c.avatar)}" alt="">` : `<span class="face" aria-hidden="true">${esc(initials(c.name))}</span>`;
const coachById = id => COACHES.find(c => c.id === id);
const coachForSkill = sk => COACHES.find(c => (c.goals || []).includes(sk));
/* in a skill session the coach of that skill; on game day the first coach whose goals the drill has */
const coachForDrill = d => U.mode === 'gameday' ? COACHES.find(c => (c.goals || []).some(g => d.goals.includes(g)))
  : (d.goals.includes(curSk()) ? coachForSkill(curSk()) : null);
const coachDrills = c => DRILLS.filter(d => d.cat !== 'gameday' && filmed(d) && d.goals.some(g => (c.goals || []).includes(g)));
const coachName = c => `Coach ${c.name}`;
function coachChip(d) {
  const c = coachForDrill(d); if (!c) return '';
  return `<button class="br-coach" data-act="c-open" data-id="${esc(c.id)}" aria-label="Meet ${esc(coachName(c))}">
    ${face(c)}<span class="bc-txt"><b>${esc(coachName(c))}</b><small>${esc(c.role || '')}</small></span>${NEXT}</button>`;
}
const coachRow = c => `<button class="br-coach" data-act="c-open" data-id="${esc(c.id)}">${face(c)}<span class="bc-txt"><b>${esc(coachName(c))}</b><small>${esc(c.role || '')}</small></span>${NEXT}</button>`;
/* Coaches tab: the head coach, then each coach with the practices they lead and the athlete's level in them */
function staffSection() {
  const h = headCoach();
  if (!COACHES.length) return '<div class="pad"><div class="empty">Your coaches could not be loaded. Check your connection.</div></div>';
  return `<section class="pad staffs">
    ${h ? `<button class="hcard" data-act="c-open" data-id="${esc(h.id)}">${face(h)}<span class="bc-txt"><small>Your head coach</small><b>${esc(coachName(h))}</b><em>“${esc(h.motto)}”</em></span>${NEXT}</button>` : ''}
    ${COACHES.filter(c => !c.head).map(c => `<div class="staff">${coachRow(c)}
      ${READY.filter(sk => c.goals.includes(sk)).map(sk => `<button class="staff-pr" data-act="p-open" data-sk="${sk}"><span>${esc(practice(sk).name)}</span><b>${esc(isOpen(sk) ? levelText(sk) : 'Coming soon')}</b></button>`).join('')}</div>`).join('')}</section>`;
}
function openCoach(id, then) { U.coach = id; U.coachThen = then; S.coachMet = { ...(S.coachMet || {}), [id]: new Date().toISOString() }; save(); U.view = 'coach'; render(); scrollTo(0, 0); }
/* first session of a practice: meet the coach before the briefing */
const coachToMeet = () => { if (U.mode === 'gameday') return null; const c = coachForSkill(curSk()); return c && !S.coachMet?.[c.id] ? c : null; };

function renderCoach() {
  const c = coachById(U.coach); if (!c) { U.view = U.coachThen || null; return render(); }
  const first = U.coachThen === 'brief' && !U.coachSeen, drills = coachDrills(c), all = U.coachAll || drills.length <= 6;
  const still = c.poster || c.image; /* intro-poster.jpg may not exist yet: the img falls back to still.jpg */
  const media = c.video
    ? `${c.image ? `<img src="${esc(c.image)}" alt="">` : ''}<video id="c-vid" src="${esc(c.video)}" poster="${esc(c.poster || c.image || '')}" autoplay muted playsinline preload="auto" aria-label="${esc(coachName(c))} intro"
        onerror="this.parentNode.classList.add('no-vid');this.remove()" onended="this.parentNode.classList.add('ended')"></video>
       <button class="cp-snd" data-act="c-snd" aria-pressed="false" aria-label="Turn on sound to hear ${esc(c.name)}">${SOUND(false)}<span>Tap for sound</span></button>
       <button class="br-replay cp-replay" data-act="c-replay" aria-label="Play intro again">${REPLAY}</button>`
    : still ? `<img src="${esc(still)}" alt="${esc(coachName(c))}"${c.poster && c.image ? ` onerror="this.onerror=null;this.src='${esc(c.image)}'"` : ''}>` : `<span class="cp-initials" aria-hidden="true">${esc(initials(c.name))}</span>`;
  const [they, , their] = c.pronouns || ['they', 'them', 'their'];
  $('#app').innerHTML = `<section class="coachp">
    <div class="cp-hero${c.video ? ' has-vid' : ''}">${media}
      <div class="cp-top pad"><button class="iconbtn round" data-act="c-close" aria-label="Close">${CLOSE}</button>
        <span class="cp-tag${c.video ? ' vid' : ''}">${c.video ? `Intro${c.secs ? ` · ${c.secs} s` : ''}` : 'Intro clip coming soon'}</span><span style="width:44px"></span></div>
      <div class="cp-name pad"><span class="kick">${c.head ? 'YOUR HEAD COACH' : first ? 'MEET YOUR COACH' : 'YOUR COACH'}</span><h1>${esc(coachName(c))}</h1><p>${esc(c.role || '')}</p></div>
    </div>
    <div class="pad cp-body">
      ${c.motto ? `<blockquote class="cp-motto">“${esc(c.motto.replace(/^"|"$/g, ''))}”</blockquote>` : ''}
      ${c.talk ? `<div class="cp-sec" id="c-talk"><h3>Before you train${c.talk.secs ? ` <small>${c.talk.secs} s</small>` : ''}</h3>
        <video class="cp-talk" src="${esc(c.talk.video)}" poster="${esc(c.talk.poster || '')}" controls playsinline preload="none" aria-label="${esc(coachName(c))} gives a motivation talk"
          onplay="document.querySelector('#c-vid')?.pause()" onerror="this.parentNode.remove()"></video></div>` : ''}
      ${c.story?.length ? `<div class="cp-sec"><h3>${their[0].toUpperCase() + their.slice(1)} story</h3>${c.story.map(s => `<p>${esc(s)}</p>`).join('')}</div>` : ''}
      ${c.expertise?.length ? `<div class="cp-chips">${c.expertise.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
      ${drills.length ? `<div class="cp-sec"><h3>Drills ${they} ${they === 'they' ? 'lead' : 'leads'} <small>${drills.length}</small></h3>
        <ul class="cp-drills">${(all ? drills : drills.slice(0, 6)).map(d => `<li><span class="dicon">${drillArt(d.id)}</span>${esc(d.name)}</li>`).join('')}</ul>
        ${all ? '' : `<button class="linkbtn" data-act="c-all">Show all ${drills.length}</button>`}</div>` : ''}
      <p class="muted small">${esc(coachName(c))} is an AI coach, not a real person or a medical professional.</p>
    </div>
    <div class="dock pad"><button class="btn" data-act="c-close">${U.coachThen === 'brief' ? `${PLAY}${first ? 'Let\'s train' : 'Back to briefing'}` : 'Done'}</button></div>
  </section>`;
}
function coachAction(act, a) {
  if (act === 'c-open') { U.coachAll = false; U.coachSeen = true; openCoach(a.dataset.id, U.view || null); }
  else if (act === 'c-close') { const then = U.coachThen; U.coach = null; U.coachAll = false; U.coachSeen = false; U.view = then || null; render(); scrollTo(0, 0); }
  else if (act === 'c-all') { U.coachAll = true; render(); }
  else if (act === 'c-replay') { const v = $('#c-vid'); if (v) { v.parentNode.classList.remove('ended'); v.currentTime = 0; v.play().catch(() => {}); } }
  else if (act === 'c-snd') {
    const v = $('#c-vid'); if (!v) return;
    const on = v.muted; v.muted = !on;
    if (on && !a.dataset.heard) { a.dataset.heard = 1; v.currentTime = 0; } /* first unmute: hear the pitch from the start */
    v.parentNode.classList.remove('ended'); v.play().catch(() => {});
    a.setAttribute('aria-pressed', on); a.classList.toggle('on', on);
    a.setAttribute('aria-label', on ? 'Sound on' : `Turn on sound to hear ${coachById(U.coach)?.name || 'the coach'}`); a.innerHTML = SOUND(on);
  }
}

/* tags from drills.json that help the athlete decide: how hard, what it works, who and what to watch */
function drillTags(d) {
  const t = d.tags; if (!t) return '';
  const chips = [DIFF_NAME[t.difficulty], WITH_NAME[t.with], ...(t.body || []).slice(0, 3).map(b => b === 'fullbody' ? 'Full body' : b[0].toUpperCase() + b.slice(1))].filter(Boolean);
  const care = t.careIf?.length ? `Go easy or skip it if you have pain here: ${t.careIf.join(', ')}.` : '';
  return `<div class="br-tags">${chips.map(c => `<span>${esc(c)}</span>`).join('')}</div>
    ${t.supervise ? `<p class="br-care strong">${ICONS.shield}<span>Only with a coach who knows this lift next to you.</span></p>` : ''}
    ${care ? `<p class="br-care">${ICONS.shield}<span>${esc(care)}</span></p>` : ''}`;
}

/* 2 · coach briefing, one page per drill */
function renderBrief() {
  const n = U.plan.length, i = U.bi = Math.max(0, Math.min(n - 1, U.bi || 0));
  const { p, d, L } = planDrill(U.plan[i]);
  $('#app').innerHTML = `<section class="brief">
    <div class="pad flow-top">${segBar(i, 1)}
      <div class="p-top"><button class="iconbtn round" data-act="t-board" aria-label="Close briefing">${CLOSE}</button>
        <span class="kick">COACH BRIEFING · ${i + 1} OF ${n}</span>
        <button class="linkbtn" data-act="t-play">Skip</button></div></div>
    <div class="pad br-body">
      ${demoPanel(d)}
      ${coachChip(d)}
      <div class="br-title"><span class="br-kick">${esc(drillKick(p, d))}</span><h1>${esc(d.name)}</h1>
        <p>${esc(L.label)}${L.note ? ' · ' + esc(L.note) : ''}</p></div>
      <div class="br-stats"><div><span>Sets</span><b>${L.sets}</b></div><div><span>Work</span><b>${L.work}<small> s</small></b></div><div><span>Rest</span><b>${L.rest}<small> s</small></b></div></div>
      ${drillTags(d)}
      <ol class="br-how">${d.how.map((h, k) => `<li><b>${k + 1}</b>${esc(h)}</li>`).join('')}</ol>
    </div>
    <div class="dock pad br-dock">
      <button class="sq" data-act="t-bprev" aria-label="Previous drill" ${i ? '' : 'disabled'}>${PREV}</button>
      ${i + 1 < n ? `<button class="nx" data-act="t-bnext">Next${NEXT}</button>` : ''}
      <button class="btn" data-act="t-play">${PLAY}Start workout</button>
    </div>
  </section>`;
}

/* ---------- player ---------- */
const P = { i: 0, set: 1, phase: 'ready', end: 0, left: 0, sec: 0, paused: false, timer: null, cueAt: 0, cueShown: '', results: [] };
const READY_SEC = 10;

function startSession() {
  Object.assign(P, { i: 0, set: 1, phase: 'ready', paused: false, results: U.plan.map(p => ({ id: p.id, level: p.level, done: false, feel: null })) });
  navigator.wakeLock?.request?.('screen').then(l => { R.lock = l; }).catch(() => {});
  beep(1, 1);
  U.view = 'play'; enterPhase('ready');
}
function cur() { return planDrill(U.plan[P.i]); }
function enterPhase(ph) {
  P.phase = ph;
  const { L, d } = cur();
  const sec = ph === 'ready' ? READY_SEC : ph === 'work' ? L.work : ph === 'rest' ? L.rest : 0;
  P.end = Date.now() + sec * 1000; P.left = sec; P.sec = sec;
  P.cueShown = ''; P.cueAt = 0;
  if (ph === 'work') { pbeep(1320, 450); if (d.cue) scheduleCue(d); }
  renderPlay();
  clearInterval(P.timer);
  if (sec) P.timer = setInterval(tick, 200);
}
/* player beeps follow the sound button; measuring always beeps */
const pbeep = (f, ms) => { if (!S.mute) beep(f, ms); };
/* seconds left in the whole session, counting from the current phase */
function sessionLeft() {
  const { L } = cur(), sl = Math.max(0, P.left);
  let t = P.phase === 'ready' ? sl + setSec(L)
    : P.phase === 'work' ? sl + (L.sets - P.set) * (L.work + L.rest)
    : P.phase === 'rest' ? sl + (L.sets - P.set) * L.work + (L.sets - P.set - 1) * L.rest : 0;
  for (let k = P.i + 1; k < U.plan.length; k++) t += READY_SEC + setSec(planDrill(U.plan[k]).L);
  return t;
}
function scheduleCue(d) {
  const lvl = cur().p.level;
  if (d.cue === 'beep') P.cueAt = Date.now() + (1500 + Math.random() * 2500);
  if (d.cue !== 'beep') P.cueAt = Date.now() + (lvl >= 2 ? 1200 : 2000) + Math.random() * 1200;
}
function tick() {
  if (P.paused) { P.end += 200; if (P.cueAt) P.cueAt += 200; return; }
  const left = Math.ceil((P.end - Date.now()) / 1000);
  if (left !== P.left) {
    P.left = left;
    if ((P.phase === 'ready' || P.phase === 'rest') && left > 0 && left <= 3) pbeep(880, 150);
    const t = $('#p-time'); if (t) t.textContent = P.phase === 'work' ? pad2(Math.max(0, left)) : Math.max(0, left);
    const l = $('#p-left'); if (l) l.textContent = fmtClock(sessionLeft()) + ' left';
  }
  const arc = $('#p-arc'); if (arc) arc.style.strokeDashoffset = arcOff(+arc.getAttribute('stroke-dasharray')).toFixed(1);
  if (P.phase === 'work' && P.cueAt && Date.now() >= P.cueAt) fireCue();
  if (Date.now() >= P.end) nextPhase();
}
function fireCue() {
  const { d, p } = cur(), el = $('#p-cue');
  const gap = () => Date.now() + (p.level >= 3 ? 1500 : p.level === 2 ? 2000 : 2800) + Math.random() * 1200;
  if (d.cue === 'beep') { pbeep(1500, 500); P.cueShown = 'GO!'; P.cueAt = 0; }
  else if (d.cue === 'beeps') { pbeep(1500, 350); P.cueShown = 'GO!'; P.cueAt = gap(); }
  else {
    const dirs = d.cue === 'arrow4' ? (p.level === 1 ? ['↑', '←', '→'] : ['↑', '↓', '←', '→']) : ['←', '→'];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    pbeep({ '←': 700, '→': 1100, '↑': 1400, '↓': 500 }[dir], 200); P.cueShown = dir; P.cueAt = gap();
  }
  if (el) { el.textContent = P.cueShown; el.classList.toggle('arrow', !/GO/.test(P.cueShown)); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
}
function nextPhase() {
  const { L } = cur();
  if (P.phase === 'ready') return enterPhase('work');
  if (P.phase === 'work') { pbeep(660, 120); setTimeout(() => pbeep(660, 120), 180);
    if (P.set < L.sets) return enterPhase('rest');
    P.results[P.i].done = true; return nextDrill(); }
  if (P.phase === 'rest') { P.set++; return enterPhase('work'); }
}
function nextDrill() {
  clearInterval(P.timer);
  if (P.i + 1 >= U.plan.length) return finishSession();
  P.i++; P.set = 1; enterPhase('ready');
}

/* optional thumbs-down: the athlete flags a drill as too much or not for them; it drops a level next time */
const THUMB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 14V3M7 14l3.5 7a2.2 2.2 0 0 0 2.5-2.6L12.4 15H19a2 2 0 0 0 2-2.3l-1.2-7.5A2.5 2.5 0 0 0 17.4 3H7v11Z"/></svg>';
const flagBtn = on => `<button class="iconbtn round flag${on ? ' on' : ''}" data-act="t-flag" aria-pressed="${on}" aria-label="Thumbs down: too hard or not for me">${THUMB}</button>`;

/* the drill's key coaching point, shown during the work set */
const workTip = d => d.tip || d.how[d.how.length - 1];

function renderPlay() {
  const { d, L, p } = cur(), n = U.plan.length, ph = P.phase;
  const part = (P.set - (ph === 'rest' ? 0 : 1)) / L.sets;
  const pause = `<button class="btn ghost" data-act="t-pause">${P.paused ? 'Resume' : 'Pause'}</button>`;
  const quit = `<button class="iconbtn round" data-act="t-quit" aria-label="End session">${CLOSE}</button>`;
  const dots = Array.from({ length: L.sets }, (_, k) => `<i class="${k + 1 < P.set ? 'fin' : k + 1 === P.set ? 'on' : ''}"></i>`).join('');
  const nameRow = `<div class="p-name"><span class="p-art">${drillArt(d.id)}</span><h1>${esc(d.name)}</h1>
    <div class="p-sets" aria-label="Set ${Math.min(P.set, L.sets)} of ${L.sets}">${dots}<span>Set ${Math.min(P.set, L.sets)} of ${L.sets}</span></div></div>`;
  const flag = U.mode === 'gameday' ? '<span style="width:44px"></span>' : flagBtn(P.results[P.i].feel === 'down');
  const drillTop = `<div class="p-top">${quit}<span class="p-title">Drill ${P.i + 1} of ${n}</span>${flag}</div>`;
  let main, ctrl;
  if (ph === 'ready') {
    main = `<div class="p-top">${quit}<span class="p-title" id="p-left">${fmtClock(sessionLeft())} left</span>
        <button class="iconbtn round" data-act="t-sound" aria-label="${S.mute ? 'Sound off' : 'Sound on'}" aria-pressed="${!S.mute}">${SOUND(!S.mute)}</button></div>
      <div class="p-center"><span class="p-phase accent">GET READY</span>${ring('ready', Math.max(0, P.left))}
        <p class="muted">${S.mute ? 'Sound is off. Watch the count.' : 'Beeps on 3, 2, 1.'} Prop the phone where you can see it.</p></div>
      <div class="upcard"><span class="ucart lime">${drillArt(d.id)}</span><span class="utxt">
        <span class="ukick">${P.i ? 'UP NEXT' : 'FIRST UP'} · ${esc((p.aspect ? aspectOf(p.aspect).name : catName(d)).toUpperCase())}</span>
        <b>${esc(d.name)}</b><span>${setsLine(L)} · ${esc(L.label)}</span></span></div>`;
    ctrl = `${pause}<button class="btn" data-act="t-skip">Start now</button>`;
  } else if (ph === 'work') {
    const waiting = d.cue && !P.cueShown && /beep/.test(d.cue);
    const cue = P.cueShown || (waiting ? 'Wait…' : 'GO!');
    const clip = MEDIA[d.id]?.video;
    const timer = `<span class="p-cue${cue.length === 1 ? ' arrow' : ''}" id="p-cue" aria-live="assertive">${cue}</span>
        <span class="p-big" id="p-time">${pad2(Math.max(0, P.left))}</span><span class="p-unit">seconds</span>`;
    main = drillTop + nameRow + (clip
      ? `<div class="p-center work clip"><span class="p-clip">${clipTag(d, 'p-vid')}
          <button class="clip-snd" data-act="t-csnd" aria-pressed="${!!S.clipSound}" aria-label="${S.clipSound ? 'Coach sound on' : 'Coach sound off'}">${SOUND(!!S.clipSound)}</button></span><span class="p-clock">${timer}</span></div>`
      : `<div class="p-center work">${timer}</div>`) + `
      <div class="p-tip">${BOLT}<span>${esc(workTip(d))}</span></div>`;
    ctrl = `${pause}<button class="btn dark" data-act="t-skip">${P.set < L.sets ? 'Next set' : 'Finish drill'}</button>`;
  } else if (ph === 'rest') {
    const nx = U.plan[P.i + 1] && planDrill(U.plan[P.i + 1]);
    main = drillTop + `
      <div class="p-center"><span class="p-phase">REST · BREATHE</span>${ring('rest', Math.max(0, P.left), 'seconds')}</div>
      <div class="p-next"><span class="ukick">NEXT</span>
        <div class="upcard"><span class="ucart">${drillArt(d.id)}</span><span class="utxt"><b>Set ${P.set + 1} of ${L.sets}</b><span>${esc(d.name)} · ${esc(L.label)}</span></span></div>
        <div class="upcard then"><span class="ucart">${nx ? drillArt(nx.d.id) : ICONS.check}</span><span class="utxt"><span class="ukick">THEN</span>
          <span class="tname">${nx ? `${esc(nx.d.name)} · ${setsLine(nx.L)}` : 'Session done'}</span></span></div></div>`;
    ctrl = `<button class="btn ghost" data-act="t-more">+15 s</button><button class="btn" data-act="t-skip">Skip rest</button>`;
  }
  $('#app').innerHTML = `<section class="play ph-${ph}">
    <div class="pad flow-top">${segBar(P.i, part, n)}</div>
    <div class="pad p-main">${main}</div>
    ${ctrl ? `<div class="dock pad p-ctrl">${ctrl}</div>` : ''}</section>`;
  const v = $('#p-vid'); if (v && S.clipSound) { v.muted = false; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); }
}

function finishSession(partial) {
  clearInterval(P.timer);
  R.lock?.release?.().catch(() => {}); R.lock = null;
  const done = P.results.filter(r => r.done);
  const ups = [], downs = [], prev = {}, gd = U.mode === 'gameday';
  U.mode = null;
  if (done.length && gd) {
    S.workouts.push({ at: new Date().toISOString(), skill: 'gameday', drills: P.results, complete: !partial });
    save();
  } else if (done.length) {
    S.levels = S.levels || {};
    done.forEach(r => {
      const st = S.levels[r.id] || { level: r.level, count: 0 };
      if (st.level !== r.level) { st.level = r.level; st.count = 0; }
      prev[r.id] = { ...st };
      if (r.feel === 'down') { if (st.level > 1) { st.level--; downs.push(r.id); } st.count = 0; }
      else if (++st.count >= LEVEL_UP_AFTER) { if (st.level < 3) { st.level++; ups.push(r.id); } st.count = 0; }
      S.levels[r.id] = st;
    });
    S.workouts.push({ at: new Date().toISOString(), skill: curSk(), place: U.place || null, equip: U.equip || [], drills: P.results, complete: !partial });
    save();
  }
  U.summary = { gd, done: done.length, total: P.results.length, ups, downs, prev, feel: null, partial: !!partial, badges: done.length ? checkBadges().map(b => b.id) : [] };
  U.plan = null; U.view = 'wdone'; render(); scrollTo(0, 0);
}

/* one question per session: "How did today feel?" tunes the level changes just made.
   Too hard holds back today's level-ups; too easy moves every unflagged drill up a level. */
const SESSION_FEEL = [['hard', '🥵', 'Too hard'], ['ok', '👌', 'Just right'], ['easy', '😴', 'Too easy']];
function setSessionFeel(f) {
  const s = U.summary, w = S.workouts[S.workouts.length - 1];
  if (!s || s.feel || !w) return;
  s.feel = w.feel = f;
  if (f === 'hard') { s.ups.forEach(id => { S.levels[id] = { ...s.prev[id] }; }); s.ups = []; }
  if (f === 'easy') w.drills.filter(r => r.done && r.feel !== 'down' && !s.ups.includes(r.id)).forEach(r => {
    const st = S.levels[r.id]; if (st && st.level < 3) { st.level++; st.count = 0; s.ups.push(r.id); }
  });
  save(); render();
}

function renderWDone() {
  const s = U.summary; if (!s) { U.view = null; return render(); }
  $('#app').innerHTML = `<section class="done pad">
    <span class="kick">${s.gd ? (s.partial ? 'Warm-up ended' : 'Warm-up complete') : s.partial ? 'Session ended' : 'Session complete'}</span>
    <div class="big">${s.done}<small>/ ${s.total}</small></div>
    <p class="line">${!s.done ? 'No drills finished this time.' : s.gd ? 'drills done. You are warm. Go win.' : 'drills done. Nice work.'}</p>
    ${!s.gd && s.done ? (s.feel ? `<p class="feel-done">${SESSION_FEEL.find(x => x[0] === s.feel)[1]} ${s.feel === 'hard' ? 'Got it. Levels stay where they were for now.' : s.feel === 'easy' ? 'Got it. Next time steps up.' : 'Got it. Thanks.'}</p>`
      : `<div class="feel"><h2>How did today feel?</h2><div class="feel-opts">${SESSION_FEEL.map(([f, e, t]) => `<button data-act="t-sfeel" data-f="${f}"><span aria-hidden="true">${e}</span>${t}</button>`).join('')}</div></div>`) : ''}
    ${s.ups.length ? `<p>Level up: ${s.ups.map(id => esc(drillById(id).name)).join(', ')}</p>` : ''}
    ${(s.downs || []).length ? `<p>Easier next time: ${s.downs.map(id => esc(drillById(id).name)).join(', ')}</p>` : ''}
    ${(s.badges || []).length ? `<div class="newbadges"><span>Badge${s.badges.length > 1 ? 's' : ''} earned</span><div class="medals">${BADGES.filter(x => s.badges.includes(x.id)).map(x => medal(x)).join('')}</div></div>` : ''}
    <p class="muted">${s.gd ? 'Counts toward your streak.' : `${S.workouts.length} session${S.workouts.length === 1 ? '' : 's'} so far. Next time you get different drills.`}</p>
    <button class="btn dark" data-act="back">Done</button>
  </section>`;
  if ((s.badges || []).length && !s.celebrated) { s.celebrated = true; confetti(); fanfare(); }
}

function trainAction(act, a) {
  if (act === 't-start') { U.view = 'equip'; render(); scrollTo(0, 0); }
  else if (act === 't-equip') { U.view = 'equip'; render(); }
  else if (act === 't-place') {
    const pl = boxById(a.dataset.id); if (!pl) return; U.place = pl.id; U.equip = [...pl.equip];
    document.querySelectorAll('.equip input').forEach(i => { i.checked = pl.equip.includes(i.value); });
    refreshEquip();
  }
  else if (['t-save', 't-update', 't-rename', 't-del'].includes(act)) setupAction(act, a);
  else if (act === 't-build' || act === 't-shuffle') {
    if (act === 't-build') { U.equip = [...document.querySelectorAll('.equip input:checked')].map(x => x.value); S.equip = U.equip; S.place = pressedBox()?.id || U.place || null; save(); }
    U.mode = null; U.plan = buildSession(U.equip || []); U.view = 'plan'; render(); scrollTo(0, 0);
  }
  else if (act === 't-brief') { U.bi = +a.dataset.i || 0; const c = coachToMeet(); if (c) { U.coachSeen = false; return openCoach(c.id, 'brief'); } U.view = 'brief'; render(); scrollTo(0, 0); }
  else if (act === 't-bprev' || act === 't-bnext') { U.bi += act === 't-bnext' ? 1 : -1; render(); scrollTo(0, 0); }
  else if (act === 't-board') { U.view = U.mode === 'gameday' ? 'gameday' : 'plan'; if (U.mode === 'gameday') { U.mode = null; U.plan = null; } render(); scrollTo(0, 0); }
  else if (act === 't-replay' && $('#br-vid')) { const v = $('#br-vid'); v.currentTime = 0; v.play().catch(() => {}); }
  else if (act === 't-replay') { const el = $('#br-art'); if (el) { el.classList.remove('demo'); void el.offsetWidth; el.classList.add('demo'); } }
  else if (act === 't-play') startSession();
  else if (act === 't-pause') { P.paused = !P.paused; a.textContent = P.paused ? 'Resume' : 'Pause'; }
  else if (act === 't-sound') { S.mute = !S.mute; save(); renderPlay(); }
  else if (act === 't-more') { if (P.phase === 'rest') { P.end += 15000; P.sec += 15; tick(); } }
  else if (act === 't-skip') { if (P.phase === 'ready') enterPhase('work'); else if (P.phase === 'work' || P.phase === 'rest') nextPhase(); }
  else if (act === 't-flag') { const r = P.results[P.i], on = r.feel !== 'down'; r.feel = on ? 'down' : null; a.classList.toggle('on', on); a.setAttribute('aria-pressed', on); }
  else if (act === 't-csnd') { S.clipSound = !S.clipSound; save(); const v = $('#p-vid'); if (v) { v.muted = !S.clipSound; v.play().catch(() => {}); }
    a.setAttribute('aria-pressed', S.clipSound); a.setAttribute('aria-label', S.clipSound ? 'Coach sound on' : 'Coach sound off'); a.innerHTML = SOUND(S.clipSound); }
  else if (act === 't-sfeel') setSessionFeel(a.dataset.f);
  else if (act === 't-quit') {
    sheet(`<h2>End this session?</h2><p>Drills you finished are saved.</p>
      <button class="btn" id="b-end">End session</button><button class="btn ghost" data-close id="b-keep">Keep going</button>`, el => {
      el.querySelector('#b-end').addEventListener('click', () => { closeSheet(); finishSession(true); });
    });
  }
}

function settingsSheet() {
  sheet(`<h2>Settings</h2>
    <form id="f-rename" class="field" autocomplete="off"><label for="rename">Your name</label>
      <input id="rename" maxlength="30" value="${esc(S.name)}"></form>
    <button class="btn" id="b-rename">Save name</button>
    <button class="btn ghost" id="b-sched">Training schedule</button>
    <button class="btn ghost" id="b-reset">Start over</button>
    <button class="btn ghost" data-close>Close</button>`, el => {
    const r = el.querySelector('#rename');
    const go = e => { e?.preventDefault(); const n = r.value.trim(); if (n) { S.name = n; save(); } closeSheet(); render(); };
    el.querySelector('#f-rename').addEventListener('submit', go);
    el.querySelector('#b-rename').addEventListener('click', go);
    el.querySelector('#b-sched').addEventListener('click', () => { closeSheet(); schedAction('s-open'); });
    el.querySelector('#b-reset').addEventListener('click', () => {
      sheet(`<h2>Start over?</h2><p>This deletes your name, skill choice and every saved time on this phone.</p>
        <button class="btn" id="b-yes">Yes, delete everything</button><button class="btn ghost" data-close>Keep my data</button>`, el2 => {
        el2.querySelector('#b-yes').addEventListener('click', () => { S = blank(); save(); resetM(); U = { step: 0, draft: 'Etai', tab: 'training', view: null, sel: null }; closeSheet(); render(); });
      });
    });
  });
}

/* ---------- events ---------- */
$('#app').addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a || a.disabled) return;
  const act = a.dataset.act;
  if (a.dataset.sk && READY.includes(a.dataset.sk)) { if (U.sk !== a.dataset.sk) U.sel = null; U.sk = a.dataset.sk; }
  if (act === 'r-sk') { render(); return; }
  if (act === 'pick') { U.view = null; U.tab = 'training'; render(); scrollTo(0, 0); return; }
  if (act === 'measure') go('measure');
  else if (act === 'back') go(null);
  else if (act === 'sel') { U.sel = +a.dataset.i; render(); }
  else if (act.startsWith('m-')) measureAction(act, a);
  else if (act.startsWith('t-')) trainAction(act, a);
  else if (act.startsWith('s-')) schedAction(act, a);
  else if (act.startsWith('g-')) gameAction(act, a);
  else if (/^[pd]-/.test(act)) libraryAction(act, a);
  else if (act.startsWith('c-')) coachAction(act, a);
  else if (act.startsWith('k-')) streakAction(act);
  else if (act === 'settings') settingsSheet();
  else if (act === 'tab') { U.tab = a.dataset.tab; render(); scrollTo(0, 0); }
});
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g.pt')) { e.preventDefault(); U.sel = +e.target.dataset.i; render(); }
});

/* ---------- start ---------- */
const hot = self.claude?.hot;
hot?.snapshot(() => U);
const start = d => { if (d && typeof d === 'object' && 'step' in d) U = { ...U, ...d }; render(); };
/* the practice library loads first; without it there is nothing to show */
async function boot() {
  try { await loadPlaybooks(); } catch (e) {
    $('#app').innerHTML = `<section class="booterr pad"><h2>Could not load your practices</h2><p class="muted">Check your connection and try again. Your results are safe on this phone.</p><button class="btn" id="b-retry">Try again</button></section>`;
    $('#b-retry').addEventListener('click', boot); return;
  }
  setupPractices();
  hot?.ready ? hot.ready(start) : start(hot?.data);
}
boot();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
}
