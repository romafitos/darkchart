// ping.js — the scan. A ping spends energy, expands a ring on the chart,
// and charts every sector the ring touches. It also raises noise, and at
// noise 3 the nearest dormant hazard wakes. "Every ping charts a sector
// and wakes something."
import { CFG } from './config.js';
import { revealAround } from './chart.js';
import { sectorByCode } from './galaxy.js';
import { cheb } from './config.js';

export function newPingState() {
  return { noise: 0, ring: null, lastGain: 0, totalCharted: 0 };
}
// Cost of one ping: 8 with LANTERN active, else 4.
export function pingCost(activeDrive) {
  return activeDrive === 'LANTERN' ? CFG.PING_COST_LANTERN : CFG.PING_COST;
}
// Radius of one ping: 2 (5x5) with LANTERN, else 1 (3x3).
export function pingRadius(activeDrive) {
  return activeDrive === 'LANTERN' ? CFG.PING_RADIUS_LANTERN : CFG.PING_RADIUS;
}
// Noise added by one ping: +2 with LANTERN, else +1.
export function pingNoise(activeDrive) {
  return activeDrive === 'LANTERN' ? CFG.NOISE_LANTERN : 1;
}
// Fire a ping from the ship's sector. Returns {ok, newly, noise, wake}.
// wake = the hazard that woke (nearest dormant to the ship), or null.
export function firePing(g, st, ledger, activeDrive) {
  const cost = pingCost(activeDrive);
  if (ledger.energy < cost) return { ok: false, reason: 'NOT ENOUGH ENERGY' };
  ledger.energy -= cost; ledger.spentEnergy += cost; ledger.pings++;
  const radius = pingRadius(activeDrive);
  const newly = revealAround(g, st.shipSector, radius);
  for (const c of newly) sectorByCode(g, c).charted = true;
  st.ping.lastGain = newly.length;
  st.ping.totalCharted += newly.length;
  st.ping.ring = { sector: st.shipSector, t: 0, radius };
  // Noise: GHOST's next jump is quiet, but pings still make noise.
  st.ping.noise += pingNoise(activeDrive);
  let wake = null;
  if (st.ping.noise >= CFG.NOISE_WAKE) {
    st.ping.noise = 0;
    wake = nearestDormantHazard(g, st.shipSector);
    if (wake) wake.awake = true;
  }
  return { ok: true, newly, noise: st.ping.noise, wake };
}
// Nearest dormant hazard to a sector (Chebyshev distance, ties by id).
export function nearestDormantHazard(g, code) {
  let best = null, bestD = 99;
  for (const h of g.hazards) {
    if (h.awake) continue;
    const d = cheb(code, h.home);
    if (d < bestD || (d === bestD && best && h.id < best.id)) { best = h; bestD = d; }
  }
  return best;
}
// Advance the ping ring animation; returns true while the ring is visible.
export function stepPingRing(st, dt) {
  if (!st.ping.ring) return false;
  st.ping.ring.t += dt;
  if (st.ping.ring.t >= CFG.PING_RING_TIME) { st.ping.ring = null; return false; }
  return true;
}
export function pingRingRadius(st) {
  if (!st.ping.ring) return 0;
  return (st.ping.ring.t / CFG.PING_RING_TIME) * CFG.PING_RING_MAX;
}
