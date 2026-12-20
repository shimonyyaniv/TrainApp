# Train App: First Step

A basketball training web app for one athlete, focused on the **first step**, the explosive burst past a defender.

## What it does (v0.1)
- Onboarding: enter a name, pick a skill (First step for now; more skills coming)
- **Training** tab: start the session, Measure / Workout tiles
- **Results** tab: best burst time, improvement since the first test, progress graph, all measurements
- **Measurement** (Measure on the Burst exercise card): setup guide (5 m marks, phone 4-5 m away on its side),
  record in-app after a 10-second countdown with beeps (or pick a Slo-Mo video), scrub to the first-movement and finish frames, save. Each measurement adds a point
  to the graph (x = measurement #1, #2, #3...); the list below shows each one's date. Stopwatch entry as a fallback.
- Data is saved on the phone only (localStorage); no sign-up

## Coming next
1. Day-by-day drill program with an animated coach, per-set and session timers
2. Notifications and motivation
3. Video analysis (parked)

## Install on a phone
It's a static installable web app (PWA): no build step. Host the folder on any HTTPS static host
(e.g. GitHub Pages), open the URL in Safari/Chrome, then **Share → Add to Home Screen**.
It works offline after the first load.

Run locally: `python3 -m http.server 8000`, then open http://localhost:8000.
