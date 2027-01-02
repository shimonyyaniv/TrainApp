# TrainApp — full coach-video production plan

Written 25 December 2026. Covers every remaining drill clip, the Dani Ross motivation-pitch finish, and the five new coach intro clips.

## The budget reality (measured, not guessed)

- Video generation is capped at **6 generations per work session / request chain** (hit three times in production on 21 Dec 2026; a fresh subagent inside the same chain does not reset it).
- A new session starts with Yaniv's "Go" (or a scheduled run). So a **safe chunk = 5 new clips + 1 generation held back as a re-roll buffer** = 6 generations max per session.
- Images (coach references, posters) do not consume the video budget. Text work (writing prompts) does not either.

## Totals

| Item | Count |
|---|---|
| Distinct drills in the app (53 prompt drills ∪ 268 playbook drills) | 277 |
| Drills already done (wall, pogo, askip, opener, climber, splitjump, squatjump, linehops, glutebridge) | 9 |
| Drill clips remaining | 268 |
| Dani motivation pitch finish | 1 clip, 2 generations |
| New coach intro clips (Maya, Theo, Lena, Nia, Sam) | 5 |
| **Total clips remaining** | **274** |
| Base generations (drills 268 + motivation 2 + intros 5) | 275 |
| **Chunks / sessions (5 clips + 1 buffer each)** | **58** |

## Launch order (1 Jan 2027): do these first

Yaniv is launching the app with the clips we have. The app now offers only drills with a clip, and three practices show as "Coming soon"
until their clips cover the basics. When the weekly video limit resets, make these chunks first, in this order. Each practice opens
by itself once its clips are in `content/drills/index.json`. This replaces the rest of the MVP order; go back to Chunk 19 afterwards
and skip the drills already done here.

- Launch-1 · Nia Brooks (defense), opens Defensive slides: `de-push`, `de-paint`, `de-arrows` (prompts exist), `de-chop`, `de-csb` (write the prompts first). `de-walltap` and `de-zigzag` from MVP-7 move to after Launch-5.
- Launch-2 · Lena Ortiz (prevention): `pr-hipout`, `pr-stand`, `pr-skate`, `pr-latjump`, `pr-marble`
- Launch-3 · Lena Ortiz (prevention), opens Injury prevention: `pr-adduct`, `pr-toesquat`, `pr-3dlunge`, `pr-clam`, `pr-plankleg`
- Launch-4 · Maya Cole (strength): `st-airsquat`, `st-bridge`, `st-goblet`, `st-slrdl`, `st-rdl`
- Launch-5 · Maya Cole (strength), opens Strength: `st-revlunge`, `st-pushup`, `st-dbrow`, `st-plank`, `st-deadbug`

## MVP order (29 Dec 2026)

Pulled forward by Yaniv's approval on 29 December 2026. These 7 chunks run first, before the original order resumes at Chunk 19 afterwards. They are pulled forward from plan chunks 21, 31–32, 38–39, 53–54.

