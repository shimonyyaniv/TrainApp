# Coach clip prompts

One prompt for each of the first 53 drills, named `<drill-id>.md`. Work through them **in the order below**, one drill at a time. Wall drill is done and is the template.

## For Muse: how to make and deliver a clip

1. Open the next drill in the table that has no clip yet (no `content/drills/<id>/video.mp4`).
2. Generate the clip from the **Prompt** section of that file, with the coach's reference image as the character reference:
   - Drills marked **Dani Ross**: `content/coach/reference.webp`, profile in `content/coach/dani-ross.md`.
   - Drills marked **generic**: the same reference image for now. More named coaches are coming for these.
3. Export H.264 MP4, 720×1280 (9:16), 8 s, 30 fps, AAC audio (keep it: the app plays muted with a sound toggle), aim for under 3 MB. Keep the motion loopable where the prompt says it stays in place.
4. Save a poster still (JPG, 720×1280) from a clear mid-move frame.
5. Commit to `main`, all in one commit named `Add coach clip: <Drill name>`:
   - `content/drills/<id>/video.mp4`
   - `content/drills/<id>/poster.jpg`
   - `content/drills/<id>/drill.json` (template below), `"status": "ready"`
   - `content/drills/<id>/notes.md`: date, what was generated, anything to fix next time
   - add `"<id>"` to the `drills` list in `content/drills/index.json`
   - mark the drill `done` in the Clip column of the table below
6. The app picks the clip up from `index.json` with no code change: it plays in the coach briefing and on the drill screen.

Use the folder layout above, not `videos/` or `content/exercises/`.

### drill.json template

```json
{
  "id": "<drill-id>",
  "title": "<Drill name>",
  "status": "ready",
  "video": "video.mp4",
  "poster": "poster.jpg",
  "coach": "dani-ross",
  "durationSeconds": 8,
  "aspectRatio": "9:16",
  "width": 720,
  "height": 1280,
  "repsInVideo": 6,
  "cues": ["short coaching point", "..."],
  "notes": "Made in Muse on <date>."
}
```

`status` other than `ready` (for example `video-pending-upload`) keeps the drill on its pictogram. Use `"coach": "generic"` for drills without a named coach.

## Priority order

In-place drills with no equipment first (easiest to loop, used most), then short travelling drills, then drills with a prop, then ball, then ball and hoop. Within each group, the order is the one drills were added in.

