/*
  Checks the practice library and writes the README of each practice.

    node scripts/check-playbooks.mjs           check everything, change nothing (exit code 1 on a problem)
    node scripts/check-playbooks.mjs --write   check, then rewrite playbooks/<id>/README.md from the JSON files

  Run it with --write after every change to playbooks/ or content/coach/. No install needed.
*/
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(ROOT, p), 'utf8');
const json = p => JSON.parse(read(p));
const problems = [];
const need = (ok, msg) => { if (!ok) problems.push(msg); };

/* drills.js and icons.js are plain browser scripts, so run them in a sandbox and read their lists */
const box = vm.createContext({});
vm.runInContext(`${read('drills.js')}\n${read('icons.js')}\nthis.out = { EQUIPMENT, PLACES, DRILLS, SPORTS, POSES, PROPS: P_, GEAR };`, box);
const { EQUIPMENT, PLACES, DRILLS: GAME_DAY, SPORTS, POSES, PROPS, GEAR } = box.out;

const TAGS = {
  difficulty: [1, 2, 3, 4, 5],
  effort: ['low', 'medium', 'high'],
  impact: ['none', 'low', 'medium', 'high'],
  with: ['solo', 'partner'],
};
const MATCH = {
  same: 'Same drill', variation: 'Variation of', book: 'Book, page not checked',
  supports: 'Supports this type of training', own: 'Our own drill', none: 'Source needed',
};
const MIN_DRILLS = 30;

const index = json('playbooks/index.json');
const sources = json('playbooks/sources.json');
const coachIx = json('content/coach/index.json');
const coaches = Object.fromEntries(coachIx.coaches.map(id => [id, json(`content/coach/${id}/coach.json`)]));
const equipment = new Set(EQUIPMENT.map(e => e.id)), places = new Set(PLACES.map(p => p.id));
const eqName = Object.fromEntries(EQUIPMENT.map(e => [e.id, e.short]));

const books = index.practices.map(id => ({ id, book: json(`playbooks/${id}/playbook.json`), drills: json(`playbooks/${id}/drills.json`).drills }));
const all = books.flatMap(b => b.drills.map(d => ({ ...d, home: b.id })));

/* ---------- the list of practices ---------- */
const grouped = index.groups.flatMap(g => g.practices);
need([...grouped].sort().join() === [...index.practices].sort().join(), 'index.json: groups and practices do not list the same ids');
need(coaches[coachIx.head]?.head === true, `content/coach/index.json: head coach "${coachIx.head}" needs "head": true in coach.json`);

/* ---------- coaches ---------- */
for (const [id, c] of Object.entries(coaches)) {
  const at = `coach ${id}`;
  need(c.id === id, `${at}: id does not match the folder`);
  need(c.pronouns?.length === 3, `${at}: pronouns must be three words, such as she, her, her`);
  need(existsSync(join(ROOT, `content/coach/${id}/prompt.md`)), `${at}: prompt.md is missing`);
  need(existsSync(join(ROOT, `content/coach/${id}.md`)), `${at}: profile ${id}.md is missing`);
  for (const f of [c.avatar, c.image]) if (f) need(existsSync(join(ROOT, `content/coach/${id}/${f}`)), `${at}: ${f} is missing`);
  for (const g of c.goals) need(index.practices.includes(g), `${at}: unknown practice "${g}"`);
}