- MVP-1 · Theo Banks (conditioning playbook): co-shadowrope (DONE 1d7b67b), co-burpee (DONE 42cacfb), co-skater (DONE 047889c), co-shadowgame (DONE 6b8834b), co-walk (DONE ce8765f) — COMPLETE 2026-12-30 (MVP-1 finished in the follow-up run: 2 generations used of 6, no re-rolls; co-walk minor caveat: camera angle shifts slightly at the finish), index 83, Phase D 30/224
- MVP-2 · Lena Ortiz (mobility playbook): mo-towel (DONE b6b904c), mo-toecurl (DONE 1d5d8ed), mo-hipflex (DONE 1b6006b), mo-9090 (DONE ce5473d), mo-shinbox (DONE a613ef3) — COMPLETE 2026-12-30 (MVP-2 finished in the follow-up run: 2 generations used of 6, no re-rolls; the 2 drills parked on model_overloaded in the first MVP-2 run were generated fresh), index 88, Phase D 35/224
- MVP-3 · Nia Brooks (defense playbook): de-stance (DONE 47c270e), de-pushbreak (DONE cfd8fc7), de-feet (DONE f7645f3), de-lane (DONE 69ce866), de-hipturn (DONE feaff8e) — COMPLETE 2026-12-30 (MVP-3 finished in the follow-up run: 1 generation used of 6, no re-rolls; de-lane was generated fresh after 2 earlier model_overloaded failures), index 93, Phase D 40/224
- MVP-4 · Maya Cole (vertical playbook): ju-pause (DONE 41bcb57), ju-stepstretch (DONE 172d728), ju-reach (DONE d300e2a), ju-latcone (DONE a892cdc), ju-fwdcone (DONE 4a278bd) — COMPLETE 2026-12-30 (MVP-4 finished in the follow-up run: 2 generations used of 6, no re-rolls; the 2 drills parked on model_overloaded in the partial run were generated fresh and QC-passed), index 98, Phase D 45/224
- MVP-5 · Theo Banks (conditioning): co-loco, co-rope, co-1515, co-1717, co-918 — COMPLETE 2026-12-30 (prompts 4ab7b5d; after 8 blocked runs on model_overloaded, ninth run delivered all 5 in 5 generations, spare unused: co-loco c85d8ed, co-rope 4678dc7, co-1515 667f874, co-1717 fe4d70d, co-918 5ac31ac)
- MVP-6 · Lena Ortiz (mobility): mo-elbowinstep (DONE 919e230), mo-legcross (DONE 9224967), mo-straddle (DONE bda1849), mo-kneechest (DONE bbe14a9), mo-deepsquat (DONE b9c8571) — COMPLETE 2026-12-30 (prompts 0dc0661; 5 generations used of 6, spare unused, nothing parked), index 108, Phase D 55/224
- MVP-7 · Nia Brooks (defense): de-arrows, de-walltap, de-push, de-paint, de-zigzag — BLOCKED 2026-12-31 (prompts d60c5aa pushed; first run all 5 failed video_hourly_limit_exceeded, retry run all 5 failed video_daily_budget_exhausted — 7-day video limit reached; third through eleventh runs each probed with 1 generation (de-arrows e4b2153a, ec0195c6, d424d36b on 2026-12-30, 10558bcd, 9daf0727, 540f42ca, b58357c5, f282421b and 1954023e on 2026-12-31/2027-01-01, faa6bc4f on 2027-01-01) and hit the same 7-day limit, remaining budget unspent, no MP4s, nothing parked on quality), index 108, Phase D 55/224

## Per-chunk workflow (every chunk, every session)

1. Pull `main` first (`pull --rebase` before every commit; Claude pushes to this repo too — never force-push).
2. Prompt source: prompt-queue drills use `content/prompts/<id>.md`. Playbook-only drills (Phase D) have **no video prompt yet** — write one first, in the established format (setting, action, cues, camera, sound, avoid list), from the drill's `how`/`cue`/`equip` fields in its playbook `drills.json`. Prompt writing is text work and is part of the same session; it does not consume video budget.
3. Generate from the assigned coach's own reference image (`content/coach/<slug>/reference.webp`) — never another coach's. 8 s, vertical 9:16, audio kept (sneaker sounds and breaths, no music, no speech for drill clips), coach resets to a tall neutral stance and gives their signature finish.
4. QC from a contact sheet: same coach/kit/signature lime item, technique matches the cues, no logos, no text, no extra limbs, full body in frame. Flawed → re-roll from the chunk buffer (max 1 per chunk; a second flaw parks the drill at the end of its phase and it is recorded, not pushed).
5. Encode H.264, 720×1280, 30 fps, AAC audio kept, faststart, under 3 MB. Poster = clean mid-move frame, JPG 720×1280.
6. One commit per drill: `Add coach video: <drill-id>` — containing `content/drills/<id>/video.mp4`, `poster.jpg`, `drill.json` (`status: "ready"`, correct `coach` slug), `notes.md`; add the id to `content/drills/index.json`; mark `done` in the `content/prompts/README.md` table for prompt-queue drills. Push after each drill, in chunk order.
7. Spoken clips (motivation, intros): transcribe-verify the exact script line before pushing. Never pass an earlier spoken clip as a video reference — it restores its own audio over the new line (learned 21 Dec). Use the reference image + a still frame instead.
8. Update `production-progress.md` at the end of the session with chunk number, SHAs, re-rolls and anything parked.

## Coach assignment

By playbook: first-step + speed → **Dani Ross**; vertical + strength → **Maya Cole**; conditioning → **Theo Banks**; mobility + prevention → **Lena Ortiz**; defense → **Nia Brooks**. Head coach **Sam Whitaker** demonstrates no drills.
The 9 `gd-*` prompt drills are in no playbook. Muse's assignment, for Claude to confirm: `gd-closeout`, `gd-stance` → Nia Brooks (defense); `gd-buildup`, `gd-pound`, `gd-combo`, `gd-form`, `gd-spot`, `gd-layups`, `gd-mikan` → Dani Ross.
The other former "generic" prompt drills are remapped by their playbook goals: snapdown, cmj, tuck, approach, onefoot, boxjump, depth, wallsit, rimtouch → Maya Cole (vertical/strength).

