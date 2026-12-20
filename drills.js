/*
  Drill library. Each drill has:
    id, name, cat        category: warmup | accel | power | reaction | footwork | resisted
    trains               what it develops: first-step, acceleration, jump, reaction, lateral, speed
    goals                which app goals (skills) it belongs to
    equip                equipment it needs (empty = nothing). Keys are in EQUIPMENT below.
    how                  short steps, in our own words
    levels               3 levels, each { label, sets, work, rest, note }  (work/rest in seconds)
    cue                  optional in-set cue the app gives: 'beep' (random GO) or 'arrow' (random left/right)
    source               where the drill comes from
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
];

const PLACES = [
  { id: 'home', name: 'Home', desc: 'Small room, a wall', equip: ['wall'] },
  { id: 'outside', name: 'Outside', desc: 'Driveway, park or street', equip: ['space', 'wall', 'hill'] },
  { id: 'court', name: 'Court', desc: 'Ball, hoop, room to run', equip: ['space', 'wall', 'ball', 'cones', 'hoop'] },
  { id: 'gym', name: 'Gym', desc: 'Everything', equip: EQUIPMENT.map(e => e.id) },
];

const SRC = {
  speed: 'NSCA, Developing Speed (ed. I. Jeffreys)',
  agility: 'NSCA, Developing Agility and Quickness, 2nd ed. (ed. J. Dawes)',
  football: 'NSCA Kinetic Select: Football-Specific Speed Drills',
  plyo: 'Plyometric training meta-analysis, youth basketball (Frontiers in Physiology, 2024)',
  resisted: 'Resisted sprint training meta-analyses (Sports Medicine Open 2024; Frontiers in Physiology 2025)',
  steps: 'Initial step patterns for multidirectional acceleration (Journal of Human Kinetics)',
  warm: 'Standard dynamic warm-up (NSCA)',
};

const DRILLS = [
  /* ---------- warm-up ---------- */
  { id: 'pogo', name: 'Pogo hops', cat: 'warmup', trains: ['jump', 'first-step'], goals: ['first-step', 'vertical'], equip: [],
    how: ['Stand tall, arms relaxed.', 'Bounce off the balls of your feet, knees almost straight.', 'Short, quick contacts, like the floor is hot.'],
    levels: [
      { label: 'Two feet in place', sets: 2, work: 15, rest: 20 },
      { label: 'Two feet, forward and back', sets: 2, work: 20, rest: 20 },
      { label: 'One foot at a time', sets: 2, work: 20, rest: 20, note: '10 s each foot' }],
    source: SRC.plyo },
  { id: 'askip', name: 'A-skips', cat: 'warmup', trains: ['acceleration', 'speed'], goals: ['first-step'], equip: [],
    how: ['Drive one knee up to hip height, toes pulled up.', 'Punch the foot down under your hip.', 'Opposite arm drives with the knee.'],
    levels: [
      { label: 'A-march', sets: 2, work: 20, rest: 20 },
      { label: 'A-skip', sets: 2, work: 20, rest: 20 },
      { label: 'Power skip for height', sets: 2, work: 20, rest: 30 }],
    source: SRC.warm },
  { id: 'opener', name: 'Lunge with rotation', cat: 'warmup', trains: ['first-step'], goals: ['first-step', 'defense'], equip: [],
    how: ['Step into a long lunge.', 'Put the same-side elbow down to the inside of the front foot.', 'Rotate and reach that arm to the sky, then step through.'],
    levels: [
      { label: 'Slow and controlled', sets: 1, work: 45, rest: 15 },
      { label: 'Add a hamstring reach', sets: 1, work: 50, rest: 15 },
      { label: 'Flowing, both sides', sets: 2, work: 30, rest: 10 }],
    source: SRC.warm },
  { id: 'slidewarm', name: 'Defensive slides', cat: 'warmup', trains: ['lateral'], goals: ['first-step', 'defense'], equip: [],
    how: ['Low stance, feet wide, chest up.', 'Push off the trail foot, never click your heels.', 'Change direction every few steps.'],
    levels: [
      { label: 'Easy pace', sets: 2, work: 20, rest: 20 },
      { label: 'Quick, stay low', sets: 2, work: 20, rest: 20 },
      { label: 'Explosive pushes', sets: 3, work: 15, rest: 20 }],
    source: SRC.warm },

  /* ---------- acceleration ---------- */
  { id: 'wall', name: 'Wall drill', cat: 'accel', trains: ['acceleration', 'first-step'], goals: ['first-step'], equip: ['wall'],
    how: ['Hands on the wall, body leaning about 45°, straight line from head to heel.', 'Drive one knee up, toes pulled up.', 'Punch it back down and switch legs fast.'],
    levels: [
      { label: 'One switch, hold', sets: 3, work: 15, rest: 30, note: 'Slow and perfect' },
      { label: 'Three fast switches', sets: 3, work: 15, rest: 40 },
      { label: 'Fast switches for 5 seconds', sets: 4, work: 10, rest: 40 }],
    source: SRC.speed },
  { id: 'fall', name: 'Falling starts', cat: 'accel', trains: ['acceleration', 'first-step'], goals: ['first-step'], equip: ['space'],
    how: ['Stand tall, then lean forward from the ankles.', 'When you are about to fall, sprint out 5 m.', 'First steps short and powerful, push the ground back.'],
    levels: [
      { label: 'From standing tall', sets: 4, work: 10, rest: 45 },
      { label: 'From your basketball stance', sets: 5, work: 10, rest: 45 },
      { label: 'From triple threat, sprint 10 m', sets: 5, work: 12, rest: 60 }],
    source: SRC.speed },
  { id: 'fourstep', name: 'Four step drill', cat: 'accel', trains: ['acceleration', 'first-step'], goals: ['first-step'], equip: ['cones', 'space'],
    how: ['Lay 5 markers: gaps of about 75, 100, 125 and 150 cm.', 'Run through, one step in each gap.', 'Big arm drive, lean forward.'],
    levels: [
      { label: 'Quarter speed', sets: 3, work: 10, rest: 30 },
      { label: 'Half speed', sets: 4, work: 10, rest: 40 },
      { label: 'Full speed, then sprint 5 m more', sets: 5, work: 10, rest: 60 }],
    source: SRC.speed },
  { id: 'incline', name: 'Hill sprints', cat: 'accel', trains: ['acceleration', 'first-step'], goals: ['first-step'], equip: ['hill'],
    how: ['Pick a gentle slope.', 'Sprint up 10 m, driving the knees.', 'Walk back down slowly. That is your rest.'],
    levels: [
      { label: '10 m, 3 reps', sets: 3, work: 10, rest: 60 },
      { label: '15 m, 4 reps', sets: 4, work: 12, rest: 60 },
      { label: '20 m, 5 reps', sets: 5, work: 15, rest: 75 }],
    source: SRC.speed },
  { id: 'kneelstart', name: 'Half-kneeling starts', cat: 'accel', trains: ['acceleration', 'first-step'], goals: ['first-step'], equip: ['space'],
    how: ['Kneel on one knee, front foot flat.', 'Explode up and forward, sprint 5 m.', 'Switch the front leg every rep.'],
    levels: [
      { label: 'Sprint 5 m', sets: 4, work: 10, rest: 45 },
      { label: 'Sprint 5 m, alternate legs', sets: 6, work: 10, rest: 45 },
      { label: 'From push-up position, sprint 10 m', sets: 5, work: 12, rest: 60 }],
    source: SRC.speed },
  { id: 'climber', name: 'Mountain climbers', cat: 'accel', trains: ['acceleration'], goals: ['first-step'], equip: [],
    how: ['Push-up position, hands under shoulders.', 'Drive one knee to the chest, then switch.', 'Keep hips low and back flat.'],
    levels: [
      { label: 'Controlled', sets: 3, work: 20, rest: 30 },
      { label: 'Fast', sets: 3, work: 20, rest: 30 },
      { label: 'Fast, sprint posture', sets: 4, work: 20, rest: 30 }],
    source: SRC.football },

  /* ---------- resisted ---------- */
  { id: 'bandstart', name: 'Band-resisted starts', cat: 'resisted', trains: ['acceleration', 'first-step'], goals: ['first-step'], equip: ['band', 'space'],
    how: ['Band around your waist, anchored or held by a partner behind you.', 'Lean into the band.', 'Drive forward with short, powerful steps.'],
    levels: [
      { label: 'Resisted march', sets: 3, work: 15, rest: 40 },
      { label: 'Resisted sprint 5 m', sets: 4, work: 10, rest: 60 },
      { label: 'Resisted 5 m, then free sprint 5 m', sets: 5, work: 12, rest: 75 }],
    source: SRC.resisted },

  /* ---------- power (plyometrics) ---------- */
  { id: 'broad', name: 'Broad jumps', cat: 'power', trains: ['jump', 'first-step'], goals: ['first-step', 'vertical'], equip: [],
    how: ['Swing the arms back and sit the hips back.', 'Jump as far forward as you can.', 'Land soft on both feet and hold.'],
    levels: [
      { label: 'Single jump, stick it', sets: 3, work: 15, rest: 45, note: '3 jumps per set' },
      { label: '3 jumps in a row', sets: 3, work: 15, rest: 60 },
      { label: 'Broad jump into a 5 m sprint', sets: 4, work: 15, rest: 60 }],
    source: SRC.plyo },
  { id: 'skater', name: 'Skater bounds', cat: 'power', trains: ['jump', 'lateral', 'first-step'], goals: ['first-step', 'defense'], equip: [],
    how: ['Stand on one leg.', 'Push sideways to land on the other leg.', 'Land soft, knee over toes.'],
    levels: [
      { label: 'Stick each landing 2 s', sets: 3, work: 20, rest: 40 },
      { label: 'Continuous bounds', sets: 3, work: 20, rest: 40 },
      { label: 'Bound, then first step and sprint 5 m', sets: 4, work: 15, rest: 60 }],
    source: SRC.plyo },
  { id: 'splitjump', name: 'Split-squat jumps', cat: 'power', trains: ['jump'], goals: ['first-step', 'vertical'], equip: [],
    how: ['Lunge position, front knee over the ankle.', 'Jump up and switch legs in the air.', 'Land back in a lunge.'],
    levels: [
      { label: 'Hold the lunge low', sets: 3, work: 20, rest: 30 },
      { label: 'Jump and switch, pause each landing', sets: 3, work: 20, rest: 40 },
      { label: 'Continuous fast switches', sets: 3, work: 20, rest: 45 }],
    source: SRC.plyo },
  { id: 'boxexplode', name: 'Single-leg box explosion', cat: 'power', trains: ['jump', 'first-step', 'acceleration'], goals: ['first-step'], equip: ['box'],
    how: ['One foot on the box, the other on the floor.', 'Drive through the box foot and explode up.', 'Land with the same foot on the box.'],
    levels: [
      { label: 'Step-up and knee drive', sets: 3, work: 20, rest: 40, note: '10 s each leg' },
      { label: 'Explode up, switch legs each set', sets: 4, work: 20, rest: 45 },
      { label: 'Explode, land, sprint 5 m', sets: 4, work: 20, rest: 60 }],
    source: SRC.football },

  /* ---------- reaction ---------- */
  { id: 'beepstart', name: 'Beep starts', cat: 'reaction', trains: ['reaction', 'first-step'], goals: ['first-step'], equip: ['space'], cue: 'beep',
    how: ['Get in your stance and wait.', 'The phone beeps GO at a random moment.', 'Explode out 5 m.'],
    levels: [
      { label: 'From your stance', sets: 4, work: 10, rest: 40 },
      { label: 'From triple threat', sets: 5, work: 10, rest: 40 },
      { label: 'From triple threat with a ball', sets: 5, work: 10, rest: 40 }],
    source: SRC.agility },
  { id: 'arrowstart', name: 'Arrow starts', cat: 'reaction', trains: ['reaction', 'first-step', 'lateral'], goals: ['first-step', 'defense'], equip: [], cue: 'arrow',
    how: ['Stance facing the phone.', 'An arrow flashes left or right.', 'First step that way, 3 fast steps, back to the start.'],
    levels: [
      { label: 'Left or right', sets: 3, work: 20, rest: 40 },
      { label: 'Faster arrows', sets: 4, work: 20, rest: 40 },
      { label: 'Arrows, then sprint 5 m', sets: 4, work: 20, rest: 60 }],
    source: SRC.agility },

  /* ---------- basketball footwork ---------- */
  { id: 'jabgo', name: 'Jab step & go', cat: 'footwork', trains: ['first-step'], goals: ['first-step'], equip: ['ball'],
    how: ['Triple threat.', 'Short jab with the lead foot, then push off it the same way.', 'Low, long first step, ball out in front.'],
    levels: [
      { label: 'Walk-through, perfect form', sets: 3, work: 20, rest: 30 },
      { label: 'Full speed, 2 dribbles', sets: 4, work: 15, rest: 40 },
      { label: 'Full speed to a layup', sets: 5, work: 15, rest: 45, note: 'Use a hoop if you have one' }],
    source: SRC.steps },
  { id: 'rip', name: 'Rip-through first step', cat: 'footwork', trains: ['first-step'], goals: ['first-step'], equip: ['ball'],
    how: ['Triple threat, ball on your hip.', 'Rip the ball low across your knees.', 'Cross-step past the defender, ball stays low.'],
    levels: [
      { label: 'Walk-through both sides', sets: 3, work: 20, rest: 30 },
      { label: 'Full speed, 2 dribbles', sets: 4, work: 15, rest: 40 },
      { label: 'Full speed to a layup', sets: 5, work: 15, rest: 45 }],
    source: SRC.steps },
  { id: 'crossstep', name: 'Crossover step starts', cat: 'footwork', trains: ['first-step', 'lateral'], goals: ['first-step'], equip: ['space'],
    how: ['Stance, feet shoulder width.', 'Turn your hips and cross the far leg over.', 'Sprint 5 m diagonally.'],
    levels: [
      { label: 'Both sides, controlled', sets: 3, work: 15, rest: 40 },
      { label: 'Full speed, alternate sides', sets: 4, work: 12, rest: 45 },
      { label: 'From triple threat with a ball', sets: 5, work: 12, rest: 45 }],
    source: SRC.steps },
  { id: 'slidesprint', name: 'Slide to sprint', cat: 'footwork', trains: ['first-step', 'lateral', 'acceleration'], goals: ['first-step', 'defense'], equip: ['space'],
    how: ['Defensive stance.', 'Two quick slides.', 'Open the hips and sprint 5 m.'],
    levels: [
      { label: 'Slide 2, sprint 5 m', sets: 4, work: 12, rest: 40 },
      { label: 'Slide 3, sprint 5 m, both sides', sets: 5, work: 12, rest: 45 },
      { label: 'Slide 4, sprint 10 m', sets: 5, work: 15, rest: 60 }],
    source: SRC.agility },
];
