// objectives.js — the expedition's objectives and the next-step hint.
// Three endings, each with live progress, plus one short hint telling the
// player what to do next. The hint is drawn under the chart so a new
// player always knows the next move without opening a manual.
// Progress is computed from the same state the HUD reads, so the numbers
// on screen can never disagree with the objectives panel.
import { CFG } from './config.js';
import { chartedPct, chartComplete } from './chart.js';
import { filedRelics, loggedWorlds } from './logbook.js';
import { unlockedDrives } from './drives.js';

// One objective per ending: name, target, current, done.
export function objectives(g, ledger, log) {
  const filedCredits = log.filter((e) => e.filed)
    .reduce((s, e) => s + e.payout, 0);
  return [
    {
      id: 'CARTOGRAPHER', label: 'Chart and file all 48 sectors',
      current: chartedPct(g), target: 100, unit: '%',
      done: chartComplete(g),
    },
    {
      id: 'PILGRIM', label: 'File 6 relics at the Far Beacon (H1)',
      current: filedRelics(log), target: CFG.PILGRIM_RELICS, unit: ' relics',
      done: filedRelics(log) >= CFG.PILGRIM_RELICS,
    },
    {
      id: 'MAGNATE', label: 'File 1,000 credits before year 150',
      current: filedCredits, target: CFG.MAGNATE_CREDITS, unit: ' cr',
      done: filedCredits >= CFG.MAGNATE_CREDITS,
    },
  ];
}
// The next step, in one line. Priority: sample the world under the ship,
// then ping to chart more, then file at a beacon, then chase an ending.
export function nextHint(g, st, ledger, log) {
  const sector = g.sectors.find((s) => s.code === st.shipSector);
  if (st.view === 'surface') {
    if (S_roverUnsampled(st)) return 'HOLD SPACE AT THE SITE TO SAMPLE — THEN LIFT OFF (ESC)';
    return 'SAMPLED. LIFT OFF (ESC) AND FLY TO THE NEXT WORLD.';
  }
  if (st.view === 'flight') {
    if (sector && sector.world) return 'FLY INTO THE GOLD ORBIT RING — SLOW BELOW 60 — PRESS ENTER TO LAND';
    if (sector && sector.beacon) return 'BEACON: PRESS ESC FOR THE CHART, THEN F TO FILE + REFUEL';
    return 'NO WORLD HERE — PRESS ESC FOR THE CHART AND PLAN A JUMP (J)';
  }
  const unfiled = log.filter((e) => !e.filed).length;
  const charted = chartedPct(g);
  if (unfiled >= 6 && sector && sector.beacon)
    return 'PRESS F TO FILE ' + unfiled + ' LOG ENTRIES BEFORE THE SHIP IS LOST';
  if (charted < 100 && ledger.energy >= CFG.PING_COST)
    return 'PRESS P TO PING — CHART THE DARK, BUT EACH PING WAKES SOMETHING';
  if (charted < 100)
    return 'ENERGY LOW — FLY TO A BEACON TO RECHARGE, THEN PING AGAIN';
  if (unfiled > 0)
    return 'CHART COMPLETE — FLY TO A BEACON AND PRESS F TO FILE IT ALL';
  return 'PICK AN ENDING: CARTOGRAPHER, PILGRIM, OR MAGNATE — THEN GO';
}
function S_roverUnsampled(st) {
  return st.rover && !st.rover.sampled;
}
// Drives progress line for the chart footer: which pairs are close.
export function drivesHint(g) {
  const filed = new Set();
  return g.drives.map((d) => {
    const got = d.pair.filter((r) => {
      const rel = g.relics.find((x) => x.id === r);
      return rel && rel.collected;
    }).length;
    return d.id + ' ' + got + '/2';
  }).join('  ');
}
