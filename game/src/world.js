// world.js — DELTA LINE v16: the river delta world (written fresh).
// Bright daylight by construction: a sunlit river (the dominant surface),
// green mangrove banks, 5 distinct stilt villages, a dark monsoon front
// wall on the far northern horizon (a deadline visual, NOT a ceiling), a
// bright blue sky with white cumulus. The sun is high + behind the camera
// (south), so the aircraft is lit from above and from the camera side —
// never backlit (a backlit aircraft is a silhouette, the v15 failure).
import * as THREE from 'three';
import { MISSION } from './config.js';

const RIVER_HALF = 400; // river x in [-400, 400]
const RIVER_Z0 = 4200, RIVER_Z1 = -12500;

function lam(color, opts = {}) {
  return new THREE.MeshLambertMaterial({ color, ...opts });
}
function phong(color, opts = {}) {
  return new THREE.MeshPhongMaterial({ color, ...opts });
}

function makeHouse(roofColor, wallColor = 0xb98a56) {
  const g = new THREE.Group();
  // Stilts.
  const stiltMat = lam(0x6e4f2a);
  for (const [sx, sz] of [[-2.2, -1.6], [2.2, -1.6], [-2.2, 1.6], [2.2, 1.6]]) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 5, 6), stiltMat);
    s.position.set(sx, 2.5, sz);
    g.add(s);
  }
  // Body (warm wood) + pyramid roof (coloured).
  const body = new THREE.Mesh(new THREE.BoxGeometry(5.4, 3.4, 4.4), lam(wallColor));
  body.position.y = 6.7;
  g.add(body);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.6, 4), lam(roofColor));
  roof.position.y = 9.7;
  roof.rotation.y = Math.PI / 4;
  g.add(roof);
  // A lit window (warm, reads at contact-sheet size).
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.9), new THREE.MeshBasicMaterial({ color: 0xffd76a }));
  win.position.set(0, 6.9, 2.25);
  g.add(win);
  return g;
}

function makeVillage(v) {
  const g = new THREE.Group();
  const side = v.id % 2 === 0 ? 1 : -1; // alternate banks
  // Close to the river (not far up the bank) so the villages read at
  // contact-sheet size; scaled up 1.8x so a house is a visible cluster.
  const bx = side * (RIVER_HALF - 105);
  const S = 1.8;
  // 6-8 houses in a loose cluster along the bank.
  const n = 6 + (v.id % 3);
  for (let i = 0; i < n; i++) {
    const h = makeHouse(v.roof);
    const a = (i / n) * Math.PI * 2;
    h.position.set(bx + Math.cos(a) * 30 * side - 14 * side, 0, v.z + Math.sin(a) * 38);
    h.rotation.y = (i * 1.3) % Math.PI;
    h.scale.setScalar(S);
    g.add(h);
  }
  // A wooden dock reaching into the river.
  const dock = new THREE.Mesh(new THREE.BoxGeometry(56, 0.6, 5), lam(0x7a5a34));
  dock.position.set(side * (RIVER_HALF - 28), 1.6, v.z);
  g.add(dock);
  // Village-specific feature (each village visually distinct).
  if (v.id === 1) {
    // Supply drop zone: a bright green circle on the bank + a parachute.
    const zone = new THREE.Mesh(new THREE.CircleGeometry(16, 24), new THREE.MeshBasicMaterial({ color: 0x37d67a }));
    zone.rotation.x = -Math.PI / 2;
    zone.position.set(side * (RIVER_HALF - 130), 3.1, v.z + 18);
    g.add(zone);
    const chute = new THREE.Mesh(new THREE.ConeGeometry(5, 4.2, 8, 1, true), lam(0xff8c42, { side: THREE.DoubleSide }));
    chute.position.set(side * (RIVER_HALF - 130), 30, v.z + 18);
    g.add(chute);
    const crate = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 2.6), lam(0xc9a227));
    crate.position.set(side * (RIVER_HALF - 130), 25, v.z + 18);
    g.add(crate);
  } else if (v.id === 2) {
    // Evacuation: people (small figures) waiting on the dock, near the river.
    const personMat = lam(0xe84c3d);
    for (let i = 0; i < 5; i++) {
      const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 2.0, 3, 6), i % 2 ? personMat : lam(0x2e7f8a));
      p.position.set(side * (RIVER_HALF - 52 - i * 4), 3.6, v.z + 6 - i * 2);
      g.add(p);
    }
  } else if (v.id === 3) {
    // Medical: a white house with a red cross + water at its stilts.
    const med = makeHouse(0xd94f30, 0xf2ead8);
    med.position.set(bx - 20 * side, -1.2, v.z - 12);
    g.add(med);
    const crossMat = new THREE.MeshBasicMaterial({ color: 0xd21f2b });
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.8, 0.2), crossMat);
    c1.position.set(bx - 20 * side, 7.4, v.z - 9.7);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.4, 0.2), crossMat);
    c2.position.set(bx - 20 * side, 7.4, v.z - 9.7);
    g.add(c1, c2);
  } else if (v.id === 4) {
    // Fuel cache: red/yellow drums stacked by the dock.
    const drumCols = [0xd21f2b, 0xc9a227, 0xd21f2b, 0x2e7f8a];
    drumCols.forEach((c, i) => {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 3.0, 10), lam(c));
      d.position.set(side * (RIVER_HALF - 120) + (i % 2) * 3.4, 4.4, v.z + 8 + Math.floor(i / 2) * 3.6);
      g.add(d);
    });
  } else {
    // Survey: a tall tower with a platform.
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.0, 26, 8), lam(0x5a4632));
    tower.position.set(bx, 15, v.z);
    g.add(tower);
    const plat = new THREE.Mesh(new THREE.BoxGeometry(6, 0.8, 6), lam(0x8a5a2e));
    plat.position.set(bx, 28, v.z);
    g.add(plat);
  }
  return g;
}

