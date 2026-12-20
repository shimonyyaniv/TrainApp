# Train App: First Step

A basketball training web app for one athlete, focused on the **first step**, the explosive burst past a defender.

## What it does (v0.1)
- Onboarding: enter a name, pick a skill (First step for now; more skills coming)
- **Training** tab: start the session, Measure / Workout tiles, a monthly calendar with check marks and a streak
- **Results** tab: best burst time, improvement since the first test, recent tests
- Data is saved on the phone only (localStorage); no sign-up

## Coming next
1. Measurement: slow-motion video frame-count test (plus stopwatch entry)
2. Day-by-day drill program with an animated coach, per-set and session timers
3. Notifications and motivation
4. Video analysis (parked)

## Install on a phone
It's a static installable web app (PWA): no build step. Host the folder on any HTTPS static host
(e.g. GitHub Pages), open the URL in Safari/Chrome, then **Share → Add to Home Screen**.
It works offline after the first load.

Run locally: `python3 -m http.server 8000`, then open http://localhost:8000.
