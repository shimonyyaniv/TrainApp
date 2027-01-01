# Coaches

Every coach is a fictional AI character with a look, a voice and an area of the game. All of them follow the same
[house rules](house-rules.md) (safety, how to talk to young athletes, how the staff works together).

| Coach | Role | Practices | Look and clips | Prompt | Images |
|---|---|---|---|---|---|
| Dani Ross | Burst and speed | First step, Speed and agility | [profile](dani-ross.md) | [prompt](dani-ross/prompt.md) | ready |
| Maya Cole | Jump and strength | Jump High, Strength | [profile](maya-cole.md) | [prompt](maya-cole/prompt.md) | ready |
| Theo Banks | Conditioning | Conditioning | [profile](theo-banks.md) | [prompt](theo-banks/prompt.md) | ready |
| Lena Ortiz | Mobility and injury prevention | Mobility and recovery, Injury prevention | [profile](lena-ortiz.md) | [prompt](lena-ortiz/prompt.md) | ready |
| Nia Brooks | Defense | Defensive slides | [profile](nia-brooks.md) | [prompt](nia-brooks/prompt.md) | ready |
| Sam Whitaker | Head coach | Plans the week, leads the staff | [profile](sam-whitaker.md) | [prompt](sam-whitaker/prompt.md) | ready |

Profile files (`<slug>.md`) hold the look, story, personality, signature, the reference image prompt and the intro script.
When you generate an image or clip, use that coach's profile and reference, never another coach's.
Coaches without images show their initials in the app until the files arrive.

## Coach Dani Ross — burst and speed coach
- Profile: `dani-ross.md`
- Reference: `reference.webp` (black tee and shorts, lime wristband on the left
  wrist, white high-tops and socks, dark studio)
- First clip: Wall drill (`content/drills/wall/`)

Use the reference as the character reference when generating a new drill clip
(e.g. in Muse) so every Dani Ross drill shows the same coach. End his clips
with a reset to a tall neutral stance and a short nod to camera.

Generation prompts for every drill are in `content/prompts/` (order and delivery rules in its README). Drills whose
`goals` include `first-step` or `speed` are Dani Ross drills.

## Coach profile page (in the app)
Each coach also has a folder named by its slug, read by the app's coach profile page:

```
content/coach/
  index.json            list of coach slugs (the app reads this once)
  <slug>.md             profile for generating clips (Muse)
  reference.webp        Dani Ross reference image (Muse)
  house-rules.md        rules every coach prompt starts with
  <slug>/
    prompt.md           persona prompt: attitude, how the coach works, what the coach never does
    coach.json          manifest: name, role, pronouns, goals, motto, story, intro clip status
    avatar.jpg          round face shown on the drill briefing (192×192)
    still.jpg           full-body still, shown until the intro clip is ready
    intro.mp4           intro clip: ~10 s pitch to camera
    intro-poster.jpg    first frame of the intro clip
```

- `head: true` marks the head coach, who leads no drills. `index.json` names the head coach under `head`.
- `goals`: the practices this coach leads (`playbooks/<id>/`). A coach leads every drill of those practices, and
  athletes meet the coach the first time they start a session for that skill.
- `intro.status`: `ready` plays `intro.mp4` (muted autoplay, tap for sound, plays once).
  Anything else shows `intro-poster.jpg` if it exists, else `still.jpg`.
- `motivation` (optional): a longer talk to camera, same fields as `intro`. `ready` shows it as "Before you train" on the
  coach's page, with normal video controls and sound. It loads only when tapped.

### Delivering an intro clip
1. Put `intro.mp4` and `intro-poster.jpg` in `content/coach/<slug>/`.
2. Set `intro.status` to `ready` in `coach.json`. No code change.
3. Clip: vertical 9:16, 720×1280, H.264, about 10 s, AAC audio KEPT (the coach speaks), faststart, under ~3 MB.

### Adding images for a new coach
Make the reference image from the prompt in `<slug>.md`, save it as `<slug>/reference.webp`, then add `avatar.jpg` and
`still.jpg` to the folder and set `"avatar": "avatar.jpg"` and `"image": "still.jpg"` in `coach.json`.

### Adding a coach
Make `content/coach/<slug>/coach.json` (copy Dani's), a `prompt.md` and a `<slug>.md` profile, add the slug to `index.json`.
