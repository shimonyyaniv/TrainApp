/*
  Loads the practice libraries: playbooks/index.json, then each practice's playbook.json and drills.json.
  Fills PRACTICES (one entry per practice, in home-page order) and adds every drill to DRILLS.
*/
const PRACTICES = [], PRACTICE_GROUPS = [];
const PLAYBOOK_DIR = 'playbooks/';
const loadPlaybooks = async () => {
  const get = async p => { const r = await fetch(PLAYBOOK_DIR + p); if (!r.ok) throw new Error(p); return r.json(); };
  const ix = await get('index.json');
  const all = await Promise.all(ix.practices.map(id => Promise.all([get(`${id}/playbook.json`), get(`${id}/drills.json`)])));
  PRACTICE_GROUPS.push(...ix.groups);
  all.forEach(([book, lib]) => { PRACTICES.push(book); DRILLS.push(...lib.drills); });
};
