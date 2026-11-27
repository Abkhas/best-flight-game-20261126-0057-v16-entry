// hud.js — DELTA LINE v16: the DOM HUD + board + title screens.
// Written fresh. The cover spec (§d): exactly 5 elements + the gauge row,
// world ≥60% of the frame, ≤4 text blocks, no overlap, no stacked banners.
// The HUD is compact and at the edges — the river + the plane dominate.
import { MISSION, fmtClock } from './config.js';

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

export function buildHud() {
  const hud = el('div', 'hud');
  // Top-center: the hard deadline clock (the only top element).
  const deadline = el('div', 'deadline');
  deadline.innerHTML = '<span class="dl-main"></span><span class="dl-sub"></span>';
  hud.appendChild(deadline);
  // Top-left: the village checklist (5 jobs, different verbs).
  const checklist = el('div', 'checklist');
  checklist.innerHTML = '<div class="chk-head"></div>' + MISSION.villages.map((v, i) => `<div class="chk-line" data-i="${i}"></div>`).join('');
  hud.appendChild(checklist);
  // Top-right: damage states (with consequences).
  const damage = el('div', 'damage');
  damage.innerHTML = '<div class="dmg-line dmg-float"></div><div class="dmg-line dmg-eng"></div><div class="dmg-line dmg-fuel"></div>';
  hud.appendChild(damage);
  // Right-center: ONE decision panel (two numbered options + costs).
  const decision = el('div', 'decision');
  decision.innerHTML = '<div class="dec-title"></div><div class="dec-opt"></div><div class="dec-opt"></div><div class="dec-auto"></div>';
  hud.appendChild(decision);
  // Bottom-center: the graded banner (the LARGEST text on the cover).
  const banner = el('div', 'banner');
  banner.innerHTML = '<span class="bn-main"></span><span class="bn-sub"></span>';
  hud.appendChild(banner);
  // ONE radio line (the technique call for the float leak).
  const radio = el('div', 'radio');
  hud.appendChild(radio);
  // Speed / altitude tapes (edges).
  const tapeL = el('div', 'tape tape-l');
  tapeL.innerHTML = '<div class="tval"></div><div class="tlab">KT</div>';
  hud.appendChild(tapeL);
  const tapeR = el('div', 'tape tape-r');
  tapeR.innerHTML = '<div class="tval"></div><div class="tlab">FT</div>';
  hud.appendChild(tapeR);
  // Bottom gauge row (compact, one row).
  const gaugerow = el('div', 'gaugerow');
  gaugerow.innerHTML = '<div class="thinline"></div><div class="gaugeflex">' +
    ['SPD', 'ALT', 'HDG', 'FUEL', 'ENG', 'FLOAT', 'RIVER', 'SCORE'].map((l) =>
      `<div class="gauge"><div class="gval" data-g="${l}"></div><div class="glabel">${l}</div></div>`).join('') +
    '</div>';
  hud.appendChild(gaugerow);
  document.getElementById('game').appendChild(hud);
  return { hud, deadline, checklist, damage, decision, banner, radio, tapeL, tapeR, gaugerow };
}

export function updateHud(ui, st) {
  // Deadline clock (top-center).
  ui.deadline.querySelector('.dl-main').textContent = `MONSOON FRONT IN ${fmtClock(st.frontInS)}`;
  ui.deadline.querySelector('.dl-sub').textContent =
    st.village3InS > 0 ? `RIVER RISES — VILLAGE 3 UNDER IN ${fmtClock(st.village3InS)}` : 'VILLAGE 3 UNDER WATER';
  // Checklist (top-left).
  ui.checklist.querySelector('.chk-head').textContent = `SUPPLY ${st.villagesDone} OF 5`;
  MISSION.villages.forEach((v, i) => {
    const line = ui.checklist.querySelector(`.chk-line[data-i="${i}"]`);
    const mark = st.villagesDone > i ? '✓' : st.villagesDone === i ? '●' : '○';
    const tag = st.villagesDone > i ? '' : st.villagesDone === i ? ' (NOW)' : v.id === 3 && st.villagesDone === 2 ? ' (NEXT — DROWNING)' : '';
    line.textContent = `${mark} ${v.name} — ${v.verb}${tag}`;
    line.classList.toggle('active', st.villagesDone === i);
  });
  // Damage (top-right).
  ui.damage.querySelector('.dmg-float').textContent = st.leaked
    ? `FLOAT LEAK — LEFT FLOAT ${st.floatPct}% · LISTS LEFT`
    : 'FLOATS OK · NO LEAK';
  ui.damage.querySelector('.dmg-eng').textContent = st.leaked
    ? `ENGINE ${st.enginePct}% · POWER -10%`
    : `ENGINE ${st.enginePct}%`;
  ui.damage.querySelector('.dmg-fuel').textContent = `FUEL ${Math.round(st.fuelPct)}%`;
  // Decision (right-center) — live from T+105 (the cover moment is T+120).
  // Shortened option lines so the text fits the panel (the first version
  // clipped "DEBRIS" at the panel's right edge).
  const decLive = st.t >= 105 && st.t <= 240;
  ui.decision.style.display = decLive ? 'block' : 'none';
  if (decLive) {
    ui.decision.querySelector('.dec-title').textContent = MISSION.decision.title;
    const opts = ui.decision.querySelectorAll('.dec-opt');
    opts[0].textContent = '1 LAND RIVER · SHORT, CURRENT · +$480';
    opts[1].textContent = '2 DIVERT LAKE · CALM, LONGER · +$220';
    ui.decision.querySelector('.dec-auto').textContent = `${MISSION.decision.auto} · FUEL ${Math.round(st.fuelPct)}%`;
  }
  // Graded banner (bottom-center, the largest text).
  const L = MISSION.landing;
  ui.banner.querySelector('.bn-main').textContent = `GRADE ${L.grade} · RIVER LANDING · ON RAILS x${L.onRails}`;
  ui.banner.querySelector('.bn-sub').textContent =
    st.villagesDone >= 2 ? 'SUPPLY DOWN — VILLAGE 2 FED · 12 ABOARD'
    : st.villagesDone >= 1 ? 'SUPPLY DOWN — VILLAGE 1 FED'
    : 'EN ROUTE — VILLAGE 1 AHEAD';
  // Radio (the technique line for the leak).
  ui.radio.textContent = st.leaked
    ? 'RIVER CONTROL — HOLD RIGHT AILERON, SHE LISTS LEFT ON THE LEAK'
    : 'RIVER CONTROL — RIVER CLEAR, DROP ZONE GREEN';
  // Tapes.
  ui.tapeL.querySelector('.tval').textContent = Math.round(st.speedKt);
  ui.tapeR.querySelector('.tval').textContent = st.altFt;
  // Gauge row.
  const g = ui.gaugerow.querySelectorAll('.gval');
  const vals = {
    SPD: `${Math.round(st.speedKt)}`,
    ALT: `${st.altFt}`,
    HDG: `${String(Math.round(st.hdg)).padStart(3, '0')}°`,
    FUEL: `${Math.round(st.fuelPct)}%`,
    ENG: `${st.enginePct}%`,
    FLOAT: st.leaked ? `${st.floatPct}%` : 'OK',
    RIVER: '+2.4KT',
    SCORE: `${MISSION.score.drop + MISSION.score.evacuate + MISSION.score.landing + MISSION.score.onRails + MISSION.score.fuel}`,
  };
  g.forEach((elx) => { elx.textContent = vals[elx.dataset.g] ?? ''; });
  ui.gaugerow.querySelector('.thinline').textContent =
    `EST GRADE ${MISSION.landing.grade} · CRAB ${MISSION.landing.crabDeg}° · GLIDEPATH ${MISSION.landing.glidepathDeg.toFixed(1)}° · ZONE +${MISSION.landing.zoneM} M`;
}

