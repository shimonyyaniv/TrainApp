# TrainApp design system: "Night"

The one visual language for every screen: a dark background, a single lime accent, Space Grotesk for headings and numbers, and Inter for text.
All the values live as CSS variables at the top of `app.css`. Use the variables and classes below rather than new colors or sizes.

## Color

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0e0f11` | App background, text on lime |
| `--card` | `#17191c` | Cards, list rows, sheets |
| `--card2` | `#23262b` | Icon tiles inside cards, chart grid |
| `--line` | `#2a2d33` | 1px card borders, inactive dashes |
| `--line2` | `#1f2226` | Tab bar top border |
| `--ink` | `#f4f4f1` | Main text |
| `--mute` | `#a3a6ac` | Secondary text, labels, units |
| `--orange` (accent) | `#c6f432` | Lime: the one accent. Primary buttons, the featured card, active tab, highlights |
| `--orange-ink` | `#0e0f11` | Text and buttons placed on lime |
| `--accent-soft` | lime at 14% | Gain pills, chart area fill |

The accent variable keeps its old name `--orange` so existing rules didn't need renaming. Treat it as "accent".
Lime is the only accent color: no second brand color. Good news (gains, bests, the next level) is shown in lime.

## Type

| Role | Font | Size / weight |
|---|---|---|
| Page greeting (`h1`) | Space Grotesk | 42px / 700, letter-spacing -1.5px |
| Page title (Results) | Space Grotesk | 34px / 700 |
| Card title | Space Grotesk | 32px / 700, -1px |
| Section title | Space Grotesk | 18px / 700 |
| Big result number | Space Grotesk | 96–132px / 700, tight tracking. The unit is small and muted. |
| Stat number | Space Grotesk | 22–48px / 700, unit at about 0.4× in `--mute` |
| Button | Space Grotesk | 17px / 700 |
| Body | Inter | 15–16px / 400 |
| Label, meta | Inter | 12–13px / 400–600, `--mute` |

## Radius

`--r-card` 28px (featured card) · `--r-panel` 24px (Results card) · `--r-tile` 20px (list cards, week, benchmarks) · `--r-btn` 16px (buttons, rows, stat strip) · `--r-chip` 12px (segmented tabs, icon tiles) · `--r-pill` 999px (pills).

## Components

- **Header**: `.top` with `.brand` (a lime `.logo` square holding the bolt, plus "TrainApp"), and a round settings button `.iconbtn.round`.
- **Featured skill card**: `.excard`. A lime card with a `.pill` (kick label), the illustration (only before the first test), the title and the blurb. Then either a dark banner (`.minibanner`: baseline or re-test) or the dark stat strip (`.exstats`: Baseline · Best · Faster/Higher by, with the gain in lime). Then two buttons: `.btn.ink` (Start workout) and `.btn.outline` (Measure).
- **Up next row**: `.upnext`. A dark card holding a `.uicon` (a 56px lime icon on `--card2`), `.utxt` (title plus muted subtitle) and a chevron. Tapping it makes that skill the featured card.
- **Week progress**: `.wdash`. 22×8 dashes, lime when done, `--line` when not.
- **Segmented control**: `.skilltabs`. The active segment is lime with dark text.
- **Results card**: `.rcard`. A label, the big best number, a `.gpill` gain pill (up arrow), and the chart.
- **Chart**: the line is lime at 3px with a soft lime area fill beneath. The baseline is a dashed grey line with a label. For lower-is-better skills the y axis is flipped, so improvement always goes up ("Faster is higher"). The x axis is the measurement number.
- **List row**: `.row`. A dark card holding a small `.uicon.sm` (video or stopwatch), a title and meta, and the value on the right. The selected row gets a lime border.
- **Buttons**: `.btn` is the primary (lime fill, dark text), `.btn.ghost` the secondary (dark card, 1px border), `.btn.ink` dark on lime, `.btn.outline` a dark 2px outline on lime. All are 54px tall with a 16px radius.
- **Result screen**: `.done`. A dark screen with a lime `.pill` above the number ("Baseline set" or "New personal best"). A personal best turns the number lime and adds lime and white confetti.
- **Attempt bar**: `.attbar`. Uppercase "ATTEMPT 2 OF 3" with three dashes (done = dim lime, current = lime). It sits under the header on every measure screen, and the best attempt is tagged `BEST` in lime.
- **Workout player**: the work phase is full lime with dark text, rest is black, and ghost buttons are outlined in the current text color.
- **Benchmarks**: `.bench`. The athlete's row is a lime bar inside the ladder.
- **Streak chips**: `.streakrow` with `.schip` pills under the greeting (day streak with a flame, rest token with a shield). A day the token covered shows a lime shield in the week strip (`.wd.grace`).
- **Level card**: `.lvcard` at the top of Training. Muted label, the level name in Space Grotesk 28px, a 6-segment `.lvbar` (lime when passed, a softer lime part-fill for progress to the next bar), Rookie and NBA at the ends, and the next bar in lime. A bar test due turns the footer into a lime `.lvcta.due` button.
- **Level up**: `.lvup`, a lime pill with an up arrow on the result screen.
- **Game day list**: `.plan.gd`. Each row has the part of the game as a small lime label, the drill name, and a `.swap` button.

- **Drill pictograms**: `icons.js`, `drillArt(id)`. A stick figure in the current text color plus muted props (`.dm`, 45% opacity) on a 44 grid. Shown in a `.dicon` tile (52px on `--card2`) in the session and game day lists, and as `.p-art` (76px) beside the drill name in the player. A new drill gets a line in `DRILL_ART` (a pose from `POSES` plus props).

## Rules

1. One accent. If something needs emphasis, it gets lime. Otherwise it stays `--ink` or `--mute`.
2. Every card has a 1px `--line` border on `--card`. The featured card is the only lime surface on a page.
3. Numbers are always Space Grotesk, and their unit is smaller and muted.
4. Touch targets are at least 44px, and buttons are 54px.
5. Dark mode only. The app is designed for one look.
- **Saved setups**: on "Before you start", the athlete's own setups sit above the suggested places under small uppercase `.plabel` labels, as `.place.mine` boxes (a lime dot before the name, the equipment list as the subtitle). When the ticked equipment matches no box, a dashed lime `.savebar` offers "Save this setup" (or "Update setup" / "Save as new" after changing a saved one). A selected saved setup shows a quiet `.savebar.saved` row with Rename and Delete. Setups live in localStorage under `setups`.
- **Session flow** (board → coach briefing → go): "Today's session" is a board with a lime hero card (minutes, place pill, drills / intensity / gear stats, category chips) over WARM-UP and MAIN lists; tapping a row opens its briefing. The coach briefing has one page per drill: a lime demo panel with the drill pictogram (Replay wiggles it until coach videos exist), level, sets / work / rest tiles and the how-to steps, with Previous, Next and Start workout in the bottom dock. The player has three looks: Get ready (dark, lime countdown ring, time left in the session, sound toggle, "first up" card), Work (whole screen lime, big seconds, coaching tip card) and Rest (dark ring, Next set and Then cards, +15 s). A thin segment bar on top shows progress across the drills. The sound toggle is stored as `mute`.