export function buildWorld(scene) {
  // --- Sky + sun -------------------------------------------------------
  scene.background = new THREE.Color(0x7ec0ee);
  scene.fog = new THREE.Fog(0x9fc8ee, 6000, 22000);
  const hemi = new THREE.HemisphereLight(0xcfe8ff, 0x3d6b3a, 0.95);
  scene.add(hemi);
  // The sun: warm, high, from the south (behind the camera) — it lights
  // the aircraft's top and camera-facing side, never backlights it.
  const sun = new THREE.DirectionalLight(0xfff2cf, 2.4);
  sun.position.set(600, 1400, 2600);
  scene.add(sun);
  const sunFill = new THREE.DirectionalLight(0xbfd9ff, 0.5);
  sunFill.position.set(-800, 500, -1200);
  scene.add(sunFill);
  // A visible sun disc (the brightest element) + white cumulus.
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(90, 24), new THREE.MeshBasicMaterial({ color: 0xfff8d0, fog: false }));
  sunDisc.position.set(900, 1500, 5200);
  sunDisc.lookAt(0, 0, 0);
  scene.add(sunDisc);
  const cloudMat = lam(0xffffff);
  for (let i = 0; i < 14; i++) {
    const c = new THREE.Group();
    // 5 overlapping spheres (not a single flat ellipse) so a cloud reads
    // as a puff, not a flat white oval.
    for (let j = 0; j < 5; j++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(55 + (j % 3) * 32, 10, 8), cloudMat);
      s.scale.y = 0.55;
      s.position.set(j * 62 - 120 + (j % 2) * 24, j * 18 - 10, (j % 2 ? 18 : -14));
      c.add(s);
    }
    c.position.set(-2600 + (i % 7) * 850, 900 + (i % 4) * 160, 3000 - Math.floor(i / 7) * 6500);
    scene.add(c);
  }

  // --- The river (the dominant surface) --------------------------------
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(RIVER_HALF * 2, RIVER_Z0 - RIVER_Z1, 1, 1),
    phong(0x1f8a8a, { shininess: 120, specular: 0x9fe8e8 })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0, (RIVER_Z0 + RIVER_Z1) / 2);
  scene.add(water);
  // Sun-glitter path: a broken band of bright highlights running down the
  // river toward the camera (the sun's reflection). Without this the water
  // reads as a flat blue plane (the v14 failure, on water). Bigger +
  // brighter quads, two bands, so the shimmer reads at contact-sheet size.
  const glitterMat = new THREE.MeshBasicMaterial({ color: 0xfff2b0 });
  const glitter = new THREE.Group();
  for (let i = 0; i < 220; i++) {
    const w = 6 + Math.random() * 16;
    const q = new THREE.Mesh(new THREE.PlaneGeometry(w, 3 + Math.random() * 5), glitterMat);
    q.rotation.x = -Math.PI / 2;
    // The glitter band widens toward the camera (perspective). A denser
    // band near the plane (z -400..-1400) so the water shimmers where the
    // eye is — the first version read as a flat teal plane.
    const z = i < 90 ? -300 - Math.random() * 1300 : 3800 - Math.random() * 15000;
    const spread = 30 + (3800 - z) * 0.014;
    q.position.set((Math.random() - 0.5) * spread * 2, 0.25, z);
    glitter.add(q);
  }
  scene.add(glitter);
  // Current streaks: long thin light streaks along the river (the flow).
  // Subtle (opacity 0.3) — the first version (0.5) read as white lane
  // markings on the water.
  const streakMat = new THREE.MeshBasicMaterial({ color: 0x9fe8e8, transparent: true, opacity: 0.3 });
  for (let i = 0; i < 40; i++) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 60 + Math.random() * 120), streakMat);
    s.rotation.x = -Math.PI / 2;
    s.position.set((Math.random() - 0.5) * 640, 0.2, 3800 - Math.random() * 14000);
    scene.add(s);
  }

  // --- Banks (green mangroves, textured, not a flat green plane) -------
  const bankMat = lam(0x3d7a3a);
  for (const side of [-1, 1]) {
    const bank = new THREE.Mesh(new THREE.PlaneGeometry(4200, RIVER_Z0 - RIVER_Z1, 1, 1), bankMat);
    bank.rotation.x = -Math.PI / 2;
    bank.position.set(side * (RIVER_HALF + 2100), 2, (RIVER_Z0 + RIVER_Z1) / 2);
    scene.add(bank);
    // A lighter waterline strip where the bank meets the river.
    const shore = new THREE.Mesh(new THREE.PlaneGeometry(60, RIVER_Z0 - RIVER_Z1, 1, 1), lam(0x6a9a4a));
    shore.rotation.x = -Math.PI / 2;
    shore.position.set(side * (RIVER_HALF + 30), 2.1, (RIVER_Z0 + RIVER_Z1) / 2);
    scene.add(shore);
  }
  // Mangrove trees (instanced cones + trunks) + reeds along the waterline.
  const trunkMat = lam(0x5a4632);
  const leafMat = lam(0x2e6b2e);
  const trunkGeo = new THREE.CylinderGeometry(0.7, 1.1, 14, 6);
  const leafGeo = new THREE.ConeGeometry(7, 20, 7);
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, 320);
  const leaves = new THREE.InstancedMesh(leafGeo, leafMat, 320);
  const m = new THREE.Matrix4();
  let ti = 0;
  for (let i = 0; i < 320; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (RIVER_HALF + 90 + Math.random() * 1900);
    const z = RIVER_Z0 - Math.random() * (RIVER_Z0 - RIVER_Z1);
    const s = 0.7 + Math.random() * 1.1;
    m.makeScale(s, s, s);
    m.setPosition(x, 2 + 7 * s, z);
    trunks.setMatrixAt(ti, m);
    m.setPosition(x, 2 + 16 * s, z);
    leaves.setMatrixAt(ti, m);
    ti++;
  }
  scene.add(trunks, leaves);
  const reedMat = lam(0x7fae4e);
  const reedGeo = new THREE.ConeGeometry(0.5, 5, 5);
  const reeds = new THREE.InstancedMesh(reedGeo, reedMat, 500);
  for (let i = 0; i < 500; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (RIVER_HALF + 4 + Math.random() * 22);
    const z = RIVER_Z0 - Math.random() * (RIVER_Z0 - RIVER_Z1);
    m.makeScale(1, 0.8 + Math.random() * 0.9, 1);
    m.setPosition(x, 3.5, z);
    reeds.setMatrixAt(i, m);
  }
  scene.add(reeds);

  // --- The 5 villages --------------------------------------------------
  for (const v of MISSION.villages) scene.add(makeVillage(v));

  // --- Landing zone: orange buoys on the river -------------------------
  const buoyMat = phong(0xff6a1a, { shininess: 60 });
  for (const [bx, bz] of [[-14, -1180], [14, -1180], [-14, -1220], [14, -1220]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(2.2, 10, 8), buoyMat);
    b.position.set(bx, 1.2, bz);
    scene.add(b);
  }
  // A faint glidepath line (the approach, visible on final).
  const gp = new THREE.Mesh(new THREE.PlaneGeometry(2, 260), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.55 }));
  gp.rotation.x = -Math.PI / 2;
  gp.position.set(0, 0.35, -1330);
  scene.add(gp);

  // --- The monsoon front: a dark wall on the far northern horizon ------
  // Low + distant + FLAT (it occupies the horizon band, not the sky over
  // the river). Its darkness makes the bright river + aircraft read
  // brighter. (First version: the blobs were too big/high and read as a
  // row of giant dark balloons — now smaller, flatter, lower, further.)
  const front = new THREE.Group();
  const frontMat = lam(0x465064);
  for (let i = 0; i < 11; i++) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(300 + (i % 3) * 120, 10, 8), frontMat);
    c.scale.y = 0.32;
    c.position.set(-4800 + i * 960, 210 + (i % 2) * 60, -11800);
    front.add(c);
  }
  // A lighter top edge (the sun catching the front's top) — a soft grey,
  // not a yellow line (the yellow read as a stray line).
  const edge = new THREE.Mesh(new THREE.BoxGeometry(10200, 18, 40), new THREE.MeshBasicMaterial({ color: 0xc8d4e0 }));
  edge.position.set(0, 330, -11780);
  front.add(edge);
  scene.add(front);

  // --- Drifting debris (the visible current) ---------------------------
  const debrisMat = lam(0x4a3626);
  const debris = new THREE.Group();
  const debrisMeshes = [];
  for (let i = 0; i < 26; i++) {
    const d = new THREE.Mesh(new THREE.BoxGeometry(2 + Math.random() * 3, 0.8, 1.5 + Math.random() * 2), debrisMat);
    d.position.set((Math.random() - 0.5) * 620, 0.5, 3000 - Math.random() * 9000);
    d.rotation.y = Math.random() * Math.PI;
    debris.add(d);
    debrisMeshes.push(d);
  }
  scene.add(debris);

  // --- The plane's reflection on the water (a dark ellipse that follows)
  const refl = new THREE.Mesh(
    new THREE.CircleGeometry(1, 20),
    new THREE.MeshBasicMaterial({ color: 0x0a2e33, transparent: true, opacity: 0.35 })
  );
  refl.rotation.x = -Math.PI / 2;
  refl.scale.set(16, 9, 1);
  scene.add(refl);

  // --- The wake (behind the floats when the plane is on the water) ------
  const wake = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 90),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })
  );
  wake.rotation.x = -Math.PI / 2;
  wake.visible = false;
  scene.add(wake);

  return {
    update(st, t) {
      // Debris drifts downstream (toward -Z) — the current, visible.
      for (const d of debrisMeshes) {
        d.position.z -= 0.55;
        if (d.position.z < -11000) d.position.z = 3800;
      }
      // The reflection follows the plane (only when it is low).
      if (st.y < 160) {
        refl.visible = true;
        refl.position.set(st.x, 0.3, st.z);
        const s = Math.max(0.55, 1 - st.y / 260);
        refl.scale.set(20 * s + 4, 11 * s + 2, 1);
        refl.material.opacity = 0.45 * s;
      } else {
        refl.visible = false;
      }
      // The wake shows when the plane is on the water.
      if (st.y <= 1 && st.speedKt > 5) {
        wake.visible = true;
        wake.position.set(st.x, 0.4, st.z + 48);
        wake.material.opacity = Math.min(0.5, st.speedKt / 90);
      } else {
        wake.visible = false;
      }
      // The glitter shimmers (a slow pulse so the water reads as alive).
      glitter.children.forEach((q, i) => {
        q.material = glitterMat;
        q.scale.x = 1 + 0.12 * Math.sin(t * 1.7 + i * 1.3);
      });
    },
  };
}