## Phase A — finish Dani's existing prompt queue (README order)

Chunk 1 is special: the motivation pitch costs 2 generations for 1 clip, so it carries 3 drills (5 generations + 1 buffer).
### Chunk 1 — Phase A · Dani Ross · motivation finish + prompt queue

- MOTIVATION PITCH finish (parts 2+3, stitch with verified part 1 → `content/coach/dani-ross/motivation.mp4`, commit "Add coach motivation pitch: dani-ross")
- `isosplit`
- `calfraise`
- `reactstep`

### Chunk 2 — Phase A · Dani Ross · prompt queue

- `fastfeet`
- `legswing`
- `slidewarm`
- `fall`
- `kneelstart`

### Chunk 3 — Phase A · Dani Ross · prompt queue

- `broad`
- `skater`
- `beepstart`
- `arrowstart`
- `crossstep`

### Chunk 4 — Phase A · Dani Ross · prompt queue

- `slidesprint`
- `leanstep`
- `singlehop`
- `fourway`
- `shadowjab`

### Chunk 5 — Phase A · Dani Ross · prompt queue

- `dropstep`
- `fourstep`
- `incline`
- `bandstart`
- `boxexplode`

### Chunk 6 — Phase A · Dani Ross · prompt queue

- `bulgarian`
- `jabgo`
- `rip`

## Phase B — coach references + intro clips

References: Dani (done), Maya, Theo, Lena, Nia pushed 25 Dec 2026 ("Add coach reference: <slug>"). **Sam Whitaker's reference is still pending** — one image generation, no video budget; do it at the start of this chunk's session, then his intro can be generated from it.
### Chunk 7 — Phase B · intro clips (scripts in each coach profile)

- ~~`intro: maya-cole`~~ — DONE early, pulled forward into Chunk 6 (2026-12-26, commit b52b3d8)
- ~~`intro: theo-banks`~~ — DONE early, pulled forward into Chunk 6 (2026-12-26, commit 01c2274)
- ~~`intro: lena-ortiz`~~ — DONE in Chunk 7 (2026-12-27, commit 8115a73)
- `intro: nia-brooks` — PARKED in Chunk 7 (2026-12-27): 3 generations all rendered the scripted word "scorer" as "score" (transcript-verified on full-speed and slowed audio each time); no take pushed, intro.status stays "none". Retry in a fresh session, ideally leading a chunk; try a different emphasis/wording strategy.
- `intro: nia-brooks` — RE-SCRIPTED 2026-12-28 (Yaniv approved): intro script line changed from "Give me their best scorer." to "Give me their best player." in content/coach/nia-brooks.md (commit 0712204). Retry with the new line LEADS Chunk 10.
- `intro: nia-brooks` — RETRIED in Chunk 8 (2026-12-28) with slow split delivery + phonetic direction: STILL PARKED. Best take (v5, hyphenated "score-er") transcribes as "score err" / slowed "score error" — the "-er" is audible only as a separate over-separated beat, not the natural word "scorer", so it fails exact transcript verification; the take also runs 16 s vs the 10 s intro spec. Other takes repeated "score" or mangled the line. Takes kept in ~/workspace/video-projects/d7b468f4-f7ba-5422-af73-069ad5cb674f/. intro.status stays "none". NEXT: a re-script decision is needed (Claude/Yaniv) — e.g. rewording the line to drop "scorer" — before any further generation. The Chunk 8 session's generation budget was consumed by the Nia takes, so the Chunk 8 drills below were NOT generated and carry over to Chunk 9 unchanged.
- ~~`intro: sam-whitaker`~~ — DONE in Chunk 7 (2026-12-27, commit 63f5624)
- Chunk 7 therefore shrank to 3 intros (lena-ortiz, nia-brooks, sam-whitaker); 5 of 6 generations were spent (3 intros + 2 extra Nia attempts), so no Phase C drills were pulled forward. Chunk 8 keeps its full list below.
- Note: One commit per intro: "Add coach intro: <slug>", files in content/coach/<slug>/ (intro.mp4, intro-poster.jpg, coach.json intro.status "ready").

## Phase C — remaining prompt-queue drills, remapped to their coaches

