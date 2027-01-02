# Train App: First Step

A basketball training web app for one athlete, with 8 coached practices:
first step, jump high, speed and agility, strength, conditioning, mobility and recovery, injury prevention, defensive slides.
Each practice has its own coach, test, benchmarks and drill library in [`playbooks/`](playbooks/README.md). A head coach leads the staff.

Design: see [DESIGN.md](DESIGN.md) (the "Night" design system: dark, lime accent, Space Grotesk + Inter).

## What it does (v0.1)
- Onboarding: enter a name, pick a practice to start with
- **Results** tab: best burst time, improvement since the first test, progress graph, all measurements
- **Measurement** (Measure on the Burst exercise card): setup guide (5 m marks, phone 4-5 m away on its side),
  record in-app after a 10-second countdown with beeps (or pick a Slo-Mo video), scrub to the first-movement and finish frames, save. Each measurement is 3 attempts; the best one is saved (he can stop early and keep the best so far). Each measurement adds a point
  to the graph (x = measurement #1, #2, #3...); the list below shows each one's date. Stopwatch entry as a fallback.
- **Today** tab: the head coach's pick for the day (from simple load rules in `headPick()`), a row to switch practice, level, workout and week.
- **Practices** tab: every practice by group. Each opens a page with its goal, coach, level and full drill library, with filters. Every drill has
  its own page with steps, levels, gear and source. Six of them are measured by typing in a result (a sprint time,
  pull-ups, Yo-Yo distance and so on) after a short guide. First step and Jump High are filmed.
- **Coaches** tab: the head coach, the coaching staff, the practices each coach leads and the athlete's level in every one.
- **Jump High** card: its own drill program (plyometrics, jump technique, leg strength) and its own measurement.
  Film a max jump from the side, mark the take-off and landing frames, and the app works out the height from
  the time in the air (h = g·t²/8). Shown in inches with cm underneath; higher is better. A measured height can
  also be typed in. The Results tab switches between the practices, each with its own graph and history.
- Data is saved on the phone only (localStorage); no sign-up

- **Workout** (Start workout): asks where he trains (Home / Outside / Court / Gym) and what equipment he has,
  then builds a session (12 to 25 minutes, set per practice) from the practice library (`playbooks/`): 2 warm-ups plus main drills from
  different categories, only drills his equipment allows, preferring the drills he hasn't done for longest.
  The player runs each drill with a get-ready countdown, work/rest timers with beeps, set dots, and audio/visual
  cues for reaction drills. No question after each drill: a thumbs-down button on the drill screen flags a drill only if the athlete wants to, and the recap asks once "How did today feel?" (Too hard / Just right / Too easy). Drills with a coach clip show it next to the timer, muted with a sound toggle. Every session is remembered.
- **Schedule**: pick 2-5 training days a week and a time; the Training tab shows this week's plan with check marks
  and the next session. Reminders go into the phone's calendar (.ics with weekly repeat and alerts), so no server is needed.
- **Re-test prompts**: a "Get your baseline" banner before the first test, and a "Re-test day" banner every 4 sessions (every 4 to 6 weeks for conditioning, mobility and injury prevention).
- **Motivation**: every measurement is revealed with a drumroll; a personal best gets a dark "New personal best!" screen,
  confetti and a fanfare. 25 badges (personal bests, time milestones under 1.30/1.20/1.10/1.00 s, jump gains of +2/+4 in and 20/24/28/32 in clubs, workouts done,
  perfect week, week streaks, drill levels) and a week streak on the Results tab.
- **How you compare**: Results shows his best on a ladder against NBA, G League, NCAA D1 and high school varsity benchmarks, with the gap to the next level; each measurement shows the next level to reach.
- **Drill levels**: each drill has 3 levels; it moves up after 3 completions and down a level when thumbed down. The session answer tunes that: "Too hard" holds back that session's level-ups, "Too easy" moves every drill done (and not thumbed down) up a level.
- **Skill levels** (bar tests): most practices have 7 levels, named after where that performance plays: Rookie, Middle school, JV,
  Varsity, College D1, G League, NBA. A card at the top of Training shows the level and a progress bar to the next one.
  The first measurement places him; after that he moves up only by passing the next level's bar in a measurement.
  After 21 days without training or testing a skill (`BREAK_DAYS` in `app.js`) a bar test is due; failing it drops one level.
  Strength, conditioning, mobility and injury prevention have their own level names. Bars live in each `playbook.json`, which also says which numbers are estimates.
- **Streak with grace days**: the streak counts training days in a row. A missed planned day uses that week's rest token
  (`GRACE_PER_WEEK`); a second miss in the same week resets it. With no schedule, a third rest day in a row counts as a miss.
  The week strip marks a day the token covered.
- **Game day warm-up**: a short warm-up to do right before a game, one drill for each part of the game
  (move, spring, defense, burst, handles, finishing, shooting). Any drill can be swapped and the picks are saved.
  No rating or level changes; it counts toward the streak. The parts of the game and their drills are set per sport
  in `SPORTS` (`drills.js`), so a new sport brings its own list.

## What is open for the first launch
The app offers only drills that have a coach clip, which means the ids in `content/drills/index.json`. A practice with too few
clips for a proper session shows as "Coming soon". Adding a clip adds its drill, and opens the practice once the clips cover
the `open` list in its `playbook.json`, with no code change. Nothing is removed from the library.
`node scripts/check-playbooks.mjs` prints which practices are open and what the others still need.

## Practice library (`playbooks/`)
268 drills in 8 practices, plus 9 drills just for the game day warm-up in `drills.js`. Each drill has a category, tags (difficulty,
effort, impact, body parts, equipment and more), three how-to steps, 3 levels, an icon and a source. Descriptions are our own words.
See [playbooks/README.md](playbooks/README.md) for the format and for how to add a drill or a practice. After a change run
`node scripts/check-playbooks.mjs --write`.

## Drill content (`content/drills/`)
Drills with their own media get a folder by drill id: `drill.json` (status, video, poster, cues, notes), `video.mp4`,
`poster.jpg` and `notes.md` (running notes and feedback). `content/drills/index.json` lists them. The coach briefing
plays the video when `status` is `ready`, otherwise shows the poster, otherwise the pictogram. Posters are cached for
offline; videos stream. See [content/drills/README.md](content/drills/README.md). Coaches (profile +
reference image, persona prompt and shared house rules) are in [`content/coach/`](content/coach/README.md), and a generation prompt for every drill is in `content/prompts/`.

## Coming next
See [IDEAS.md](IDEAS.md) for the backlog of ideas.

## Install on a phone
It's a static installable web app (PWA): no build step. Host the folder on any HTTPS static host
(e.g. GitHub Pages), open the URL in Safari/Chrome, then **Share → Add to Home Screen**.
It works offline after the first load.

Run locally: `python3 -m http.server 8000`, then open http://localhost:8000.