| # | Drill | id | Group | Coach | Clip |
|---|---|---|---|---|---|
| 1 | [Wall drill](wall.md) | `wall` | Needs a prop | Dani Ross | done |
| 2 | [Pogo hops](pogo.md) | `pogo` | In place, no equipment | Dani Ross |done |
| 3 | [A-skips](askip.md) | `askip` | In place, no equipment | Dani Ross |done |
| 4 | [Lunge with rotation](opener.md) | `opener` | In place, no equipment | Dani Ross |done |
| 5 | [Mountain climbers](climber.md) | `climber` | In place, no equipment | Dani Ross |done |
| 6 | [Split-squat jumps](splitjump.md) | `splitjump` | In place, no equipment | Dani Ross |done |
| 7 | [Squat jumps](squatjump.md) | `squatjump` | In place, no equipment | Dani Ross |done |
| 8 | [Line hops](linehops.md) | `linehops` | In place, no equipment | Dani Ross |done |
| 9 | [Single-leg glute bridge](glutebridge.md) | `glutebridge` | In place, no equipment | Dani Ross |done |
| 10 | [Split squat hold](isosplit.md) | `isosplit` | In place, no equipment | Dani Ross |done |
| 11 | [Single-leg calf raises](calfraise.md) | `calfraise` | In place, no equipment | Dani Ross |done |
| 12 | [Reaction first step](reactstep.md) | `reactstep` | In place, no equipment | Dani Ross |done |
| 13 | [Fast feet to first step](fastfeet.md) | `fastfeet` | In place, no equipment | Dani Ross |done |
| 14 | [Snap-downs](snapdown.md) | `snapdown` | In place, no equipment | generic |done |
| 15 | [Leg swings](legswing.md) | `legswing` | In place, no equipment | Dani Ross |done |
| 16 | [Max countermovement jumps](cmj.md) | `cmj` | In place, no equipment | generic |done |
| 17 | [Tuck jumps](tuck.md) | `tuck` | In place, no equipment | generic |done |
| 18 | [Defensive slides](slidewarm.md) | `slidewarm` | No equipment, moves a few metres | Dani Ross |done |
| 19 | [Falling starts](fall.md) | `fall` | No equipment, moves a few metres | Dani Ross |done |
| 20 | [Half-kneeling starts](kneelstart.md) | `kneelstart` | No equipment, moves a few metres | Dani Ross |done |
| 21 | [Broad jumps](broad.md) | `broad` | No equipment, moves a few metres | Dani Ross |done |
| 22 | [Skater bounds](skater.md) | `skater` | No equipment, moves a few metres | Dani Ross |done |
| 23 | [Beep starts](beepstart.md) | `beepstart` | No equipment, moves a few metres | Dani Ross |done |
| 24 | [Arrow starts](arrowstart.md) | `arrowstart` | No equipment, moves a few metres | Dani Ross |done |
| 25 | [Crossover step starts](crossstep.md) | `crossstep` | No equipment, moves a few metres | Dani Ross |done |
| 26 | [Slide to sprint](slidesprint.md) | `slidesprint` | No equipment, moves a few metres | Dani Ross |done |
| 27 | [Lean & 2-step burst](leanstep.md) | `leanstep` | No equipment, moves a few metres | Dani Ross |done |
| 28 | [Single-leg hops](singlehop.md) | `singlehop` | No equipment, moves a few metres | Dani Ross |done |
| 29 | [Four-way reaction](fourway.md) | `fourway` | No equipment, moves a few metres | Dani Ross |done |
| 30 | [Shadow jab & go](shadowjab.md) | `shadowjab` | No equipment, moves a few metres | Dani Ross |done |
| 31 | [Drop step & recover](dropstep.md) | `dropstep` | No equipment, moves a few metres | Dani Ross |done |
| 32 | [Approach jumps](approach.md) | `approach` | No equipment, moves a few metres | generic |done |
| 33 | [One-foot take-offs](onefoot.md) | `onefoot` | No equipment, moves a few metres | generic |done |
| 34 | [Build-up runs](gd-buildup.md) | `gd-buildup` | No equipment, moves a few metres | generic |done |
| 35 | [Stance starts](gd-stance.md) | `gd-stance` | No equipment, moves a few metres | generic |done |
| 36 | [Closeouts](gd-closeout.md) | `gd-closeout` | No equipment, moves a few metres | generic |done |
| 37 | [Four step drill](fourstep.md) | `fourstep` | Needs a prop | Dani Ross |done |
| 38 | [Hill sprints](incline.md) | `incline` | Needs a prop | Dani Ross |done |
| 39 | [Band-resisted starts](bandstart.md) | `bandstart` | Needs a prop | Dani Ross |done |
| 40 | [Single-leg box explosion](boxexplode.md) | `boxexplode` | Needs a prop | Dani Ross |done |
| 41 | [Box jumps](boxjump.md) | `boxjump` | Needs a prop | generic |done |
| 42 | [Drop jumps](depth.md) | `depth` | Needs a prop | generic |done |
| 43 | [Bulgarian split squats](bulgarian.md) | `bulgarian` | Needs a prop | Dani Ross |done |
| 44 | [Wall sit](wallsit.md) | `wallsit` | Needs a prop | generic |done |
| 45 | [Jab step & go](jabgo.md) | `jabgo` | Ball | Dani Ross |done |
| 46 | [Rip-through first step](rip.md) | `rip` | Ball | Dani Ross |done |
| 47 | [Pound dribbles](gd-pound.md) | `gd-pound` | Ball | generic |done |
| 48 | [Combo moves](gd-combo.md) | `gd-combo` | Ball | generic |done |
| 49 | [Repeated rim touches](rimtouch.md) | `rimtouch` | Ball and hoop | generic |done |
| 50 | [Mikan drill](gd-mikan.md) | `gd-mikan` | Ball and hoop | generic |done |
| 51 | [Layup lines](gd-layups.md) | `gd-layups` | Ball and hoop | generic |done |
| 52 | [Form shooting](gd-form.md) | `gd-form` | Ball and hoop | generic |done |
| 53 | [Spot-up shots](gd-spot.md) | `gd-spot` | Ball and hoop | generic |done |

## Phase D — playbook drills

Playbook-only drills have no prompt in the original queue; each chunk's prompts are written from the drill's `how`/`cue`/`equip` fields in its playbook `drills.json`, in the same format as above, and committed before generation. Coach is assigned by playbook (speed + first-step → Dani Ross, vertical + strength → Maya Cole, conditioning → Theo Banks, mobility + prevention → Lena Ortiz, defense → Nia Brooks). Order follows `content/production-plan.md`, safest first inside each coach group.

### Chunk 14 — Phase D · Dani Ross · speed playbook