export function buildBoardScreen(record) {
  const s = el('div', 'screen board');
  const L = MISSION.landing;
  s.innerHTML = `
    <div class="board-head">DELTA LINE — CAMPAIGN BOARD</div>
    <div class="board-cols">
      <div class="board-col">
        <div class="board-title">5 VILLAGES — THE CAMPAIGN</div>
        ${MISSION.villages.map((v) => `<div class="logline">${v.id}. ${v.name} — ${v.verb} · ${v.note}</div>`).join('')}
        <div class="board-title" style="margin-top:14px">RIVER CHART</div>
        <div class="logline">RIVER RISES — VILLAGE 3 UNDER IN 02:15<br>CURRENT +2.4 KT DOWNSTREAM · DEBRIS DRIFTING<br>LANDING ZONE — BUOYS AT -1200 M · GLIDEPATH 3.0°</div>
      </div>
      <div class="board-col">
        <div class="board-title">FLIGHT RECORDER</div>
        ${record.log.map((l) => `<div class="logline">${l}</div>`).join('')}
        <div class="board-title" style="margin-top:14px">GRADED RIVER LANDING</div>
        <div class="stat">GRADE <b>${L.grade}</b> · CRAB ${L.crabDeg}° · GLIDEPATH ${L.glidepathDeg.toFixed(1)}°<br>ZONE +${L.zoneM} M · FLARE ${L.flareFt} FT · ${L.fpm} FPM · ON RAILS x${L.onRails}</div>
      </div>
      <div class="board-col">
        <div class="board-title">RADIO LOG — RIVER CONTROL</div>
        <div class="logline">"RIVER CLEAR, DROP ZONE GREEN"<br>"HOLD RIGHT AILERON, SHE LISTS LEFT ON THE LEAK"<br>"FLOAT 55% — NO WATER LANDING ON LEFT"<br>"RIVER OR LAKE — YOUR CALL, DELTA ONE"</div>
        <div class="board-title" style="margin-top:14px">SCORE</div>
        <div class="stat">DROP <b>+${MISSION.score.drop}</b> · EVACUATE <b>+${MISSION.score.evacuate}</b><br>LANDING <b>+${MISSION.score.landing}</b> · ON RAILS <b>+${MISSION.score.onRails}</b><br>FUEL <b>+${MISSION.score.fuel}</b> · TOTAL <b>${record.score}</b></div>
      </div>
    </div>
    <div class="board-foot">MONSOON FRONT IN 05:00 · 12 ABOARD · FUEL 26% AT THE DECISION · LEFT FLOAT 55%</div>`;
  s.style.display = 'none';
  document.getElementById('game').appendChild(s);
  return s;
}

export function buildTitleScreen() {
  const s = el('div', 'screen title');
  s.innerHTML = `
    <div class="title-main">DELTA LINE</div>
    <div class="title-sub">RIVER DELTA SUPPLY + EVACUATION — MONSOON</div>
    <div class="title-verbs">TAKE OFF · FLY LOW · DROP · LOAD · LAND ON WATER</div>
    <div class="title-menu">5 VILLAGES · MONSOON FRONT IN 05:00 · RIVER OR LAKE — +$480 / +$220</div>
    <div class="title-foot">A FLOATPLANE · A RISING RIVER · A LEAKING FLOAT · PRESS ENTER TO FLY</div>`;
  s.style.display = 'none';
  document.getElementById('game').appendChild(s);
  return s;
}