### Chunk 8 — Phase C · Maya Cole · prompt queue

- NOTE (2026-12-28): none of these drills were generated in the Chunk 8 session — its generation budget was consumed by the nia-brooks intro retry (see Phase B note). All five carried over and were COMPLETED in the Chunk 9 session (2026-12-28): snapdown 9c13cf4, cmj f439a29, tuck 3e051ed, approach 6c58b1b, onefoot c2516e6 (minor caveat: slight camera drift). 5 generations used, spare re-roll not needed. Index now 40/53.
- `snapdown`
- `cmj`
- `tuck`
- `approach`
- `onefoot`

### Chunk 10 — Nia Brooks intro retry + Phase C · Maya Cole · prompt queue

- DONE 2026-12-28 (Yaniv "Go — Chunk 10"), 5 of 6 generations used, spare re-roll not needed:
- `intro: nia-brooks` — DONE b35e992: first attempt with the re-scripted "best player" line transcript-verified EXACT; delivered at 13.0 s (15 s take trimmed of its held tail; speech ends 9.1 s) vs the 10 s intro norm. Intros now 6/6.
- `boxjump` — DONE e806385
- `depth` — DONE 47a980a
- `wallsit` — DONE 2dcf97d
- `rimtouch` — DONE 46b5738
- Index now 44/53 prompt drills.

### Chunk 11 — Phase C · Dani Ross · prompt queue

- `gd-buildup` — DONE d3128a4
- `gd-pound` — DONE c567e78
- `gd-combo` — DONE cf996f1
- `gd-mikan` — DONE f489d94
- `gd-layups` — DONE b05bfe3

### Chunk 12 — Phase C · Dani Ross · prompt queue

- DONE 2026-12-29 (Yaniv "Go — Chunk 12"), 4 of 6 generations used, no re-rolls, nothing parked. Chunk 13's two drills were pulled forward into this session (established spare-capacity pattern), completing the prompt queue:
- `gd-form` — DONE de28dfd
- `gd-spot` — DONE f93a024

### Chunk 13 — Phase C · Nia Brooks · prompt queue

- COMPLETED EARLY in the Chunk 12 session (2026-12-29, see above):
- `gd-stance` — DONE ced79e5
- `gd-closeout` — DONE 4e1eb03 (minor caveat: raised hand briefly touches the top frame edge at the hands-high peak)
- **PROMPT QUEUE COMPLETE: 53/53 prompt drills ready.** Phase D (playbook-only drills, prompts to be written per chunk) is next, starting at Chunk 14.

## Phase D — playbook-only drills, by coach/playbook, safest first

Ordered inside each coach group by equipment risk from `drills.json`: no equipment → props (cones, bands, boxes, ladders) → ball → ball and hoop. **Each drill needs its video prompt written first** (see workflow step 2) — allow the session's text time for 5 prompt drafts before generating.

### Chunk 14 — Phase D · Dani Ross · playbook drills

- DONE 2026-12-29 (Yaniv "Go — Chunk 14"), 5 of 6 generations used, spare re-roll not needed, nothing parked. Prompts written from playbooks/speed/drills.json and pushed first (153ece6 "Add Phase D prompts: chunk 14 (speed)").
- `sp-gate` — DONE f5da1c3
- `sp-highknee` — DONE b4af87b
- `sp-scissors` — DONE 14a23a4
- `sp-linetravel` — DONE 1831361
- `sp-180` — DONE 12008ba
- Phase D progress: 5/224. Index now 58 drills total.

### Chunk 15 — Phase D · Dani Ross · playbook drills

- `sp-hexagon` — DONE d917476
- `sp-carioca` — DONE 563e90e
- `sp-skips` — DONE 48713ef
- `sp-stride` — DONE 1df9a55
- `sp-fly` — DONE 69a7cbd (1 re-roll: first take had wall lettering in background)
- Phase D progress: 10/224. Index now 63 drills total.

### Chunk 16 — Phase D · Dani Ross · playbook drills

- `sp-34court` — DONE c328c1a
- `sp-bound` — DONE b99b349
- `sp-baseline` — DONE afdef8b
- `sp-gears` — DONE d46d187
- `sp-switch` — DONE efcdb20
- Prompts pushed first: 9711d70. 5 generations used of 6, spare re-roll NOT needed, nothing parked.
- Phase D progress: 15/224. Index now 68 drills total.

### Chunk 17 — Phase D · Dani Ross · playbook drills