| # | Drill | id | Group | Coach | Clip |
|---|---|---|---|---|---|
| D1 | [Standing gate openers](sp-gate.md) | `sp-gate` | In place, no equipment | Dani Ross |done |
| D2 | [High-knee run](sp-highknee.md) | `sp-highknee` | In place, no equipment | Dani Ross |done |
| D3 | [Line scissors](sp-scissors.md) | `sp-scissors` | In place, no equipment | Dani Ross |done |
| D4 | [Travelling line hops](sp-linetravel.md) | `sp-linetravel` | No equipment, moves a few metres | Dani Ross |done |
| D5 | [Half-turn line hops](sp-180.md) | `sp-180` | No equipment, moves a few metres | Dani Ross |done |

### Chunk 15 — Phase D · Dani Ross · speed playbook

| # | Drill | id | Group | Coach | Clip |
|---|---|---|---|---|---|
| D6 | [Hexagon hops](sp-hexagon.md) | `sp-hexagon` | In place, no equipment | Dani Ross | |
| D7 | [Carioca](sp-carioca.md) | `sp-carioca` | No equipment, moves a few metres | Dani Ross | |
| D8 | [Skips, forward and sideways](sp-skips.md) | `sp-skips` | No equipment, moves a few metres | Dani Ross | |
| D9 | [Three-quarter strides](sp-stride.md) | `sp-stride` | Court, running | Dani Ross | |
| D10 | [Flying 10s](sp-fly.md) | `sp-fly` | Court, sprint | Dani Ross | |

### Chunk 16 — Phase D · Dani Ross · speed playbook

| # | Drill | id | Group | Coach | Clip |
|---|---|---|---|---|---|
| D11 | [Three-quarter court sprint](sp-34court.md) | `sp-34court` | Court, sprint | Dani Ross |done |
| D12 | [Running bounds](sp-bound.md) | `sp-bound` | Court, sprint | Dani Ross |done |
| D13 | [Baseline to half court](sp-baseline.md) | `sp-baseline` | Court, sprint | Dani Ross |done |
| D14 | [Reactive gears](sp-gears.md) | `sp-gears` | Court, react | Dani Ross |done |
| D15 | [Sprint and backpedal switch](sp-switch.md) | `sp-switch` | Space, react | Dani Ross |done |

### Chunk 17 — Phase D · Dani Ross · speed playbook

| # | Drill | id | Group | Coach | Clip |
|---|---|---|---|---|---|
| D16 | [Wave drill](sp-wave.md) | `sp-wave` | Space, react | Dani Ross |done |
| D17 | [Run and cut](sp-runcut.md) | `sp-runcut` | Court, cut | Dani Ross |done |
| D18 | [Run to daylight](sp-daylight.md) | `sp-daylight` | Court, cut | Dani Ross |done |
| D19 | [Get past](sp-getpast.md) | `sp-getpast` | Space, cut | Dani Ross |done |
| D20 | [Plant and cut run](sp-plantcut.md) | `sp-plantcut` | Court, cut | Dani Ross |done |

### Chunk 18 — Phase D · Dani Ross · speed playbook

| # | Drill | id | Group | Coach | Clip |
|---|---|---|---|---|---|
| D21 | [Sprint and stick](sp-stick.md) | `sp-stick` | Space, brake | Dani Ross done |
| D22 | [Quick forward and back](sp-quickfb.md) | `sp-quickfb` | Space, brake | Dani Ross done |
| D23 | [5-10-5 shuttle](sp-5105.md) | `sp-5105` | Cones, shuttle | Dani Ross done |
| D24 | [T drill](sp-tdrill.md) | `sp-tdrill` | Cones, shuttle | Dani Ross done |
| D25 | [Illinois run](sp-illinois.md) | `sp-illinois` | Cones, shuttle | Dani Ross done |

### MVP-1 — Phase D · Theo Banks · conditioning playbook

| # | Drill | id | Group | Coach | Clip |
|---|---|---|---|---|---|
| M1 | [Shadow rope](co-shadowrope.md) | `co-shadowrope` | Warmup, no equipment | Theo Banks done |
| M2 | [Burpees](co-burpee.md) | `co-burpee` | Circuit, no equipment | Theo Banks done |
| M3 | [Speed skaters](co-skater.md) | `co-skater` | Circuit, no equipment | Theo Banks done |
| M4 | [Shadow game](co-shadowgame.md) | `co-shadowgame` | Circuit, no equipment | Theo Banks done |
| M5 | [Recovery walk](co-walk.md) | `co-walk` | Easy, no equipment | Theo Banks done |


### MVP-2 — Phase D · Lena Ortiz · mobility playbook

