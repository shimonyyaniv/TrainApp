/*
  Drill library. Each drill has:
    id, name, cat        category: warmup | accel | power | reaction | footwork | resisted | gameday
    trains               what it develops: first-step, acceleration, jump, reaction, lateral, speed
    goals                which app goals (skills) it belongs to
    equip                equipment it needs (empty = nothing). Keys are in EQUIPMENT below.
    how                  short steps, in our own words
    levels               3 levels, each { label, sets, work, rest, note }  (work/rest in seconds)
    cue                  optional in-set cue: 'beep' (one random GO), 'beeps' (repeated random GOs),
                         'arrow' (random left/right), 'arrow4' (random forward/back/left/right)
    source               where the drill comes from; keep content/drills/SOURCES.md in step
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
  jumpfx: 'Plyometric training meta-analyses, basketball (2021, 2024, 2026): strongest effect on vertical jump',
  depth: 'NSCA, Essentials of Strength Training and Conditioning (depth jumps and landing progressions)',
  strength: 'NSCA, Essentials of Strength Training and Conditioning (single-leg and isometric work)',
  none: 'No published source recorded yet (see content/drills/SOURCES.md)',
  pregame: 'Common basketball pre-game warm-up routine (dynamic warm-up, ball work, form shooting)',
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
  { id: 'askip', name: 'A-skips', cat: 'warmup', trains: ['acceleration', 'speed'], goals: ['first-step', 'vertical'], equip: [],
    how: ['Drive one knee up to hip height, toes pulled up.', 'Punch the foot down under your hip.', 'Opposite arm drives with the knee.'],
    levels: [
      { label: 'A-march', sets: 2, work: 20, rest: 20 },
      { label: 'A-skip', sets: 2, work: 20, rest: 20 },
      { label: 'Power skip for height', sets: 2, work: 20, rest: 30 }],
    source: SRC.warm },
  { id: 'opener', name: 'Lunge with rotation', cat: 'warmup', trains: ['first-step'], goals: ['first-step', 'defense', 'vertical'], equip: [],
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
  { id: 'boxexplode', name: 'Single-leg box explosion', cat: 'power', trains: ['jump', 'first-step', 'acceleration'], goals: ['first-step', 'vertical'], equip: ['box'],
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
    source: SRC.none },
  { id: 'crossstep', name: 'Crossover step starts', cat: 'footwork', trains: ['first-step', 'lateral'], goals: ['first-step'], equip: ['space'],
    how: ['Stance, feet shoulder width.', 'Turn your hips and cross the far leg over.', 'Sprint 5 m diagonally.'],
    levels: [
      { label: 'Both sides, controlled', sets: 3, work: 15, rest: 40 },
      { label: 'Full speed, alternate sides', sets: 4, work: 12, rest: 45 },
      { label: 'From triple threat with a ball', sets: 5, work: 12, rest: 45 }],
    source: SRC.none },
  { id: 'slidesprint', name: 'Slide to sprint', cat: 'footwork', trains: ['first-step', 'lateral', 'acceleration'], goals: ['first-step', 'defense'], equip: ['space'],
    how: ['Defensive stance.', 'Two quick slides.', 'Open the hips and sprint 5 m.'],
    levels: [
      { label: 'Slide 2, sprint 5 m', sets: 4, work: 12, rest: 40 },
      { label: 'Slide 3, sprint 5 m, both sides', sets: 5, work: 12, rest: 45 },
      { label: 'Slide 4, sprint 10 m', sets: 5, work: 15, rest: 60 }],
    source: SRC.agility },
  /* ---------- no equipment, small room (about 3 m) ---------- */
  { id: 'leanstep', name: 'Lean & 2-step burst', cat: 'accel', trains: ['acceleration', 'first-step'], goals: ['first-step'], equip: [],
    how: ['Stand tall, then lean forward from the ankles.', 'Catch the fall with 2 short, explosive steps.', 'Walk back and repeat. Fits in a small room.'],
    levels: [
      { label: 'From standing', sets: 3, work: 20, rest: 30, note: '4–5 reps per set' },
      { label: 'From your basketball stance', sets: 4, work: 20, rest: 30 },
      { label: 'From triple threat, 3 steps', sets: 4, work: 20, rest: 40 }],
    source: SRC.speed },
  { id: 'squatjump', name: 'Squat jumps', cat: 'power', trains: ['jump', 'first-step'], goals: ['first-step', 'vertical'], equip: [],
    how: ['Feet shoulder width, sit into a half squat.', 'Explode straight up, arms swing high.', 'Land soft, reset, and go again.'],
    levels: [
      { label: 'Pause 2 s at the bottom', sets: 3, work: 20, rest: 40, note: '5 jumps per set' },
      { label: 'Jump, land, jump again', sets: 3, work: 20, rest: 45 },
      { label: 'Fast, minimal ground time', sets: 4, work: 15, rest: 45 }],
    source: SRC.plyo },
  { id: 'linehops', name: 'Line hops', cat: 'power', trains: ['jump', 'lateral', 'first-step'], goals: ['first-step', 'defense'], equip: [],
    how: ['Pick a line on the floor, or imagine one.', 'Hop side to side over it, feet together.', 'Tiny, quick hops on the balls of your feet.'],
    levels: [
      { label: 'Two feet, side to side', sets: 3, work: 15, rest: 30 },
      { label: 'Two feet, side to side and front to back', sets: 3, work: 20, rest: 30 },
      { label: 'One foot, side to side', sets: 4, work: 15, rest: 30, note: 'Switch feet each set' }],
    source: SRC.plyo },
  { id: 'singlehop', name: 'Single-leg hops', cat: 'power', trains: ['jump', 'first-step'], goals: ['first-step', 'vertical'], equip: [],
    how: ['Stand on one leg.', 'Hop forward, land on the same leg and hold 2 s.', 'Knee stays over the toes on every landing.'],
    levels: [
      { label: 'Small hops, stick each one', sets: 3, work: 20, rest: 40, note: '10 s each leg' },
      { label: 'Longer hops, stick each one', sets: 3, work: 20, rest: 40 },
      { label: '3 hops in a row, then hold', sets: 4, work: 20, rest: 45 }],
    source: SRC.plyo },
  { id: 'glutebridge', name: 'Single-leg glute bridge', cat: 'strength', trains: ['first-step', 'acceleration', 'jump'], goals: ['first-step', 'vertical'], equip: [],
    how: ['Lie on your back, one foot flat, the other leg up.', 'Drive through the heel and lift your hips high.', 'Squeeze at the top, lower slowly.'],
    levels: [
      { label: 'Two feet, 2 s squeeze', sets: 2, work: 30, rest: 30 },
      { label: 'One leg, switch each set', sets: 4, work: 25, rest: 25 },
      { label: 'One leg, 5 s hold at the top', sets: 4, work: 30, rest: 25 }],
    source: SRC.strength },
  { id: 'isosplit', name: 'Split squat hold', cat: 'strength', trains: ['first-step', 'acceleration', 'jump'], goals: ['first-step', 'vertical'], equip: [],
    how: ['Long lunge, back knee just off the floor.', 'Chest up, front shin vertical.', 'Hold it. Push the floor away hard.'],
    levels: [
      { label: 'Hold 20 s each side', sets: 2, work: 40, rest: 30 },
      { label: 'Hold 30 s each side, lower', sets: 2, work: 60, rest: 30 },
      { label: 'Slow split squats, 3 s down', sets: 3, work: 40, rest: 30 }],
    source: SRC.strength },
  { id: 'calfraise', name: 'Single-leg calf raises', cat: 'strength', trains: ['first-step', 'jump'], goals: ['first-step', 'vertical'], equip: [],
    how: ['Stand on one leg, lightly touching a wall or door for balance.', 'Rise as high as you can on the ball of the foot.', 'Lower slowly.'],
    levels: [
      { label: 'Two feet, slow', sets: 2, work: 30, rest: 20 },
      { label: 'One leg, switch each set', sets: 4, work: 25, rest: 20 },
      { label: 'One leg, fast up, 3 s down', sets: 4, work: 30, rest: 20 }],
    source: SRC.strength },
  { id: 'reactstep', name: 'Reaction first step', cat: 'reaction', trains: ['reaction', 'first-step'], goals: ['first-step'], equip: [], cue: 'beeps',
    how: ['Get in your stance and stay ready.', 'Every time the phone beeps, explode 2 steps forward.', 'Back to your spot, wait for the next beep.'],
    levels: [
      { label: 'From your stance', sets: 3, work: 20, rest: 40 },
      { label: 'From triple threat', sets: 4, work: 20, rest: 40 },
      { label: 'Faster beeps', sets: 4, work: 25, rest: 40 }],
    source: SRC.agility },
  { id: 'fourway', name: 'Four-way reaction', cat: 'reaction', trains: ['reaction', 'first-step', 'lateral'], goals: ['first-step', 'defense'], equip: [], cue: 'arrow4',
    how: ['Stance facing the phone.', 'An arrow shows forward, back, left or right.', 'Explode 2 steps that way, then back to the middle.'],
    levels: [
      { label: 'Forward, left, right', sets: 3, work: 20, rest: 40 },
      { label: 'All four directions', sets: 4, work: 20, rest: 40 },
      { label: 'All four, faster arrows', sets: 4, work: 25, rest: 40 }],
    source: SRC.agility },
  { id: 'shadowjab', name: 'Shadow jab & go', cat: 'footwork', trains: ['first-step'], goals: ['first-step'], equip: [],
    how: ['Triple threat, hands where the ball would be.', 'Jab, then push off into a long, low first step.', 'Two steps, reset. Alternate sides.'],
    levels: [
      { label: 'Slow, perfect form', sets: 3, work: 20, rest: 30 },
      { label: 'Full speed jab & go', sets: 4, work: 20, rest: 35 },
      { label: 'Jab, cross-over step, go', sets: 4, work: 20, rest: 35 }],
    source: SRC.steps },
  { id: 'fastfeet', name: 'Fast feet to first step', cat: 'footwork', trains: ['first-step', 'reaction'], goals: ['first-step', 'defense'], equip: [], cue: 'beeps',
    how: ['Stance, chop your feet as fast as you can.', 'On the beep, explode one big first step.', 'Back to fast feet straight away.'],
    levels: [
      { label: 'Fast feet, step forward', sets: 3, work: 20, rest: 40 },
      { label: 'Step forward or sideways, you choose', sets: 3, work: 25, rest: 40 },
      { label: 'Faster beeps', sets: 4, work: 25, rest: 40 }],
    source: SRC.agility },
  { id: 'dropstep', name: 'Drop step & recover', cat: 'footwork', trains: ['lateral', 'first-step'], goals: ['first-step', 'defense'], equip: [],
    how: ['Defensive stance.', 'Swing one foot back and open the hips (drop step).', 'Two quick slides, then back to the middle. Alternate sides.'],
    levels: [
      { label: 'Controlled', sets: 3, work: 20, rest: 30 },
      { label: 'Quick, stay low', sets: 3, work: 20, rest: 30 },
      { label: 'Drop step into a 2-step sprint', sets: 4, work: 20, rest: 35 }],
    source: SRC.agility },
  /* ---------- Jump High ---------- */
  { id: 'snapdown', name: 'Snap-downs', cat: 'warmup', trains: ['jump'], goals: ['vertical'], equip: [],
    how: ['Rise up on your toes, arms high.', 'Snap your arms down and drop fast into a quarter squat.', 'Stick it: chest up, knees over toes. This teaches landing.'],
    levels: [
      { label: 'Slow and controlled', sets: 2, work: 20, rest: 20 },
      { label: 'Fast snap, stick 2 s', sets: 2, work: 20, rest: 20 },
      { label: 'Snap-down into a jump', sets: 2, work: 20, rest: 30 }],
    source: SRC.depth },
  { id: 'legswing', name: 'Leg swings', cat: 'warmup', trains: ['jump', 'speed'], goals: ['vertical', 'first-step'], equip: [],
    how: ['Hold a wall or door frame for balance.', 'Swing one leg forward and back, getting higher each time.', 'Then side to side across your body.'],
    levels: [
      { label: 'Forward and back', sets: 2, work: 30, rest: 10, note: '15 s each leg' },
      { label: 'Forward/back and side to side', sets: 2, work: 40, rest: 10 },
      { label: 'Big, fast swings', sets: 2, work: 40, rest: 10 }],
    source: SRC.warm },
  { id: 'cmj', name: 'Max countermovement jumps', cat: 'power', trains: ['jump'], goals: ['vertical'], equip: [],
    how: ['Feet hip width.', 'Quick dip, big arm swing, jump as high as you can.', 'Land soft, reset fully. Every rep is a max effort.'],
    levels: [
      { label: '3 max jumps, full reset', sets: 3, work: 15, rest: 60 },
      { label: '5 max jumps, full reset', sets: 3, work: 20, rest: 75 },
      { label: '3 jumps, minimal ground time', sets: 4, work: 15, rest: 75 }],
    source: SRC.jumpfx },
  { id: 'tuck', name: 'Tuck jumps', cat: 'power', trains: ['jump'], goals: ['vertical'], equip: [],
    how: ['Jump straight up.', 'Pull your knees up to your chest at the top.', 'Land soft on the balls of your feet and go again.'],
    levels: [
      { label: 'Single tuck, stick the landing', sets: 3, work: 15, rest: 45 },
      { label: 'Continuous tucks', sets: 3, work: 15, rest: 45 },
      { label: 'Continuous, highest knees', sets: 4, work: 15, rest: 60 }],
    source: SRC.plyo },
  { id: 'approach', name: 'Approach jumps', cat: 'power', trains: ['jump'], goals: ['vertical'], equip: ['space'],
    how: ['Take 3 steps, the last two quick (right-left or left-right).', 'Plant both feet, arms swing back.', 'Explode up and reach as high as you can.'],
    levels: [
      { label: '1-step approach', sets: 3, work: 15, rest: 45 },
      { label: '3-step approach', sets: 4, work: 15, rest: 60 },
      { label: '3-step approach, reach for the rim', sets: 5, work: 15, rest: 60, note: 'Use a hoop if you have one' }],
    source: SRC.jumpfx },
  { id: 'onefoot', name: 'One-foot take-offs', cat: 'power', trains: ['jump'], goals: ['vertical'], equip: ['space'],
    how: ['Like a layup: 2–3 steps in.', 'Take off from one foot, drive the other knee up hard.', 'Reach high. Switch take-off foot each set.'],
    levels: [
      { label: 'Walk-in, knee drive', sets: 3, work: 20, rest: 40 },
      { label: '3-step run-up', sets: 4, work: 20, rest: 45 },
      { label: 'Full run-up, max height', sets: 4, work: 20, rest: 60 }],
    source: SRC.jumpfx },
  { id: 'boxjump', name: 'Box jumps', cat: 'power', trains: ['jump'], goals: ['vertical'], equip: ['box'],
    how: ['Stand a foot from the box.', 'Dip, swing your arms and jump up onto it.', 'Land soft and tall. Step down, never jump down.'],
    levels: [
      { label: 'Low box, stick it', sets: 3, work: 15, rest: 45, note: '3 jumps per set' },
      { label: 'Higher box', sets: 4, work: 15, rest: 60 },
      { label: 'From a half-kneeling start', sets: 4, work: 15, rest: 60 }],
    source: SRC.depth },
  { id: 'depth', name: 'Drop jumps', cat: 'power', trains: ['jump'], goals: ['vertical'], equip: ['box'],
    how: ['Stand on a low box (knee height or lower).', 'Step off, land on both feet.', 'Level 2+: bounce straight up the moment you land.'],
    levels: [
      { label: 'Drop and stick the landing', sets: 3, work: 15, rest: 45 },
      { label: 'Drop and jump up', sets: 3, work: 15, rest: 60, note: '3 reps per set' },
      { label: 'Drop and max jump, fastest contact', sets: 4, work: 15, rest: 75 }],
    source: SRC.depth },
  { id: 'rimtouch', name: 'Repeated rim touches', cat: 'power', trains: ['jump'], goals: ['vertical'], equip: ['hoop'],
    how: ['Stand under the rim (or the net, or the backboard).', 'Jump and touch as high as you can.', 'Land and go straight back up.'],
    levels: [
      { label: 'Touch the net, reset each time', sets: 3, work: 15, rest: 45 },
      { label: 'Continuous touches', sets: 3, work: 20, rest: 60 },
      { label: 'Alternate hands, continuous', sets: 4, work: 20, rest: 60 }],
    source: SRC.plyo },
  { id: 'bulgarian', name: 'Bulgarian split squats', cat: 'strength', trains: ['jump', 'first-step'], goals: ['vertical', 'first-step'], equip: ['box'],
    how: ['Back foot up on a bench or box behind you.', 'Lower until the front thigh is about level.', 'Drive up through the front heel.'],
    levels: [
      { label: 'Slow, 3 s down', sets: 2, work: 40, rest: 30, note: '20 s each leg' },
      { label: 'Deeper, 3 s down', sets: 3, work: 40, rest: 30 },
      { label: 'Explode up each rep', sets: 3, work: 40, rest: 40 }],
    source: SRC.strength },
  { id: 'wallsit', name: 'Wall sit', cat: 'strength', trains: ['jump'], goals: ['vertical'], equip: ['wall'],
    how: ['Back against the wall, slide down until knees are bent about 90°.', 'Feet flat, knees over ankles.', 'Hold. Push your back into the wall.'],
    levels: [
      { label: 'Hold 30 s', sets: 2, work: 30, rest: 30 },
      { label: 'Hold 45 s', sets: 2, work: 45, rest: 30 },
      { label: 'Single leg, 20 s each', sets: 3, work: 40, rest: 30 }],
    source: SRC.strength },
  /* ---------- game day warm-up (cat 'gameday', one level, never used in skill sessions) ---------- */
  { id: 'gd-buildup', name: 'Build-up runs', cat: 'gameday', trains: ['acceleration', 'speed'], goals: [], equip: [],
    how: ['Jog the first few steps, then build to about 80% speed.', 'Stay tall and relaxed, arms driving.', 'Walk back and go again, a little faster each time.'],
    levels: [{ label: 'Build to 80%', sets: 3, work: 8, rest: 20 }], source: SRC.pregame },
  { id: 'gd-stance', name: 'Stance starts', cat: 'gameday', trains: ['first-step'], goals: [], equip: [],
    how: ['Get in your triple-threat stance.', 'On GO, explode for 3 hard steps.', 'Walk back. Alternate the first foot each time.'],
    levels: [{ label: '3 hard steps', sets: 4, work: 5, rest: 15 }], cue: 'beep', source: SRC.pregame },
  { id: 'gd-closeout', name: 'Closeouts', cat: 'gameday', trains: ['lateral'], goals: [], equip: [],
    how: ['Sprint 3 steps toward an imaginary shooter.', 'Chop your feet, hands high, stay balanced.', 'Slide back and repeat.'],
    levels: [{ label: 'Sprint, chop, slide', sets: 2, work: 20, rest: 20 }], source: SRC.pregame },
  { id: 'gd-pound', name: 'Pound dribbles', cat: 'gameday', trains: ['handles'], goals: [], equip: ['ball'],
    how: ['Low stance, eyes up.', 'Pound the ball hard at knee height.', 'Right hand, left hand, then switch hands every 5.'],
    levels: [{ label: 'Right, left, switch', sets: 3, work: 20, rest: 10 }], source: SRC.pregame },
  { id: 'gd-combo', name: 'Combo moves', cat: 'gameday', trains: ['handles'], goals: [], equip: ['ball'],
    how: ['Crossover, between the legs, behind the back.', 'Walk forward slowly while you go through them.', 'Clean and controlled, not fast yet.'],
    levels: [{ label: 'Walking combos', sets: 2, work: 30, rest: 15 }], source: SRC.pregame },
  { id: 'gd-mikan', name: 'Mikan drill', cat: 'gameday', trains: ['finishing'], goals: [], equip: ['ball', 'hoop'],
    how: ['Stand under the rim.', 'Right-hand layup off the glass, catch it, step across, left-hand layup.', 'Keep the ball high, never bring it down.'],
    levels: [{ label: 'Both hands', sets: 2, work: 30, rest: 15 }], source: SRC.pregame },
  { id: 'gd-layups', name: 'Layup lines', cat: 'gameday', trains: ['finishing'], goals: [], equip: ['ball', 'hoop'],
    how: ['Two dribbles from the wing, finish with the outside hand.', 'Right side, then left side.', 'Easy pace, focus on footwork.'],
    levels: [{ label: 'Both sides', sets: 2, work: 30, rest: 15 }], source: SRC.pregame },
  { id: 'gd-form', name: 'Form shooting', cat: 'gameday', trains: ['shooting'], goals: [], equip: ['ball', 'hoop'],
    how: ['Start one step from the rim, one hand only.', 'Elbow under the ball, hold your follow-through.', 'Make 3, then take a step back.'],
    levels: [{ label: 'Close range, one hand', sets: 2, work: 45, rest: 15 }], source: SRC.pregame },
  { id: 'gd-spot', name: 'Spot-up shots', cat: 'gameday', trains: ['shooting'], goals: [], equip: ['ball', 'hoop'],
    how: ['Pick 5 spots around the key.', 'Catch, square up, shoot. Rebound and move to the next spot.', 'Game-speed feet, relaxed shot.'],
    levels: [{ label: '5 spots', sets: 2, work: 45, rest: 15 }], source: SRC.pregame },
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
