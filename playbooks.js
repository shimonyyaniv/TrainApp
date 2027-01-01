/*
  Loads the practice libraries: playbooks/index.json, then each practice's playbook.json and drills.json.
  Fills PRACTICES (one entry per practice, in home-page order) and adds every drill to DRILLS.
  CLIPS is the set of drill ids that have a coach clip (content/drills/index.json), or null if that list can't be read.
*/
const PRACTICES = [], PRACTICE_GROUPS = [];
let CLIPS = null;
const PLAYBOOK_DIR = 'playbooks/';
const loadPlaybooks = async () => {
  const get = async p => { const r = await fetch(PLAYBOOK_DIR + p); if (!r.ok) throw new Error(p); return r.json(); };
  const clips = fetch('content/drills/index.json').then(r => r.ok ? r.json() : null).then(x => x?.drills?.length ? new Set(x.drills) : null).catch(() => null);
  const ix = await get('index.json');
  const all = await Promise.all(ix.practices.map(id => Promise.all([get(`${id}/playbook.json`), get(`${id}/drills.json`)])));
  CLIPS = await clips;
  PRACTICE_GROUPS.push(...ix.groups);
  all.forEach(([book, lib]) => { PRACTICES.push(book); DRILLS.push(...lib.drills); });
};
