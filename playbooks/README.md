# Practice library

One folder per practice. Each holds everything about that practice: the coach, how success is measured, the benchmark scores per level, the safety line and the drills. The app reads these files directly, so there is no build step.

| Practice | Coach | Drills here | Drills to pick from | Test |
|---|---|---|---|---|
| [First step](first-step/README.md) | Dani Ross | 35 | 35 | 5 m burst |
| [Jump High](vertical/README.md) | Maya Cole | 21 | 34 | Vertical jump |
| [Speed and agility](speed/README.md) | Dani Ross | 34 | 39 | Three-quarter court sprint |
| [Strength](strength/README.md) | Maya Cole | 38 | 45 | Pull-ups in a row |
| [Conditioning](conditioning/README.md) | Theo Banks | 32 | 33 | Yo-Yo test, level 1 |
| [Mobility and recovery](mobility/README.md) | Lena Ortiz | 38 | 44 | Knee to wall |
| [Injury prevention](prevention/README.md) | Lena Ortiz | 36 | 43 | Y balance score |
| [Defensive slides](defense/README.md) | Nia Brooks | 34 | 48 | Lane agility |

"Drills to pick from" includes drills shared from other practices.

## Files
```
playbooks/
  index.json            the practices, in order, and their groups on the home page
  sources.json          every publication, video or program we cite, once each
  <practice>/
    playbook.json       coach, goal, dose, safety, test, benchmarks, level bars
    drills.json         the drill library
    README.md           readable version. Written by the script, never by hand
content/coach/          who the coaches are: look, story, prompt, house rules
content/drills/<id>/    the coach clip of a drill, when it has one
scripts/check-playbooks.mjs   checks all of this and writes the READMEs
```

After any change run `node scripts/check-playbooks.mjs --write`. It stops on a missing source, an unknown tag, a duplicate id, two drills with the same icon, or benchmarks that are out of order.

## When a practice opens
`open` in `playbook.json` lists how many drills of each category need a coach clip before athletes can train the practice,
for example `{ "slide": 3, "closeout": 2 }`. Until then it shows as "Coming soon". Leave `open` out and the practice is always open.

## A drill
| Field | Meaning |
|---|---|
| `id` | Never change it. Athletes' saved history and the clip folders use it |
| `name`, `cat` | Name on screen, and a category listed in `cats` of the playbook |
| `goals` | Practices that may pick this drill. Always includes its own |
| `trains` | Qualities it builds |
| `equip` | Equipment ids from `drills.js`. The drill only appears when the athlete has all of them |
| `how` | Exactly 3 short steps |
| `levels` | Exactly 3 levels, each with `label`, `sets`, `work` and `rest` in seconds, optional `note` |
| `cue` | Optional signal during the work: `beep`, `beeps`, `arrow` or `arrow4` |
| `icon` | `pose`, `props` and `gear` from `icons.js`. Every drill has its own icon |

### Tags
| Tag | Values | Use |
|---|---|---|
| `difficulty` | 1 beginner, 2 easy, 3 medium, 4 hard, 5 very hard | Very hard drills, and hard ones with high impact, stay out until the athlete has done 4 sessions of that practice |
| `effort` | low, medium, high | Balance a session or a week |
| `impact` | none, low, medium, high | Landing load. Keep high impact away from games and sore knees |
| `body` | body parts | What it works |
| `with` | solo, partner | Who is needed |
| `place` | home, outside, court, gym | Where it fits |
| `minutes` | number | Rough length at level 1 |
| `minAge` | number | Youngest age we suggest. Our own judgement, not from a source |
| `season` | off-season, pre-season, in-season, playoffs | When it fits |
| `careIf` | body parts | Skip or go easy with pain there. The briefing shows it |
| `supervise` | true | Only with a coach who knows the lift. The briefing shows it, and it stays out for the first 4 sessions |

The app uses `difficulty`, `impact`, `equip`, `body`, `with`, `careIf` and `supervise` today. The rest is there for the season schedule.

### Source
Every drill says where it came from. `match` tells how sure we are:

| `match` | Meaning |
|---|---|
| `same` | We opened the source and it shows this drill |
| `variation` | We opened the source and it shows a close version |
| `book` | The source is a book. The page has not been checked |
| `supports` | The source supports this type of training, not this exact drill |
| `own` | Our own drill |
| `none` | A source is still needed |

Sets, work and rest times and the three levels are our own choices unless the drill says otherwise. How-to steps are in our own words.

## Benchmarks
`bench` is the ladder on the results page. `bars` are the scores that open each app level, lowest first, and the first one is only the floor of the progress bar. `evidence` says if they are published or our estimate, and `benchNote` explains it to the athlete. Practices without good numbers per playing level use their own level names in `tiers`.

## Adding a practice
1. Make `playbooks/<id>/playbook.json` and `drills.json`. Copy the closest practice.
2. Write at least 30 drills, each with tags, an icon and a source.
3. Add new sources to `sources.json`.
4. Add the id to a group and to `practices` in `index.json`.
5. Add the id to `goals` in a coach's `coach.json`, or add a coach (see `content/coach/README.md`).
6. Run `node scripts/check-playbooks.mjs --write`, then raise `CACHE` in `sw.js`.

A test where the athlete types a number needs no code. A filmed test does.
