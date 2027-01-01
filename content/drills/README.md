# Drill content

Each drill that has its own media gets a folder here named by its id in `playbooks/<practice>/drills.json` (game-day drills are in `drills.js`).
The drill's rules (sets, levels, how-to steps) stay there; this folder holds what an athlete watches and what we learn about the drill.

```
content/drills/
  index.json          list of drill ids that have a folder (the app reads this once)
  <id>/
    drill.json        manifest: status, video, poster, cues, notes
    video.mp4         coach demo clip (short, muted loop, 9:16)
    poster.jpg        still frame shown before the video plays and when offline
    notes.md          running notes and feedback on the drill and its media
```

## drill.json
- `status`: `ready` shows the video in the coach briefing. Anything else (e.g. `video-pending-upload`) shows only the poster.
- `video`, `poster`: file names inside the drill's folder.
- `cues`: short coaching points the clip shows (for later on-screen captions).

## Adding a drill's media
1. Make `content/drills/<id>/` with `drill.json`, `poster.jpg` and `video.mp4`.
2. Set `status` to `ready`.
3. Add the id to `index.json`. The app offers a drill only once it is listed here, so add it last.
4. Keep clips short (around 8 s, 720×1280, H.264, no audio track needed, under about 3 MB).

## Offline
The service worker precaches `index.json`, every `drill.json` and poster (small).
Videos are not cached: they stream when online, and offline the briefing falls back to the poster.

## Coach look
Coaches live in `content/coach/` (profile + reference image). Use the drill's coach for every new clip so the coach stays the same person and outfit. Generation prompts for every drill are in `content/prompts/`.
