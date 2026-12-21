/*
  Drill pictograms. One small inline SVG per drill, built from a stick-figure pose plus a few props.
  The figure uses currentColor (lime on cards, dark in the lime work phase); props and motion marks
  use the .dm class, which is currentColor at lower opacity. No images, so it all works offline.

  A pose is 22 numbers on a 44×44 grid, ground at y = 41:
    head x,y · shoulder x,y · hip x,y · knee1 x,y · foot1 x,y · knee2 x,y · foot2 x,y ·
    elbow1 x,y · hand1 x,y · elbow2 x,y · hand2 x,y
*/
const POSES = {
  stand:    [22,7, 22,13, 22,25, 20,33, 19,41, 24,33, 25,41, 18,19, 17,25, 26,19, 27,25],
  toes:     [22,5, 22,11, 22,23, 21,31, 21,38, 24,30, 27,33, 18,6, 17,1, 26,6, 27,1],
  hop:      [22,5, 22,11, 22,23, 20,30, 20,37, 24,30, 24,37, 17,16, 15,21, 27,16, 29,21],
  stance:   [22,11, 22,17, 22,27, 15,32, 12,41, 29,32, 32,41, 16,21, 12,25, 28,21, 32,25],
  ready:    [25,11, 23,16, 17,26, 23,31, 22,41, 14,33, 11,41, 26,22, 29,26, 19,22, 22,26],
  sprint:   [29,8, 27,13, 20,24, 28,25, 27,33, 15,31, 9,38, 31,18, 35,15, 21,18, 17,22],
  lean:     [31,11, 28,15, 17,26, 24,26, 22,34, 12,33, 8,41, 33,14, 37,12, 33,17, 37,15],
  fall:     [31,9, 29,14, 22,25, 20,33, 17,41, 22,33, 18,41, 27,20, 26,26, 29,20, 28,26],
  kneel:    [22,13, 22,19, 20,29, 28,30, 28,41, 17,41, 8,41, 26,23, 29,28, 17,23, 14,28],
  lunge:    [22,7, 22,13, 21,25, 29,30, 29,41, 16,36, 9,39, 20,19, 20,25, 23,19, 23,25],
  twist:    [22,7, 22,13, 21,25, 29,30, 29,41, 16,36, 9,39, 15,13, 8,13, 29,13, 36,13],
  splitair: [22,5, 22,11, 21,22, 28,26, 28,35, 16,31, 9,34, 17,14, 15,9, 27,14, 29,9],
  slide:    [22,11, 22,17, 22,27, 14,31, 10,41, 30,31, 34,41, 15,21, 9,22, 29,21, 35,22],
  closeout: [22,9, 22,15, 22,26, 16,31, 14,41, 28,31, 30,41, 27,10, 29,3, 16,20, 11,23],
  skater:   [20,9, 21,15, 22,26, 25,33, 23,41, 18,32, 12,36, 27,18, 31,22, 16,14, 12,11],
  oneleg:   [22,7, 22,13, 22,25, 23,33, 23,41, 18,31, 13,35, 17,18, 14,23, 27,18, 30,23],
  knee:     [22,6, 22,12, 22,24, 29,25, 29,33, 21,32, 21,41, 17,17, 15,22, 26,18, 28,13],
  swing:    [16,7, 16,13, 16,25, 16,33, 16,41, 23,31, 30,26, 12,19, 11,25, 22,15, 27,12],
  crouch:   [22,12, 22,18, 22,28, 15,31, 16,41, 29,31, 28,41, 17,24, 18,30, 27,24, 26,30],
  armsback: [22,13, 22,19, 22,29, 15,32, 16,41, 29,32, 28,41, 16,24, 12,29, 28,24, 32,29],
  jump:     [22,4, 22,10, 22,22, 19,28, 19,35, 25,28, 25,35, 17,6, 15,1, 27,6, 29,1],
  tuck:     [22,5, 22,11, 22,22, 16,19, 17,26, 28,19, 27,26, 15,15, 17,20, 29,15, 27,20],
  broad:    [30,11, 28,16, 21,22, 26,25, 25,32, 22,27, 20,33, 33,16, 37,13, 32,19, 36,17],
  reach:    [22,4, 22,10, 22,22, 20,29, 19,36, 26,28, 25,35, 25,5, 27,0, 17,15, 15,20],
  layup:    [21,7, 21,13, 20,24, 26,26, 25,33, 18,32, 16,39, 24,8, 27,3, 16,17, 14,22],
  shoot:    [17,9, 18,15, 19,27, 18,34, 18,41, 22,34, 22,41, 25,13, 25,6, 22,12, 23,6],
  dribble:  [20,10, 20,16, 19,27, 14,32, 13,41, 25,32, 26,41, 26,22, 30,27, 15,21, 11,24],
  holdball: [20,9, 20,15, 20,26, 15,31, 13,41, 26,31, 27,41, 24,21, 27,25, 22,22, 25,26],
  jab:      [17,9, 17,15, 17,26, 12,32, 11,41, 26,32, 31,41, 21,21, 24,25, 19,22, 23,26],
  cross:    [22,10, 22,16, 22,27, 18,33, 16,41, 27,32, 31,40, 16,20, 13,24, 28,20, 31,23],
  climber:  [35,20, 32,23, 19,26, 25,32, 21,39, 12,32, 6,39, 32,31, 32,39, 31,31, 31,39],
  bridge:   [7,36, 12,37, 23,29, 29,26, 33,41, 31,22, 37,15, 17,40, 22,40, 17,40, 22,40],
  wallsit:  [11,11, 11,17, 11,28, 23,28, 23,41, 23,28, 24,41, 15,23, 21,27, 16,22, 22,26],
  bulgar:   [20,8, 20,14, 20,26, 27,31, 27,41, 15,35, 7,30, 19,20, 19,26, 22,20, 22,26],
  boxstep:  [19,6, 19,12, 19,24, 25,23, 25,30, 18,32, 18,40, 15,17, 13,22, 24,17, 27,12],
};

