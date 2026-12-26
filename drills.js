/*
  Equipment, places, game-day drills and sports.
  Every other drill lives in its practice's library: playbooks/<practice>/drills.json.
  playbooks.js loads those into DRILLS when the app starts, so the rest of the app reads one list.
  The fields of a drill and all its tags are explained in playbooks/README.md.
*/
const EQUIPMENT = [
  { id: 'space', name: 'Room to sprint 10 m', short: 'Space' },
  { id: 'wall', name: 'A wall', short: 'Wall' },
  { id: 'ball', name: 'Basketball', short: 'Ball' },
  { id: 'cones', name: 'Cones or markers', short: 'Cones' },
  { id: 'band', name: 'Resistance band + anchor or partner', short: 'Band' },
  { id: 'box', name: 'Box or sturdy bench', short: 'Box' },
  { id: 'hill', name: 'Small hill or ramp', short: 'Hill' },
  { id: 'hoop', name: 'Basketball hoop', short: 'Hoop' },
  { id: 'court', name: 'Full court', short: 'Full court' },
  { id: 'partner', name: 'A partner', short: 'Partner' },
  { id: 'weights', name: 'Dumbbells or kettlebell', short: 'Dumbbells' },
  { id: 'barbell', name: 'Barbell or trap bar, and a coach', short: 'Barbell' },
  { id: 'pullbar', name: 'Pull-up bar', short: 'Pull-up bar' },
  { id: 'medball', name: 'Medicine ball', short: 'Med ball' },
  { id: 'rope', name: 'Jump rope', short: 'Rope' },
  { id: 'ladder', name: 'Agility ladder', short: 'Ladder' },
  { id: 'roller', name: 'Foam roller', short: 'Roller' },
  { id: 'bike', name: 'Exercise bike', short: 'Bike' },
];

const PLACES = [
  { id: 'home', name: 'Home', desc: 'Small room, a wall', equip: ['wall'] },
  { id: 'outside', name: 'Outside', desc: 'Driveway, park or street', equip: ['space', 'wall', 'hill'] },
  { id: 'court', name: 'Court', desc: 'Ball, hoop, room to run', equip: ['space', 'wall', 'ball', 'cones', 'hoop', 'court'] },
  { id: 'gym', name: 'Gym', desc: 'Weights, court, everything', equip: EQUIPMENT.map(e => e.id).filter(id => !['partner', 'barbell'].includes(id)) },
];

const PREGAME = 'Common basketball pre-game warm-up routine (dynamic warm-up, ball work, form shooting)';

