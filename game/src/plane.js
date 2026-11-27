// plane.js — DELTA LINE v16: the floatplane (written fresh).
// A de Havilland Beaver / Cessna 185 on floats: a bulky cabin, high wings,
// two floats with struts, a visible prop disc, a cargo door, a winch/hook.
// Built from DISTINCT parts with CORRECT proportions — SCALED, never
// stretched (the v14 "broken/stretched" failure), never a red block (v13),
// never a dark silhouette (v15). White/red livery: bright, high-contrast
// against the blue-green river. The left float carries the leak (a dark
// streak + spray) and the plane lists left from T+75.
import * as THREE from 'three';
import { deg2rad } from './config.js';

function mat(color, opts = {}) {
  return new THREE.MeshLambertMaterial({ color, ...opts });
}

export function buildPlane() {
  const plane = new THREE.Group();
  const white = mat(0xf2f4f6);
  const red = mat(0xd21f2b);
  const dark = mat(0x1a2a33);
  const grey = mat(0x9aa2a6);
  const glass = new THREE.MeshPhongMaterial({ color: 0x2a4a5a, shininess: 90, specular: 0x88bbcc });

  // --- Fuselage: a bulky cabin (a cylinder along Z + a cabin box) -------
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.85, 7.2, 12), white);
  fus.rotation.x = Math.PI / 2;
  fus.position.set(0, 0, 0.2);
  plane.add(fus);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.9, 3.6), white);
  cabin.position.set(0, 0.85, -0.6);
  plane.add(cabin);
  // Cockpit windows (small, dark blue — not a dark slab).
  const winF = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.9, 0.5), glass);
  winF.position.set(0, 1.25, -2.35);
  winF.rotation.x = -0.25;
  plane.add(winF);
  const winS = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.85, 1.6), glass);
  winS.position.set(1.18, 1.15, -0.9);
  plane.add(winS);
  const winS2 = winS.clone();
  winS2.position.x = -1.18;
  plane.add(winS2);
  // Red livery stripe along the fuselage.
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.5, 6.4), red);
  stripe.position.set(0, 0.15, 0.2);
  plane.add(stripe);
  // Nose cone + spinner.
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.4, 12), white);
  nose.rotation.x = -Math.PI / 2;
  nose.position.set(0, 0, -4.2);
  plane.add(nose);
  const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 10), red);
  spinner.rotation.x = -Math.PI / 2;
  spinner.position.set(0, 0, -5.1);
  plane.add(spinner);

  // --- High wing (span 14 m) + red tips --------------------------------
  const wing = new THREE.Mesh(new THREE.BoxGeometry(14, 0.32, 2.3), white);
  wing.position.set(0, 1.95, -0.4);
  plane.add(wing);
  for (const s of [-1, 1]) {
    const tip = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, 2.3), red);
    tip.position.set(s * 6.5, 1.95, -0.4);
    plane.add(tip);
    // Wing struts (high-wing bracing, a Beaver signature).
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.6, 6), grey);
    strut.position.set(s * 2.6, 0.7, -0.4);
    strut.rotation.z = s * 0.5;
    plane.add(strut);
  }

  // --- Tail: horizontal stabilizer + vertical fin (red) -----------------
  const stab = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.28, 1.5), white);
  stab.position.set(0, 0.5, 3.9);
  plane.add(stab);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.4, 1.9), red);
  fin.position.set(0, 1.5, 3.9);
  plane.add(fin);

  // --- Two floats with struts (the floatplane's signature) --------------
  const floats = {};
  for (const s of [-1, 1]) {
    const fl = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.5, 6.6, 10), grey);
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 0, 0);
    fl.add(body);
    // Tapered bow (the float's nose) + a step.
    const bow = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.6, 10), grey);
    bow.rotation.x = -Math.PI / 2;
    bow.position.set(0, 0, -4.0);
    fl.add(bow);
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.3, 0.8), mat(0x6a7276));
    step.position.set(0, -0.45, 0.6);
    fl.add(step);
    // A red stripe on the float.
    const fs = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.18, 5.4), red);
    fs.position.set(0, 0.3, 0);
    fl.add(fs);
    // Struts to the fuselage.
    for (const [sx, sz] of [[-0.3, -1.6], [0.3, -1.6], [-0.3, 1.4], [0.3, 1.4]]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.9, 6), grey);
      strut.position.set(sx, 1.15, sz);
      strut.rotation.x = s * 0.12;
      fl.add(strut);
    }
    fl.position.set(s * 1.7, -2.3, 0.2);
    plane.add(fl);
    floats[s < 0 ? 'left' : 'right'] = fl;
  }
  // THE LEAK: a dark streak along the left float + a spray cone behind it.
  const streak = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.5, 3.2), mat(0x14201f));
  streak.position.set(-0.4, -0.1, -1.2);
  floats.left.add(streak);
  const spray = new THREE.Mesh(
    new THREE.ConeGeometry(0.9, 3.2, 8, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
  );
  spray.rotation.x = Math.PI / 2 + 0.35;
  spray.position.set(-0.3, -0.6, 3.6);
  floats.left.add(spray);
  plane.userData.leakStreak = streak;
  plane.userData.leakSpray = spray;

  // --- Cargo door (right side) + winch/hook -----------------------------
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 1.4), red);
  door.position.set(1.18, 0.3, 0.9);
  plane.add(door);
  const winch = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.9), dark);
  winch.position.set(0, -1.15, 0.4);
  plane.add(winch);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.09, 6, 10, Math.PI * 1.4), dark);
  hook.position.set(0, -1.7, 0.4);
  hook.rotation.z = Math.PI * 0.8;
  plane.add(hook);

  // --- Prop: a visible disc (spins with wall time in main.js) -----------
  const prop = new THREE.Group();
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(1.95, 24),
    new THREE.MeshBasicMaterial({ color: 0x222222, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
  );
  prop.add(disc);
  for (const a of [0, Math.PI / 2]) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.7, 0.08), dark);
    blade.rotation.z = a;
    prop.add(blade);
  }
  prop.position.set(0, 0, -5.35);
  plane.add(prop);
  plane.userData.prop = prop;

  // A 3D dashboard (kept hidden — the DOM gauge row is the panel; a 3D
  // panel this close to the cockpit camera only reads as a dark blob).
  const dash = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 0.4), dark);
  dash.position.set(0, 0.9, -2.1);
  dash.visible = false;
  plane.add(dash);
  plane.userData.dash = dash;
  plane.userData.glass = [winF, winS, winS2];

  return plane;
}

export function posePlane(plane, st) {
  plane.position.set(st.x, st.y, st.z);
  // Heading 0 = facing -Z (downstream, toward the front). Bank is the
  // list (negative = left, from the float leak). Pitch is nose up/down.
  plane.rotation.set(0, 0, 0);
  plane.rotateY(deg2rad(st.hdg));
  plane.rotateX(deg2rad(st.pitch));
  plane.rotateZ(deg2rad(-st.bank));
  // The leak shows only once it has happened.
  const show = !!st.leaked;
  plane.userData.leakStreak.visible = show;
  plane.userData.leakSpray.visible = show;
}
