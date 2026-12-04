// shots.js — scripted, seeded states for the 4 screenshots.
// All four shots come from ONE run's logic (same seed, same tables), with
// numbers that reconcile across shots: shot 2 (28/48, LOG 12, YEAR 49)
// -> shot 3 (28/48, LOG 14, sample at Quill Reach) -> shot 1 (30/48,
// LOG 14, YEAR 63, ping ring from E3) -> shot 4 (CARTOGRAPHER, 21 worlds,
// relics 9/12, drives 4/6, YEAR 141). Payouts are computed by the same
// formula the game uses, so the results table adds up to the total.
// Run twice -> byte-identical: no Date.now, no Math.random, fixed seed.
import { CFG, ringMult } from './config.js';
import { buildGalaxy, sectorByCode } from './galaxy.js';
import { chartedCount } from './chart.js';
import { logEntry } from './logbook.js';
import { newShip } from './ship.js';
import { newRover } from './rover.js';
import { planJump } from './jump.js';
import { worldById } from './data/worlds.js';
import { resultsData } from './endings.js';

// Payout for sampling a world: base x blind x outer-ring. Same formula
// as the live game (see main.js sampleWorld).
export function payoutFor(g, world, blind) {
  const sector = sectorByCode(g, world.sector);
  let p = CFG.PAYOUT_BASE[world.kind];
  if (blind) p *= CFG.PAYOUT_BLIND_MULT;
  p *= ringMult(sector.ring);
  return Math.round(p);
}
// The 28 charted sectors for shots 2-3: rings 0-2 minus F2 (kept unmapped
// so the planner can show the blind x2 jump), plus G1, G2, G3, H2.
function chart28(g) {
  const codes = g.sectors
    .filter((s) => s.ring <= 2 && s.code !== 'F2')
    .map((s) => s.code);
  for (const c of ['G2', 'G3', 'G1', 'H2']) codes.push(c);
  for (const c of codes) sectorByCode(g, c).charted = true;
  return codes.length; // 28
}
// Log entries for a list of world ids, all sampled while charted.
function logWorlds(S, ids, year) {
  for (const id of ids) {
    const w = worldById(S.g.worlds, id);
    const payout = payoutFor(S.g, w, false);
    const relic = w.relic && ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8', 'R9'].includes(w.relic)
      ? w.relic : null;
    S.log.push(logEntry(w, payout, { relic, blind: false, year }));
    w.sampled = true;
    if (relic) {
      const r = S.g.relics.find((x) => x.id === relic);
      if (r) r.collected = true;
    }
  }
}
// Shot 2: jump planner. Ship at Home D3, planning the blind jump to F2
// (Vesk): d=2, fuel 18, time 6.2y, payout x2, risk Drift Mines (Hz1 awake).
export function setupShot2(S) {
  chart28(S.g);
  S.shipSector = 'D3';
  S.ledger.year = 49;
  S.ledger.fuel = 62; S.ledger.energy = 28; S.ledger.credits = 214;
  logWorlds(S, [1, 2, 3, 4, 6, 7, 9, 10, 13, 15, 16, 17], 49);
  S.ledger.credits = S.log.reduce((s, e) => s + e.payout, 0);
  S.g.hazards.find((h) => h.id === 1).awake = true;
  S.plan = planJump(S.g, 'D3', 'F2', null, false);
  S.view = 'plan';
}
// Shot 3: rover on Quill Reach (B3, crystal). Sample just logged; the
// log grew from 12 to 14 (Quill Reach + Halden on the way in).
export function setupShot3(S) {
  chart28(S.g);
  S.shipSector = 'B3';
  S.ledger.year = 49;
  S.ledger.fuel = 44; S.ledger.energy = 28; S.ledger.credits = 289;
  logWorlds(S, [1, 2, 3, 4, 6, 7, 9, 10, 13, 15, 16, 17, 5, 18], 49);
  S.ledger.credits = S.log.reduce((s, e) => s + e.payout, 0);
  const world = worldById(S.g.worlds, 5);
  S.surfaceWorld = world;
  S.rover = newRover(world);
  S.rover.x = 1680; S.rover.sampled = true; S.rover.sampleT = CFG.SAMPLE_HOLD;
  S.view = 'surface';
}
// Shot 1 (cover): chart view, 30/48 charted (62%), ping ring expanding
// from the ship at E3, LOG 14/24, YEAR 63.
export function setupShot1(S) {
  chart28(S.g);
  for (const c of ['G4', 'G5']) sectorByCode(S.g, c).charted = true;
  S.shipSector = 'E3';
  S.ledger.year = 63;
  S.ledger.fuel = 58; S.ledger.energy = 24; S.ledger.credits = 289;
  logWorlds(S, [1, 2, 3, 4, 6, 7, 9, 10, 13, 15, 16, 17, 5, 18], 63);
  S.ledger.credits = S.log.reduce((s, e) => s + e.payout, 0);
  S.ping.ring = { sector: 'E3', t: 0.45, radius: 1 };
  S.ping.noise = 2;
  S.view = 'chart';
}
// Shot 4: results — CARTOGRAPHER, chart 100% filed, 21 worlds, relics 9/12
// (R1-R9 filed), drives 4/6, YEAR 141. Credits = the payout column sum.
export function setupShot4(S) {
  for (const s of S.g.sectors) { s.charted = true; s.filed = true; }
  S.shipSector = 'H1';
  S.ledger.year = 141;
  S.ledger.fuel = 40; S.ledger.energy = 40;
  const ids = [];
  for (let i = 1; i <= 20; i++) ids.push(i);
  ids.push(22);
  logWorlds(S, ids, 141);
  for (const e of S.log) e.filed = true;
  // Drives: GLIDE, FOLD, LANTERN, GHOST unlocked (relic pairs R1-R8 filed).
  for (const d of S.g.drives.slice(0, 4)) { d.unlocked = true; }
  S.g.drives[0].active = true;
  S.ledger.credits = S.log.reduce((s, e) => s + e.payout, 0);
  S.ledger.jumps = 31; S.ledger.pings = 14; S.ledger.refuels = 3;
  S.results = resultsData(S.g, S, S.ledger, S.log,
    { ending: 'CARTOGRAPHER', detail: 'CHART 100% FILED' }, null);
  S.view = 'results';
}
// Dispatch: build the scripted state for shot n (1-4).
export function setupShot(n, S) {
  if (n === 1) setupShot1(S);
  else if (n === 2) setupShot2(S);
  else if (n === 3) setupShot3(S);
  else if (n === 4) setupShot4(S);
  else throw new Error('unknown shot ' + n);
  return S;
}
