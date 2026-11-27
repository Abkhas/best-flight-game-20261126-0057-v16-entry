// flight.js — DELTA LINE v16: deterministic autopilot + manual flight.
// Written fresh. flightStateAt(t) is the single source of truth: the
// screenshots, the HUD, the record and the live game all read it. The
// flight is a scripted river sortie: takeoff, low river leg, supply drop,
// debris strike (the float leak), the Village 2 evacuation (the cover
// moment), the river leg, a graded water landing with a current, rollout.
// The plane flies toward -Z (downstream, toward the monsoon front).
import { MISSION, keyAt, clamp, lerp } from './config.js';

export const SORTIE_END = MISSION.sortieEnd;

// [t, z, y(m), speedKt, hdgDeg, bankDeg, pitchDeg, vsFpm, throttlePct]
const KEYS = [
  [0, 2000, 0, 0, 0, 0, 0, 0, 100],
  [12, 1850, 8, 55, 0, 0, 6, 800, 100],
  [30, 1500, 120, 85, 0, 0, 2, 300, 75],
  [60, 800, 120, 85, 0, 0, 0, 0, 70],
  [75, 450, 110, 80, 0, 0, 0, -100, 70],
  [90, 100, 100, 75, 0, -4, 0, -100, 65],
  [120, -400, 90, 70, 0, -6, 0, -150, 60],
  [150, -700, 80, 65, 0, -6, 0, -150, 60],
  [180, -1000, 60, 60, 0, -6, -2, -300, 50],
  [210, -1150, 25, 55, 8, -4, -3, -350, 40],
  [240, -1200, 0, 45, 8, 0, 0, -232, 30],
  [270, -1250, 0, 25, 0, 0, 0, 0, 20],
  [300, -1300, 0, 0, 0, 0, 0, 0, 0],
];

function interp(t) {
  const tt = clamp(t, 0, SORTIE_END);
  if (tt <= KEYS[0][0]) return KEYS[0].slice(1);
  for (let i = 1; i < KEYS.length; i++) {
    if (tt <= KEYS[i][0]) {
      const a = KEYS[i - 1], b = KEYS[i];
      const f = (tt - a[0]) / (b[0] - a[0]);
      return a.slice(1).map((v, j) => lerp(v, b[j + 1], f));
    }
  }
  return KEYS[KEYS.length - 1].slice(1);
}

export function flightStateAt(t) {
  const [z, y, speedKt, hdg, bank, pitch, vsFpm, throttle] = interp(t);
  const tt = clamp(t, 0, SORTIE_END);
  const fuelPct = keyAt(MISSION.fuelKey, tt);
  const leaked = tt >= MISSION.leakT;
  const enginePct = leaked ? 82 : 100;
  const floatPct = leaked ? 55 : 100;
  // The river flows downstream (toward -Z); the current is visible as
  // drifting debris. The landing crabs 8 deg into the current + wind.
  const crabDeg = tt >= 180 && tt <= 240 ? 8 : 0;
  const frontInS = MISSION.frontArrivalT - tt;
  const village3InS = MISSION.village3DrownT - tt;
  return {
    x: 0,
    y,
    z,
    hdg,
    speedKt,
    throttle,
    fuelPct,
    enginePct,
    floatPct,
    heatPct: leaked ? 71 : 48,
    bank,
    pitch,
    vsFpm,
    crabDeg,
    onGround: y <= 0.5 && tt >= 240,
    t: tt,
    windHdg: MISSION.windHdg,
    windKt: MISSION.windKt,
    altFt: Math.round(y * 3.28084),
    aglFt: Math.round(y * 3.28084),
    leaked,
    frontInS,
    village3InS,
    // Mission progress at this moment.
    villagesDone: tt >= 120 ? 2 : tt >= 60 ? 1 : 0,
    evacuees: tt >= 120 ? 12 : 0,
    drops: tt >= 60 ? 1 : 0,
  };
}

// Manual flight: take over from the autopilot state. Arrow keys bank/pitch,
// W/S throttle. The plane keeps flying north along the river; the float
// leak (once it has happened) keeps the left list.
export function makeManual(st0) {
  const st = { ...st0 };
  return {
    step(input, dt) {
      const bankRate = 26 * dt;
      if (input.left) st.bank = clamp(st.bank - bankRate, -28, 28);
      if (input.right) st.bank = clamp(st.bank + bankRate, -28, 28);
      if (!input.left && !input.right) st.bank = lerp(st.bank, st.leaked ? -6 : 0, 0.06);
      if (input.up) st.pitch = clamp(st.pitch - 14 * dt, -8, 10);
      if (input.down) st.pitch = clamp(st.pitch + 14 * dt, -8, 10);
      if (!input.up && !input.down) st.pitch = lerp(st.pitch, 0, 0.08);
      if (input.throttleUp) st.throttle = clamp(st.throttle + 30 * dt, 0, 100);
      if (input.throttleDown) st.throttle = clamp(st.throttle - 30 * dt, 0, 100);
      st.speedKt = clamp(st.speedKt + (st.throttle - 52) * 0.35 * dt, 0, 110);
      st.vsFpm = st.pitch * 90 + (st.throttle - 55) * 6;
      st.y = Math.max(0, st.y + (st.vsFpm / 60) * 0.3048 * dt);
      const hdgRad = ((st.hdg + st.bank * 0.35) * Math.PI) / 180;
      const dist = (st.speedKt * 0.514444 * dt);
      st.x += Math.sin(hdgRad) * dist;
      st.z -= Math.cos(hdgRad) * dist;
      st.x = clamp(st.x, -380, 380);
      st.t = Math.min(st.t + dt, SORTIE_END);
      st.fuelPct = keyAt(MISSION.fuelKey, st.t);
      if (st.t >= MISSION.leakT) { st.leaked = true; st.enginePct = 82; st.floatPct = 55; }
      st.frontInS = MISSION.frontArrivalT - st.t;
      st.village3InS = MISSION.village3DrownT - st.t;
      st.altFt = Math.round(st.y * 3.28084);
      st.aglFt = st.altFt;
      st.crashed = st.y <= 0.5 && st.speedKt > 55 && st.t < 240;
      if (st.y <= 0.5 && st.t >= 240) st.onGround = true;
      return st;
    },
  };
}
