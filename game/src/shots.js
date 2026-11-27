// shots.js — DELTA LINE v16: shot modes + camera director (written fresh).
// Each ?shot= mode is a flown moment, not a posed diorama: the autopilot's
// state at that time drives the plane, the camera and the HUD numbers.
// The cover camera is a close 3/4 rear-side chase so the plane is BIG and
// CENTERED (>=1/2 frame) with the nose visible to the side (not a flat
// astern view) — and the river + villages + the front wall read ahead of it.
import * as THREE from 'three';
import { MISSION, deg2rad } from './config.js';

export const SHOTS = {
  cover: { t: MISSION.coverT, cam: 'chase', hud: true },
  cockpit: { t: MISSION.cockpitT, cam: 'cockpit', hud: true },
  board: { t: MISSION.coverT, cam: 'scenic', hud: false, screen: 'board' },
  title: { t: MISSION.coverT, cam: 'scenic', hud: false, screen: 'title' },
};

const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

function frameVectors(hdgDeg) {
  const h = deg2rad(hdgDeg);
  _fwd.set(Math.sin(h), 0, -Math.cos(h));
  _right.set(Math.cos(h), 0, Math.sin(h));
  return { fwd: _fwd, right: _right, up: _up };
}

// Chase: close 3/4 rear-side view. The plane fills ~1/2 the frame,
// centred, the nose visible to the side, the river + villages + the front
// wall readable past it. The camera is on the LEFT side so the LEFT float
// (the leak) is visible — the damage must read on the airframe, not only
// in the panel + the radio. The sun is behind the camera (south), so the
// plane's camera-facing side is lit — never a silhouette.
export function chaseCamera(camera, st) {
  const { fwd, right, up } = frameVectors(st.hdg);
  // Pulled back (fwd -19.5, up +4.6) so the whole plane is in frame — the
  // -17 version cut the right wingtip + the tail fin off, the -22 version
  // made the plane too small (~1/3 frame). -19.5 is the sweet spot (~1/2).
  const pos = new THREE.Vector3(st.x, st.y, st.z)
    .addScaledVector(fwd, -19.5)
    .addScaledVector(right, -6.5)
    .addScaledVector(up, 4.6);
  camera.position.copy(pos);
  const look = new THREE.Vector3(st.x, st.y, st.z)
    .addScaledVector(fwd, 30)
    .addScaledVector(up, -2.5);
  camera.lookAt(look);
}

// Cockpit: pilot's seat, high enough to look OVER the nose (the nose is a
// thin strip at the bottom, not a blob). The bright river + villages + the
// front read through the windscreen; the floats are visible ahead. The 3D
// dashboard stays hidden — the DOM gauge row is the panel.
export function cockpitCamera(camera, st) {
  const { fwd, right, up } = frameVectors(st.hdg);
  const pos = new THREE.Vector3(st.x, st.y, st.z)
    .addScaledVector(fwd, 1.6)
    .addScaledVector(right, -0.3)
    .addScaledVector(up, 1.7);
  camera.position.copy(pos);
  const look = new THREE.Vector3(st.x, st.y, st.z)
    .addScaledVector(fwd, 140)
    .addScaledVector(up, -5);
  camera.lookAt(look);
}

// Scenic: high 3/4 view over the delta — the river, the villages, the
// front wall on the horizon (the board/title backdrop).
export function scenicCamera(camera, st, t) {
  camera.position.set(900, 620, 2600);
  camera.lookAt(-200, 40, -2400);
}