/* ---------- drills ---------- */
const seenId = {}, seenIcon = {};
for (const d of [...GAME_DAY.map(d => ({ ...d, home: 'drills.js' })), ...all]) {
  need(!seenId[d.id], `drill id "${d.id}" is used twice (${seenId[d.id]} and ${d.home})`);
  seenId[d.id] = d.home;
}
for (const d of all) {
  const at = `${d.home}/${d.id}`, t = d.tags || {}, s = d.source || {};
  need(d.name && d.cat, `${at}: name and cat are required`);
  need(d.goals?.includes(d.home), `${at}: goals must include its own practice`);
  for (const g of d.goals || []) need(index.practices.includes(g), `${at}: unknown practice "${g}" in goals`);
  need(d.how?.length === 3, `${at}: needs exactly 3 how-to steps`);
  need(d.levels?.length === 3, `${at}: needs exactly 3 levels`);
  for (const L of d.levels || []) need(L.label && L.sets > 0 && L.work > 0 && L.rest >= 0, `${at}: a level needs label, sets, work and rest`);
  for (const e of d.equip || []) need(equipment.has(e), `${at}: unknown equipment "${e}"`);
  for (const [k, ok] of Object.entries(TAGS)) need(ok.includes(t[k]), `${at}: tag ${k} is "${t[k]}", use one of ${ok.join(', ')}`);
  for (const k of ['body', 'place', 'season']) need(t[k]?.length, `${at}: tag ${k} is empty`);
  for (const p of t.place || []) need(places.has(p), `${at}: unknown place "${p}"`);
  need(!(d.equip || []).includes('barbell') || t.supervise, `${at}: barbell drills need "supervise": true`);
  need((t.with === 'partner') === (d.equip || []).includes('partner'), `${at}: "with": "partner" and the partner equipment must go together`);
  need(MATCH[s.match], `${at}: source.match is "${s.match}"`);
  need(['own', 'none'].includes(s.match) || s.title, `${at}: source needs a title`);
  if (s.ref) need(sources[s.ref], `${at}: source "${s.ref}" is not in sources.json`);
  if (['same', 'variation'].includes(s.match)) need(s.url || sources[s.ref]?.url, `${at}: a "${s.match}" source needs a link`);
  const i = d.icon || {};
  need(POSES[i.pose], `${at}: unknown icon pose "${i.pose}"`);
  for (const p of i.props || []) need(PROPS[p] != null, `${at}: unknown icon prop "${p}"`);
  for (const g of i.gear || []) need(GEAR[String(g).split(':')[0]] || typeof g === 'object' || /^(box|ball):/.test(g), `${at}: unknown icon gear "${g}"`);
  const key = JSON.stringify([i.pose, [...(i.props || [])].sort(), i.gear || []]);
  need(!seenIcon[key], `${at}: has the same icon as ${seenIcon[key]}`);
  seenIcon[key] = at;
}

/* ---------- coach clips: the app offers exactly the drills listed in index.json ---------- */
const clips = new Set(json('content/drills/index.json').drills);
for (const id of clips) {
  const dir = `content/drills/${id}`, m = existsSync(join(ROOT, `${dir}/drill.json`)) ? json(`${dir}/drill.json`) : {};
  need(seenId[id], `${dir}: no drill has this id`);
  need(m.status === 'ready' && m.video && existsSync(join(ROOT, `${dir}/${m.video}`)), `${dir}: listed in index.json without a ready clip`);
}
const missing = ({ id, book }) => Object.entries(book.open || {}).map(([cat, n]) => [cat, n - all.filter(d => d.cat === cat && d.goals.includes(id) && clips.has(d.id)).length]).filter(([, n]) => n > 0);

/* ---------- playbooks ---------- */
for (const { id, book: b, drills } of books) {
  const at = `playbooks/${id}`, m = b.measure, tiers = b.tiers || SPORTS.basketball.tiers, bars = m.barsIn || m.bars;
  const use = all.filter(d => d.goals.includes(id));
  need(b.id === id, `${at}: id does not match the folder`);
  need(coaches[b.coach]?.goals.includes(id), `${at}: coach "${b.coach}" does not list this practice in goals`);
  need(use.length >= MIN_DRILLS, `${at}: only ${use.length} drills, needs ${MIN_DRILLS}`);
  for (const d of drills) need(b.cats[d.cat], `${at}: category "${d.cat}" of ${d.id} has no name in cats`);
  for (const [cat, n] of Object.entries(b.open || {})) need(use.filter(d => d.cat === cat).length >= n, `${at}: open asks for ${n} "${cat}" drills, more than there are`);
  need(bars.length === tiers.length, `${at}: ${bars.length} level bars for ${tiers.length} levels`);
  need(bars.every((v, i) => !i || (m.better === 'lower' ? v < bars[i - 1] : v > bars[i - 1])), `${at}: level bars must get harder every step`);
  need(m.evidence && m.benchNote, `${at}: say where the benchmarks come from (evidence, benchNote)`);
  for (const s of m.sources || []) need(sources[s], `${at}: benchmark source "${s}" is not in sources.json`);
  if (m.kind === 'entry') for (const k of ['title', 'kick', 'blurb', 'best', 'none', 'what', 'method', 'steps', 'min', 'max', 'attempts']) need(m[k] != null, `${at}: measure.${k} is missing`);
}

