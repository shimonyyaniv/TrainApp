# Coach reference

Coaches are named, with areas of expertise. Each coach has a profile file here
(look, story, personality, signature) and a reference image to generate from.
Prompts name the coach needed; use that coach's profile and reference, never
another coach's.

## Coach Dani Ross — burst and speed coach
- Profile: `dani-ross.md`
- Reference: `reference.webp` (black tee and shorts, lime wristband on the left
  wrist, white high-tops and socks, dark studio)
- First clip: Wall drill (`content/drills/wall/`)

Use the reference as the character reference when generating a new drill clip
(e.g. in Muse) so every Dani Ross drill shows the same coach. End his clips
with a reset to a tall neutral stance and a short nod to camera.

Generation prompts for every drill are in `content/prompts/` (order and delivery rules in its README). Drills whose
`goals` include `first-step` are Dani Ross drills.

## Coach profile page (in the app)
Each coach also has a folder named by his slug, read by the app's coach profile page:

```
content/coach/
  index.json            list of coach slugs (the app reads this once)
  <slug>.md             profile for generating clips (Muse)
  reference.webp        Dani Ross reference image (Muse)
  <slug>/
    coach.json          manifest: name, role, goals, motto, story, intro clip status
    avatar.jpg          round face shown on the drill briefing (192×192)
    still.jpg           full-body still, shown until the intro clip is ready
    intro.mp4           intro clip: the coach's ~10 s pitch to camera
    intro-poster.jpg    first frame of the intro clip
```

- `goals`: the app skills he coaches. He leads every drill whose `goals` include one of them, and
  athletes meet him the first time they start a session for that skill.
- `intro.status`: `ready` plays `intro.mp4` (muted autoplay, tap for sound, plays once).
  Anything else shows `intro-poster.jpg` if it exists, else `still.jpg`.

### Delivering an intro clip
1. Put `intro.mp4` and `intro-poster.jpg` in `content/coach/<slug>/`.
2. Set `intro.status` to `ready` in `coach.json`. No code change.
3. Clip: vertical 9:16, 720×1280, H.264, about 10 s, AAC audio KEPT (he speaks), faststart, under ~3 MB.

### Adding a coach
Make `content/coach/<slug>/coach.json` (copy Dani's), add the slug to `index.json`.