- `sp-wave` — DONE dece6b3
- `sp-runcut` — DONE c80fb2a
- `sp-daylight` — DONE 54989ce
- `sp-getpast` — DONE 8723979
- `sp-plantcut` — DONE 39443b3
- Prompts pushed first: 19089e9. 6 generations used of 6 (5 drills + 1 spare re-roll on sp-getpast: first take had faint wall lettering in the finish frames; re-roll clean, plain walls throughout). Nothing parked.
- Phase D progress: 20/224. Index now 73 drills total.

### Chunk 18 — Phase D · Dani Ross · playbook drills — DONE 2026-12-29

- `sp-stick` — DONE 23c1e8e
- `sp-quickfb` — DONE 6dece05
- `sp-5105` — DONE 98af5f8
- `sp-tdrill` — DONE cad60a0
- `sp-illinois` — DONE 4c95d84
- Prompts pushed first: 3929538. 5 generations used of 6 (one per drill), spare re-roll NOT used. Nothing parked. Multi-station drills scaled down to fit the 8 s clip (noted in each prompt).
- Phase D progress: 25/224. Index now 78 drills total.

### Chunk 19 — Phase D · Dani Ross · playbook drills

- `sp-fivecone`
- `sp-ladder`
- `sp-ladside`
- `sp-hurdleside`
- `sp-shuffleball`

### Chunk 20 — Phase D · Dani Ross · playbook drills

- `sp-balldrop`
- `sp-sidedrop`
- `sp-xpaint`
- `sp-stopshot`

### Chunk 21 — Phase D · Maya Cole · playbook drills

- `ju-pause`
- `ju-stepstretch`
- `ju-reach`
- `ju-latcone`
- `ju-fwdcone`

### Chunk 22 — Phase D · Maya Cole · playbook drills

- `ju-block`
- `ju-depthbox`
- `ju-seatedbox`
- `ju-latbound`
- `ju-stepknee`

### Chunk 23 — Phase D · Maya Cole · playbook drills

- `ju-soleus`
- `ju-mbthrow`
- `st-inch`
- `st-airsquat`
- `st-hiphinge`

### Chunk 24 — Phase D · Maya Cole · playbook drills

- `st-bridge`
- `st-slrdl`
- `st-slider`
- `st-revlunge`
- `st-sidelunge`

### Chunk 25 — Phase D · Maya Cole · playbook drills

- `st-pushup`
- `st-pushleg`
- `st-plank`
- `st-sideplank`
- `st-birddog`

### Chunk 26 — Phase D · Maya Cole · playbook drills

- `st-deadbug`
- `st-bear`
- `st-goblet`
- `st-boxsquat`
- `st-front`

### Chunk 27 — Phase D · Maya Cole · playbook drills

- `st-back`
- `st-rdl`
- `st-trapbar`
- `st-thrust`
- `st-walklunge`

### Chunk 28 — Phase D · Maya Cole · playbook drills

- `st-dbsplit`
- `st-stepup`
- `st-bench`
- `st-incline`
- `st-press`

### Chunk 29 — Phase D · Maya Cole · playbook drills

- `st-chin`
- `st-negchin`
- `st-hang`
- `st-dbrow`
- `st-bentrow`

### Chunk 30 — Phase D · Maya Cole · playbook drills

- `st-bandrow`
- `st-carry`
- `st-suitcase`
- `st-chop`
- `st-hay`

### Chunk 31 — Phase D · Theo Banks · playbook drills

- `co-shadowrope`
- `co-burpee`
- `co-skater`
- `co-shadowgame`
- `co-walk`

### Chunk 32 — Phase D · Theo Banks · playbook drills

- `co-loco`
- `co-rope`
- `co-1515`
- `co-1717`
- `co-918`

### Chunk 33 — Phase D · Theo Banks · playbook drills

- `co-3030`
- `co-sprint15`
- `co-17s`
- `co-lines`
- `co-partner`

### Chunk 34 — Phase D · Theo Banks · playbook drills

- `co-shuttleladder`
- `co-half`
- `co-tempo`
- `co-bikeeasy`
- `co-bikeint`

### Chunk 35 — Phase D · Theo Banks · playbook drills

- `co-bikethresh`
- `co-hill`
- `co-lunges`
- `co-steps`
- `co-reaction`

### Chunk 36 — Phase D · Theo Banks · playbook drills

- `co-ballsprint`
- `co-weave`
- `co-layups`
- `co-conegrab`
- `co-arc`

### Chunk 37 — Phase D · Theo Banks · playbook drills