/* ---------- README per practice ---------- */
const cell = s => String(s).replace(/\|/g, '\\|');
const srcOf = s => {
  const ref = sources[s.ref] || {}, title = s.title || ref.title, url = s.url || ref.url;
  return `${MATCH[s.match]}${title && s.match !== 'own' ? `: ${url ? `[${cell(title)}](${url})` : cell(title)}` : ''}`;
};
const readme = ({ id, book: b, drills }) => {
  const m = b.measure, c = coaches[b.coach], tiers = b.tiers || SPORTS.basketball.tiers;
  const inch = !!m.barsIn, bars = m.barsIn || m.bars, bench = m.benchIn || m.bench, unit = inch ? 'in' : m.unit;
  const shared = all.filter(d => d.home !== id && d.goals.includes(id));
  const usedRefs = [...new Set([...(m.sources || []), ...drills.map(d => d.source.ref).filter(Boolean)])];
  return `<!-- Written by scripts/check-playbooks.mjs. Edit playbook.json or drills.json, then run it with --write. -->
# ${b.name}

${b.goal}

- **Coach:** [${c.name}](../../content/coach/${b.coach}.md), ${c.role.toLowerCase()} ([prompt](../../content/coach/${b.coach}/prompt.md))
- **How often:** ${b.dose.perWeek}
- **Session:** about ${b.session?.minutes || b.dose.minutes} minutes. Hard on: ${b.dose.hardOn}. ${b.dose.notes}
- **Safety:** ${b.safety}

## How we measure success
**${m.name}** (${unit}, ${m.better} is better). Re-test: ${m.retest.toLowerCase()}.

| App level | Score to reach |
|---|---|
${tiers.map((t, i) => `| ${t} | ${i ? `${bars[i]} ${unit}` : 'start'} |`).join('\n')}

| Compare with | Score |
|---|---|
${bench.map(([n, v]) => `| ${n} | ${v} ${unit} |`).join('\n')}

Evidence: ${m.evidence}. ${m.benchNote}

Also worth tracking (not in the app yet):
${b.alsoTrack.map(x => `- ${x}`).join('\n')}

## Drills
${drills.length} drills live here${shared.length ? ` and ${shared.length} more are shared from other practices` : ''}. ${drills.length + shared.length} in total.

| Drill | Id | Type | Difficulty | Effort | Impact | Works | Gear | Source |
|---|---|---|---|---|---|---|---|---|
${drills.map(d => `| ${cell(d.name)} | \`${d.id}\` | ${b.cats[d.cat]} | ${d.tags.difficulty} | ${d.tags.effort} | ${d.tags.impact} | ${d.tags.body.join(', ')} | ${d.equip.map(e => eqName[e]).join(', ') || 'none'} | ${srcOf(d.source)} |`).join('\n')}
${shared.length ? `\nShared: ${shared.map(d => `${d.name} (\`${d.id}\`, ${d.home})`).join(', ')}.\n` : ''}
${usedRefs.length ? `## Sources\n${usedRefs.map(r => `- ${sources[r].url ? `[${sources[r].title}](${sources[r].url})` : sources[r].title}, ${sources[r].publisher}`).join('\n')}\n` : ''}`;
};

if (problems.length) {
  console.error(`${problems.length} problem${problems.length > 1 ? 's' : ''}:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
const write = process.argv.includes('--write');
for (const b of books) {
  const p = join(ROOT, `playbooks/${b.id}/README.md`), text = readme(b);
  if (write) writeFileSync(p, text);
  else if (!existsSync(p) || readFileSync(p, 'utf8') !== text) { console.error(`playbooks/${b.id}/README.md is out of date. Run with --write.`); process.exitCode = 1; }
}
const count = {};
all.forEach(d => { count[d.source.match] = (count[d.source.match] || 0) + 1; });
console.log(`${books.length} practices, ${all.length} drills, ${Object.keys(coaches).length} coaches. Sources: ${Object.entries(count).map(([k, v]) => `${v} ${k}`).join(', ')}.`);
console.log(books.map(b => { const m = missing(b), n = all.filter(d => d.goals.includes(b.id) && clips.has(d.id)).length; return `${b.id}: ${n} clips, ${m.length ? `coming soon, still needs ${m.map(([c, x]) => `${x} ${c}`).join(', ')}` : 'open'}`; }).join('\n'));