/* Props and marks, as SVG path data or elements. All muted (class dm) unless noted. */
const P_ = {
  ground: 'M4 41.5h36',
  wallR: 'M39 3v39',
  wallL: 'M6 3v39',
  speed: 'M2 15h6M1 21h5M3 27h4',
  arrowR: 'M30 6h10m-4-4 4 4-4 4',
  arrowLR: 'M6 6h32M10 2 6 6l4 4M34 2l4 4-4 4',
  arrowUp: 'M38 34V14m-4 4 4-4 4 4',
  arrowDown: 'M38 4v14m-4-4 4 4 4-4',
  hopTicks: 'M16 38l-3-2M28 38l3-2',
  rotate: 'M12 4q10-6 20 0m-4-3 4 3-4 2',
  cones: 'M6 41l2-6 2 6zM34 41l2-6 2 6z',
  hill: 'M2 43 42 28',
  pause: 'M36 4v8M40 4v8',
  steps4: 'M28 37h2M32 34h2M36 37h2M40 34h2',
  steps2: 'M34 37h2M39 34h2',
  trail: 'M3 40Q8 25 16 23',
  hoopR: 'M40 2v12M32 9h8M33 9l1 6M39 9l-1 6',
  hoopL: 'M4 2v12M4 9h8M11 9l-1 6M5 9l1 6',
  bang: 'M38 4v7M38 15v.5',
  waves: 'M34 6a5 5 0 0 1 0 8M38 3a9 9 0 0 1 0 14',
  arrow4: 'M37 2v12M31 8h12M35 4l2-2 2 2M35 12l2 2 2-2M33 6l-2 2 2 2M41 6l2 2-2 2',
  feetTicks: 'M6 34l2 3M3 37l3 1M38 34l-2 3M41 37l-3 1',
  crossArc: 'M12 36q10-8 20 4',
  band: 'M20 24 4 26M4 18v23',
  line: 'M33 35v7',
  zig: 'M4 6l6 4 6-4 6 4',
  spots: 'M5 38h.1M33 38h.1M40 38h.1',
  bounce: 'M35 31l3-2M35 36l3 2',
};
const BOX = (x, y, w, h) => `<rect class="dm" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5"/>`;
const BALL = (x, y) => `<circle cx="${x}" cy="${y}" r="3.4" fill="currentColor" stroke="none"/>`;