const DRILLS = [
  /* ---------- game day warm-up (cat 'gameday', one level, never used in skill sessions) ---------- */
  { id: 'gd-buildup', name: 'Build-up runs', cat: 'gameday', trains: ['acceleration', 'speed'], goals: [], equip: [],
    how: ['Jog the first few steps, then build to about 80% speed.', 'Stay tall and relaxed, arms driving.', 'Walk back and go again, a little faster each time.'],
    levels: [{ label: 'Build to 80%', sets: 3, work: 8, rest: 20 }], source: PREGAME },
  { id: 'gd-stance', name: 'Stance starts', cat: 'gameday', trains: ['first-step'], goals: [], equip: [],
    how: ['Get in your triple-threat stance.', 'On GO, explode for 3 hard steps.', 'Walk back. Alternate the first foot each time.'],
    levels: [{ label: '3 hard steps', sets: 4, work: 5, rest: 15 }], cue: 'beep', source: PREGAME },
  { id: 'gd-closeout', name: 'Closeouts', cat: 'gameday', trains: ['lateral'], goals: [], equip: [],
    how: ['Sprint 3 steps toward an imaginary shooter.', 'Chop your feet, hands high, stay balanced.', 'Slide back and repeat.'],
    levels: [{ label: 'Sprint, chop, slide', sets: 2, work: 20, rest: 20 }], source: PREGAME },
  { id: 'gd-pound', name: 'Pound dribbles', cat: 'gameday', trains: ['handles'], goals: [], equip: ['ball'],
    how: ['Low stance, eyes up.', 'Pound the ball hard at knee height.', 'Right hand, left hand, then switch hands every 5.'],
    levels: [{ label: 'Right, left, switch', sets: 3, work: 20, rest: 10 }], source: PREGAME },
  { id: 'gd-combo', name: 'Combo moves', cat: 'gameday', trains: ['handles'], goals: [], equip: ['ball'],
    how: ['Crossover, between the legs, behind the back.', 'Walk forward slowly while you go through them.', 'Clean and controlled, not fast yet.'],
    levels: [{ label: 'Walking combos', sets: 2, work: 30, rest: 15 }], source: PREGAME },
  { id: 'gd-mikan', name: 'Mikan drill', cat: 'gameday', trains: ['finishing'], goals: [], equip: ['ball', 'hoop'],
    how: ['Stand under the rim.', 'Right-hand layup off the glass, catch it, step across, left-hand layup.', 'Keep the ball high, never bring it down.'],
    levels: [{ label: 'Both hands', sets: 2, work: 30, rest: 15 }], source: PREGAME },
  { id: 'gd-layups', name: 'Layup lines', cat: 'gameday', trains: ['finishing'], goals: [], equip: ['ball', 'hoop'],
    how: ['Two dribbles from the wing, finish with the outside hand.', 'Right side, then left side.', 'Easy pace, focus on footwork.'],
    levels: [{ label: 'Both sides', sets: 2, work: 30, rest: 15 }], source: PREGAME },
  { id: 'gd-form', name: 'Form shooting', cat: 'gameday', trains: ['shooting'], goals: [], equip: ['ball', 'hoop'],
    how: ['Start one step from the rim, one hand only.', 'Elbow under the ball, hold your follow-through.', 'Make 3, then take a step back.'],
    levels: [{ label: 'Close range, one hand', sets: 2, work: 45, rest: 15 }], source: PREGAME },
  { id: 'gd-spot', name: 'Spot-up shots', cat: 'gameday', trains: ['shooting'], goals: [], equip: ['ball', 'hoop'],
    how: ['Pick 5 spots around the key.', 'Catch, square up, shoot. Rebound and move to the next spot.', 'Game-speed feet, relaxed shot.'],
    levels: [{ label: '5 spots', sets: 2, work: 45, rest: 15 }], source: PREGAME },
];

/*
  Sports. Everything sport-specific that isn't a drill lives here, so a new sport brings its own block.
    gameDay.aspects   the parts of the game a game day warm-up must touch, in order; each lists the drill
                      choices for that part (the first one is the default)
    tiers             the level names, lowest first. Each skill in app.js gives one bar (threshold) per tier.
*/
const SPORTS = {
  basketball: {
    name: 'Basketball',
    gameDay: {
      aspects: [
        { id: 'move', name: 'Move', desc: 'Loosen hips and legs', drills: ['legswing', 'opener', 'askip'] },
        { id: 'spring', name: 'Spring', desc: 'Wake up your legs', drills: ['pogo', 'snapdown'] },
        { id: 'defense', name: 'Defense', desc: 'Slides and closeouts', drills: ['slidewarm', 'gd-closeout'] },
        { id: 'burst', name: 'Burst', desc: 'First-step speed', drills: ['gd-stance', 'gd-buildup'] },
        { id: 'handles', name: 'Handles', desc: 'Get a feel for the ball', drills: ['gd-pound', 'gd-combo'] },
        { id: 'finish', name: 'Finishing', desc: 'Touch around the rim', drills: ['gd-mikan', 'gd-layups'] },
        { id: 'shoot', name: 'Shooting', desc: 'Find your stroke', drills: ['gd-form', 'gd-spot'] },
      ],
    },
    tiers: ['Rookie', 'Middle school', 'JV', 'Varsity', 'College D1', 'G League', 'NBA'],
  },
};
