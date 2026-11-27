# DELTA LINE — River Delta Supply + Evacuation

A floatplane on a wide river delta in a monsoon delivers supplies to flooded
villages + evacuates people, then lands on the river before the monsoon front
hits — with a float leak that threatens the water landing itself.

## The flight (deterministic autopilot, T+300 s)

| Time | Event |
|---|---|
| T+0 | Takeoff off the river |
| T+60 | DROP — supplies to Village 1, 92% ON TARGET (+800) |
| T+75 | DEBRIS STRIKE — left float holed, FLOAT LEAK 55%, lists left |
| T+120 | EVACUATE — Village 2 family aboard, 12 ABOARD (+1200) — **the cover moment** |
| T+120 | DECISION — RIVER OR LAKE, fuel 26%, AUTO LAND IN 5 S |
| T+180 | FINAL — on the 3.0° glidepath to the river, crab 8° |
| T+240 | LANDED river — **GRADE A 88**, -232 FPM, zone +4 m, crab 8°, ON RAILS x5 |
| T+300 | Sortie end — 2 of 5 villages, 12 aboard, fuel 14% |

**Score: 3,400** (drop 800 + evacuate 1200 + landing 1000 + on-rails 200 + fuel 200).

## The five villages (a campaign, different verbs)

1. Village 1 — SUPPLY DROP (food + medicine) ✓ done
2. Village 2 — EVACUATE FAMILY (12 aboard) ● now
3. Village 3 — MEDICAL (the first village to drown — under in 02:15 at the cover moment)
4. Village 4 — FUEL CACHE (fuel drums)
5. Village 5 — SURVEY (flood-line photos)

## The devices

- **Hard deadline:** MONSOON FRONT IN 05:00 + RIVER RISES — VILLAGE 3 UNDER IN 02:15
- **Damage as handling:** FLOAT LEAK — LEFT FLOAT 55% · LISTS LEFT (the plane visibly lists left, the pilot holds right aileron, the radio names the technique) + ENGINE 82% · POWER -10%
- **Decision with costs:** RIVER OR LAKE — 1 LAND RIVER · +$480 / 2 DIVERT LAKE · +$220 — AUTO · LAND IN 5 S · FUEL 26%
- **Graded water landing with a current:** EST GRADE A 88 · CRAB 8° · GLIDEPATH 3.0° · ZONE +4 M · ON RAILS x5
- **Bright daylight:** a sunlit river (glitter path + reflections + a visible current), green mangrove banks, warm stilt villages, a dark front wall on the far horizon. The aircraft is the brightest, most-built object in the frame.

## Play

`node serve.ts` serves `game/` on http://localhost:8080. Arrow keys / WASD fly
the plane (the autopilot flies the sortie until you take over). R/F throttle.

## Capture

`node capture.mjs` flies the record headlessly and stages the 4 shots +
`record.json` + `checks.json` + `contact-sheet.jpg`.