| # | Drill | id | Group | Coach | Clip |
|---|---|---|---|---|---|
| M6 | [Towel foot stretch](mo-towel.md) | `mo-towel` | Ankle, floor work | Lena Ortiz done |
| M7 | [Towel toe curls](mo-toecurl.md) | `mo-toecurl` | Ankle, floor work | Lena Ortiz done |
| M8 | [Half-kneeling hip flexor stretch](mo-hipflex.md) | `mo-hipflex` | Hip, floor work | Lena Ortiz done |
| M9 | [90-90 hip stretch](mo-9090.md) | `mo-9090` | Hip, floor work | Lena Ortiz done |
| M10 | [Seated hip switches](mo-shinbox.md) | `mo-shinbox` | Hip, floor work | Lena Ortiz done |


### MVP-3 — Phase D · Nia Brooks · defense playbook

| # | Drill | id | Group | Coach | Clip |
|---|---|---|---|---|---|
| M11 | [Stance hold](de-stance.md) | `de-stance` | Stance, no equipment | Nia Brooks done |
| M12 | [Lateral push, one step](de-pushbreak.md) | `de-pushbreak` | Stance, no equipment | Nia Brooks done |
| M13 | [Stance and chop](de-feet.md) | `de-feet` | Stance, no equipment | Nia Brooks done |
| M14 | [Lane slides](de-lane.md) | `de-lane` | Slide, no equipment | Nia Brooks done |
| M15 | [Hip turns](de-hipturn.md) | `de-hipturn` | Recover, no equipment | Nia Brooks done |


### MVP-4 — Phase D · Maya Cole · vertical playbook

| # | Drill | id | Group | Coach | Clip |
|---|---|---|---|---|---|
| M16 | [Pause squat jump](ju-pause.md) | `ju-pause` | Power, no equipment | Maya Cole | |
| M17 | [Alternate-leg push-off](ju-stepstretch.md) | `ju-stepstretch` | Warmup, low box | Maya Cole | |
| M18 | [Jump and reach](ju-reach.md) | `ju-reach` | Power, wall | Maya Cole | |
| M19 | [Side cone jumps](ju-latcone.md) | `ju-latcone` | Power, cones | Maya Cole | |
| M20 | [Forward cone jumps](ju-fwdcone.md) | `ju-fwdcone` | Power, cones | Maya Cole | |

### MVP-5 — Phase D · Theo Banks · conditioning playbook

| # | Drill | id | Group | Coach | Clip |
|---|---|---|---|---|---|
| M21 | [Movement warm-up](co-loco.md) | `co-loco` | Warmup, court | Theo Banks done |
| M22 | [Jump rope](co-rope.md) | `co-rope` | Warmup, rope | Theo Banks done |
| M23 | [15 on, 15 off](co-1515.md) | `co-1515` | Interval, court | Theo Banks done |
| M24 | [17 on, 17 off](co-1717.md) | `co-1717` | Interval, court | Theo Banks done |
| M25 | [9 on, 18 off](co-918.md) | `co-918` | Interval, court | Theo Banks done |

### MVP-6 — Phase D · Lena Ortiz · mobility playbook

| # | Drill | id | Group | Coach | Clip |
|---|---|---|---|---|---|
| M26 | [Lunge, elbow to instep](mo-elbowinstep.md) | `mo-elbowinstep` | Hip, floor work | Lena Ortiz done |
| M27 | [Leg crossover stretch](mo-legcross.md) | `mo-legcross` | Hip, floor work | Lena Ortiz done |
| M28 | [Side straddle](mo-straddle.md) | `mo-straddle` | Hip, floor work | Lena Ortiz done |
| M29 | [Knee to chest](mo-kneechest.md) | `mo-kneechest` | Hip, floor work | Lena Ortiz done |
| M30 | [Deep squat hold](mo-deepsquat.md) | `mo-deepsquat` | Hip, floor work | Lena Ortiz done |

### MVP-7 — Phase D · Nia Brooks · defense playbook

| # | Drill | id | Group | Coach | Clip |
|---|---|---|---|---|---|
| M31 | [Arrow slides](de-arrows.md) | `de-arrows` | React, no equipment | Nia Brooks | |
| M32 | [Stance wall taps](de-walltap.md) | `de-walltap` | Stance, wall | Nia Brooks | |
| M33 | [Lateral push slides](de-push.md) | `de-push` | Slide, space | Nia Brooks | |
| M34 | [Paint pick-up slides](de-paint.md) | `de-paint` | Slide, cones | Nia Brooks | |
| M35 | [Zig-zag slides](de-zigzag.md) | `de-zigzag` | Slide, court | Nia Brooks | |