/* drill id → [pose, muted props, extra elements] */
const DRILL_ART = {
  pogo:        ['hop', 'ground hopTicks'],
  askip:       ['knee', 'ground speed'],
  opener:      ['twist', 'ground rotate'],
  slidewarm:   ['slide', 'ground arrowLR'],
  wall:        ['lean', 'ground wallR'],
  fall:        ['fall', 'ground speed'],
  fourstep:    ['sprint', 'ground steps4'],
  incline:     ['sprint', 'hill'],
  kneelstart:  ['kneel', 'ground arrowR'],
  climber:     ['climber', 'ground'],
  bandstart:   ['sprint', 'ground band'],
  broad:       ['broad', 'ground trail'],
  skater:      ['skater', 'ground arrowLR'],
  splitjump:   ['splitair', 'ground arrowUp'],
  boxexplode:  ['boxstep', 'ground arrowUp', BOX(20, 30, 14, 11)],
  beepstart:   ['ready', 'ground waves'],
  arrowstart:  ['stance', 'ground arrowLR'],
  jabgo:       ['jab', 'ground arrowR', BALL(26, 26)],
  rip:         ['holdball', 'ground crossArc', BALL(28, 27)],
  crossstep:   ['cross', 'ground crossArc'],
  slidesprint: ['slide', 'ground arrowR'],
  leanstep:    ['fall', 'ground steps2'],
  squatjump:   ['jump', 'ground hopTicks'],
  linehops:    ['hop', 'ground line arrowLR'],
  singlehop:   ['oneleg', 'ground arrowR'],
  glutebridge: ['bridge', 'ground'],
  isosplit:    ['lunge', 'ground pause'],
  calfraise:   ['toes', 'ground arrowUp'],
  reactstep:   ['ready', 'ground bang'],
  fourway:     ['stance', 'ground arrow4'],
  shadowjab:   ['jab', 'ground arrowR'],
  fastfeet:    ['stance', 'ground feetTicks'],
  dropstep:    ['stance', 'ground rotate'],
  snapdown:    ['armsback', 'ground arrowDown'],
  legswing:    ['swing', 'ground wallL'],
  cmj:         ['jump', 'ground arrowUp'],
  tuck:        ['tuck', 'ground hopTicks'],
  approach:    ['jump', 'ground speed'],
  onefoot:     ['layup', 'ground arrowUp'],
  boxjump:     ['broad', 'ground trail', BOX(30, 31, 12, 10)],
  depth:       ['crouch', 'ground arrowDown', BOX(2, 30, 10, 11)],
  rimtouch:    ['reach', 'ground hoopR'],
  bulgarian:   ['bulgar', 'ground', BOX(2, 31, 9, 10)],
  wallsit:     ['wallsit', 'ground wallL pause'],
  'gd-buildup':  ['sprint', 'ground speed'],
  'gd-stance':   ['ready', 'ground arrowR'],
  'gd-closeout': ['closeout', 'ground arrowR'],
  'gd-pound':    ['dribble', 'ground bounce', BALL(31, 34)],
  'gd-combo':    ['dribble', 'ground crossArc', BALL(31, 34)],
  'gd-mikan':    ['layup', 'ground hoopR', BALL(28, 3)],
  'gd-layups':   ['layup', 'ground hoopR speed', BALL(28, 3)],
  'gd-form':     ['shoot', 'ground hoopR', BALL(26, 3)],
  'gd-spot':     ['shoot', 'ground hoopR spots', BALL(26, 3)],
};

function figure(p) {
  const [hx, hy, sx, sy, px, py, k1x, k1y, f1x, f1y, k2x, k2y, f2x, f2y, e1x, e1y, h1x, h1y, e2x, e2y, h2x, h2y] = p;
  return `<circle cx="${hx}" cy="${hy}" r="3.6" fill="currentColor" stroke="none"/>` +
    `<path d="M${sx} ${sy}L${px} ${py}M${f1x} ${f1y}L${k1x} ${k1y}L${px} ${py}L${k2x} ${k2y}L${f2x} ${f2y}M${h1x} ${h1y}L${e1x} ${e1y}L${sx} ${sy}L${e2x} ${e2y}L${h2x} ${h2y}"/>`;
}

const _artCache = {};
/* Returns the drill's pictogram as an SVG string (falls back to a standing figure). */
function drillArt(id) {
  if (_artCache[id]) return _artCache[id];
  const [pose, props = '', extra = ''] = DRILL_ART[id] || ['stand', 'ground'];
  const d = props.split(' ').filter(Boolean).map(k => P_[k]).join('');
  return (_artCache[id] = `<svg class="dart" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
    (d ? `<path class="dm" d="${d}"/>` : '') + extra + figure(POSES[pose]) + `</svg>`);
}
