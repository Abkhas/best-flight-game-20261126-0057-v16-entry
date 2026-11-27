// config.js — DELTA LINE v16: mission constants (written fresh).
// A floatplane on a wide river delta in a monsoon: supply + evacuate 5
// villages, then a graded water landing with a current — before the
// monsoon front hits. Bright daylight. The river is the world.
export const MISSION = {
  title: 'DELTA LINE',
  subtitle: 'RIVER DELTA SUPPLY + EVACUATION — MONSOON',
  // Timeline (seconds). The front arrives at T+420; the cover moment is
  // T+120, so the front clock reads 05:00 there. Village 3 drowns at
  // T+255, so its clock reads 02:15 at the cover moment.
  frontArrivalT: 420,
  village3DrownT: 255,
  sortieEnd: 300,
  coverT: 120,
  cockpitT: 96,
  // Fuel keyframes (percent) — reconciled with the HUD + record.
  fuelKey: [
    [0, 60],
    [120, 26],
    [240, 18],
    [300, 14],
  ],
  // Wind from the monsoon front (crosswind from the west).
  windHdg: 280,
  windKt: 18,
  // The five villages (z along the river; the plane flies toward -Z).
  // Compressed spacing so the villages ahead of the cover moment (z=-400)
  // read at contact-sheet size: Village 2 is 200 m ahead (visible, large),
  // Village 3 is 700 m ahead, Village 4 is 1200 m ahead. (First version:
  // the villages were 1200 m apart and read as tiny dots or not at all.)
  villages: [
    { id: 1, name: 'VILLAGE 1', verb: 'SUPPLY DROP', z: 800, roof: 0xd94f30, status: 'done', note: 'FOOD + MEDICINE' },
    { id: 2, name: 'VILLAGE 2', verb: 'EVACUATE FAMILY', z: -600, roof: 0x2e7f8a, status: 'now', note: '12 ABOARD' },
    { id: 3, name: 'VILLAGE 3', verb: 'MEDICAL', z: -1100, roof: 0xc9a227, status: 'next', note: 'DROWNING — FIRST UNDER' },
    { id: 4, name: 'VILLAGE 4', verb: 'FUEL CACHE', z: -1600, roof: 0x8a5a2e, status: 'next', note: 'FUEL DRUMS' },
    { id: 5, name: 'VILLAGE 5', verb: 'SURVEY', z: -2100, roof: 0x5a7d2e, status: 'next', note: 'FLOOD LINE PHOTOS' },
  ],
  // Landing zone on the river (between Village 2 and Village 3).
  landingZ: -1200,
  // The float leak: debris strikes the left float at T+75.
  leakT: 75,
  // The decision (live at the cover moment).
  decision: {
    title: 'RIVER OR LAKE',
    opt1: '1 LAND RIVER · SHORT, CURRENT, DEBRIS · +$480',
    opt2: '2 DIVERT LAKE · CALM WATER · LONGER · +$220',
    auto: 'AUTO · LAND IN 5 S',
  },
  // The graded river landing (the record).
  landing: {
    grade: 'A 88',
    fpm: -232,
    zoneM: 4,
    crabDeg: 8,
    onRails: 5,
    flareFt: 6,
    glidepathDeg: 3.0,
  },
  drop: { gradePct: 92, heightFt: 394 },
  // Score components (must sum to the record score).
  score: { drop: 800, evacuate: 1200, landing: 1000, onRails: 200, fuel: 200 },
};

export const SCORE_TOTAL =
  MISSION.score.drop + MISSION.score.evacuate + MISSION.score.landing +
  MISSION.score.onRails + MISSION.score.fuel;

export function deg2rad(d) { return (d * Math.PI) / 180; }
export function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
export function lerp(a, b, f) { return a + (b - a) * f; }
// Piecewise-linear interpolation over [t, value] keyframes.
export function keyAt(keyframes, t) {
  if (t <= keyframes[0][0]) return keyframes[0][1];
  for (let i = 1; i < keyframes.length; i++) {
    if (t <= keyframes[i][0]) {
      const [t0, v0] = keyframes[i - 1];
      const [t1, v1] = keyframes[i];
      return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
    }
  }
  return keyframes[keyframes.length - 1][1];
}
export function fmtClock(sec) {
  const s = Math.max(0, Math.round(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
