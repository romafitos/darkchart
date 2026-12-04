// hazards.js — runtime hazard effects. Data lives in data/hazards.js;
// this file is what each hazard DOES once it is awake.
// The Listener (Hz8) is the boss: it chases the ship and has a HUD bar.
import { CFG, cheb } from './config.js';
import { sectorByCode } from './galaxy.js';
import { sectorsWithin } from './data/sectors.js';
import { unchartAround } from './chart.js';

// Wake one hazard by id (used by the ping noise rule and by tests).
export function wakeHazard(g, id) {
  const h = g.hazards.find((x) => x.id === id);
  if (h) h.awake = true;
  return h;
}
export function awakeHazards(g) {
  return g.hazards.filter((h) => h.awake);
}
// Apply the per-jump effects of awake hazards that tax the jump itself.
// Called right after commitJump; returns a list of applied effect names.
export function applyJumpHazards(g, st, ledger) {
  const hit = [];
  // Comet Shoal: seeded 1-in-3 on jumps into ring>=2, cols A-C.
  const shoal = g.hazards.find((h) => h.id === 6);
  if (shoal && shoal.awake) {
    const s = sectorByCode(g, st.shipSector);
    if (s && s.ring >= CFG.COMET_RING_MIN && s.col <= 2) {
      const roll = (ledger.jumps * 2654435761 + g.seed) % 3;
      if (roll === 0) { ledger.hull = Math.max(0, ledger.hull - 1); hit.push('COMET SHOAL -1 HULL'); }
    }
  }
  // Void Static: un-charts the 3x3 around A3 when it wakes.
  const stat = g.hazards.find((h) => h.id === 5);
  if (stat && stat.awake && !stat.fired) {
    stat.fired = true;
    const n = unchartAround(g, stat.home, 1);
    if (n > 0) hit.push('VOID STATIC UN-CHARTED ' + n + ' SECTORS');
  }
  return hit;
}
// The Listener shares the ship's sector: -2 hull and -3 unfiled log entries.
export function listenerArrival(g, st, ledger, log) {
  const L = g.hazards.find((h) => h.id === 8);
  if (!L || !L.awake) return null;
  if (L.home !== st.shipSector) return null;
  ledger.hull = Math.max(0, ledger.hull - 2);
  let lost = 0;
  for (let i = log.length - 1; i >= 0 && lost < 3; i--) {
    if (!log[i].filed) { log.splice(i, 1); lost++; }
  }
  return { hullLost: 2, logLost: lost };
}
// Drift Mines (Hz1): 5 seeded mine positions in the sector's space view.
// Returns the mine list for the renderer and the collision test.
export function minesForSector(g, sector) {
  const h = g.hazards.find((x) => x.id === 1);
  if (!h || !h.awake || h.home !== sector) return [];
  const mines = [];
  for (let i = 0; i < CFG.MINE_COUNT; i++) {
    const hx = 200 + ((g.seed + i * 137) % 880);
    const hy = 120 + ((g.seed + i * 251) % 480);
    mines.push({ x: hx, y: hy, r: 14 });
  }
  return mines;
}
// Pulsar Beam (Hz7): a beam sweeps space view every 6s. Returns the beam
// angle (0..2pi) for the current clock, or null when the hazard sleeps.
export function pulsarBeam(g, clockSec) {
  const h = g.hazards.find((x) => x.id === 7);
  if (!h || !h.awake) return null;
  const phase = (clockSec % CFG.PULSAR_PERIOD) / CFG.PULSAR_PERIOD;
  return phase * Math.PI * 2;
}
// Is the ship inside the beam right now? (angle test, 12-degree beam)
export function inPulsarBeam(g, clockSec, shipAngle) {
  const beam = pulsarBeam(g, clockSec);
  if (beam === null) return false;
  let diff = Math.abs(beam - shipAngle) % (Math.PI * 2);
  if (diff > Math.PI) diff = Math.PI * 2 - diff;
  return diff < 0.21;
}
// Gravity Well pull in space view: 90 px/s^2 toward the well centre.
export function gravityPull(g, shipX, shipY) {
  const h = g.hazards.find((x) => x.id === 3);
  if (!h || !h.awake) return { ax: 0, ay: 0 };
  const cx = 640, cy = 360;
  const dx = cx - shipX, dy = cy - shipY;
  const d = Math.max(60, Math.hypot(dx, dy));
  const a = CFG.GRAVITY_WELL_PULL / d * 60;
  return { ax: (dx / d) * a, ay: (dy / d) * a };
}