- `co-sideshot`
- `co-2v2`

### Chunk 38 — Phase D · Lena Ortiz · playbook drills

- `mo-towel`
- `mo-toecurl`
- `mo-hipflex`
- `mo-9090`
- `mo-shinbox`

### Chunk 39 — Phase D · Lena Ortiz · playbook drills

- `mo-elbowinstep`
- `mo-legcross`
- `mo-straddle`
- `mo-kneechest`
- `mo-deepsquat`

### Chunk 40 — Phase D · Lena Ortiz · playbook drills

- `mo-catcow`
- `mo-child`
- `mo-cobra`
- `mo-downdog`
- `mo-tspine`

### Chunk 41 — Phase D · Lena Ortiz · playbook drills

- `mo-seatrot`
- `mo-hamstring`
- `mo-hamwalk`
- `mo-triangle`
- `mo-ytw`

### Chunk 42 — Phase D · Lena Ortiz · playbook drills

- `mo-angel`
- `mo-tri`
- `mo-breath`
- `mo-wallrock`
- `mo-anklemob`

### Chunk 43 — Phase D · Lena Ortiz · playbook drills

- `mo-calf`
- `mo-soleus`
- `mo-hipflexlie`
- `mo-itb`
- `mo-quad`

### Chunk 44 — Phase D · Lena Ortiz · playbook drills

- `mo-chest`
- `mo-lat`
- `mo-rollcalf`
- `mo-rollham`
- `mo-rollquad`

### Chunk 45 — Phase D · Lena Ortiz · playbook drills

- `mo-rollback`
- `mo-legsup`
- `mo-footroll`
- `pr-stand`
- `pr-rotate`

### Chunk 46 — Phase D · Lena Ortiz · playbook drills

- `pr-yreach`
- `pr-linejump`
- `pr-skate`
- `pr-latjump`
- `pr-cross`

### Chunk 47 — Phase D · Lena Ortiz · playbook drills

- `pr-adduct`
- `pr-legraise`
- `pr-toesquat`
- `pr-3dlunge`
- `pr-marble`

### Chunk 48 — Phase D · Lena Ortiz · playbook drills

- `pr-plankleg`
- `pr-sideplank`
- `pr-clam`
- `pr-hipabd`
- `pr-super`

### Chunk 49 — Phase D · Lena Ortiz · playbook drills

- `pr-run`
- `pr-zigback`
- `pr-hipout`
- `pr-testpartner`
- `pr-droplanding`

### Chunk 50 — Phase D · Lena Ortiz · playbook drills

- `pr-contact`
- `pr-nordic`
- `pr-copen`
- `pr-lungerot`
- `pr-slsquat`

### Chunk 51 — Phase D · Lena Ortiz · playbook drills

- `pr-stepdown`
- `pr-spanish`
- `pr-ankleband`
- `pr-calfecc`
- `pr-tib`

### Chunk 52 — Phase D · Lena Ortiz · playbook drills

- `pr-bandwalk`
- `pr-toss`
- `pr-ballroll`
- `pr-squeeze`

### Chunk 53 — Phase D · Nia Brooks · playbook drills

- `de-stance`
- `de-pushbreak`
- `de-feet`
- `de-lane`
- `de-hipturn`

### Chunk 54 — Phase D · Nia Brooks · playbook drills

- `de-arrows`
- `de-walltap`
- `de-push`
- `de-paint`
- `de-zigzag`

### Chunk 55 — Phase D · Nia Brooks · playbook drills

- `de-bandslide`
- `de-star`
- `de-chop`
- `de-csb`
- `de-czz`

### Chunk 56 — Phase D · Nia Brooks · playbook drills

- `de-crossrun`
- `de-sprintback`
- `de-3touch`
- `de-mirror`
- `de-leader`

### Chunk 57 — Phase D · Nia Brooks · playbook drills

- `de-says`
- `de-laneagility`
- `de-zigball`
- `de-wallpass`
- `de-trace`

### Chunk 58 — Phase D · Nia Brooks · playbook drills

- `de-jumpball`
- `de-manhole`
- `de-deny`
- `de-wallbox`
- `de-twoclose`

### Chunk 59 — Phase D · Nia Brooks · playbook drills

- `de-contest`
- `de-lehigh`
- `de-1v1close`
- `de-back1v1`

**End of plan: 58 chunks.** When a chunk finishes, the next session simply starts at the next chunk number — progress is tracked in `production-progress.md`.
