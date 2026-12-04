// route.js — the route advisor. Press G on the chart and the advisor
// suggests the cheapest next move: the nearest unsampled world you can
// reach, or the nearest dark sector worth pinging toward. It never plays
// the game for you — it only prices the options, like a good navigator.
// The suggestion is drawn on the chart as a cyan dashed line.
import { CFG, cheb } from './config.js';
import { planJump } from './jump.js';
import { sectorByCode } from './galaxy.js';
import { worldBySector } from './data/worlds.js';

// Suggest the next move from the ship's sector. Returns null when there
// is nothing left to suggest (chart complete, all worlds sampled).
export function suggestRoute(g, st, ledger) {
  const from = st.shipSector;
  // 1) Nearest unsampled world in a charted sector (or adjacent, blind).
  let best = null;
  for (const w of g.worlds) {
    if (w.sampled) continue;
    const s = sectorByCode(g, w.sector);
    if (!s.charted && cheb(from, w.sector) > 1) continue;
    const plan = planJump(g, from, w.sector, null, false);
    const score = plan.fuel + plan.time * 2;
    if (!best || score < best.score) best = { score, plan, world: w, kind: 'world' };
  }
  if (best) {
    best.reason = 'NEAREST WORLD: ' + best.world.name.toUpperCase()
      + ' — ' + best.plan.fuel + ' FUEL, ' + best.plan.time.toFixed(1) + 'Y';
    return best;
  }
  // 2) No reachable world: suggest the nearest uncharted sector to ping.
  // Prefer an uncharted sector adjacent to a charted one (ping from there).
  let target = null, targetD = 99;
  for (const s of g.sectors) {
    if (s.charted) continue;
    const d = cheb(from, s.code);
    if (d < targetD) { target = s; targetD = d; }
  }
  if (!target) return null;
  return {
    score: targetD, plan: planJump(g, from, target.code, null, false),
    world: null, kind: 'ping',
    reason: 'NO WORLD IN REACH — PING TOWARD ' + target.code
      + ' (' + targetD + ' AWAY)',
  };
}
// Can the ship afford the suggested jump right now?
export function suggestionAffordable(suggestion, ledger) {
  if (!suggestion || !suggestion.plan) return false;
  return ledger.fuel >= suggestion.plan.fuel;
}
// The cheapest refuel: nearest beacon, or nearest unsampled ICE world.
export function suggestRefuel(g, st) {
  const from = st.shipSector;
  let best = null;
  for (const b of g.beacons) {
    const d = cheb(from, b.sector);
    if (!best || d < best.d) best = { d, code: b.sector, kind: 'beacon', name: b.name };
  }
  for (const w of g.worlds) {
    if (w.sampled || w.kind !== 'ice') continue;
    const d = cheb(from, w.sector);
    if (d < best.d) best = { d, code: w.sector, kind: 'ice', name: w.name };
  }
  return best;
}
// Fuel math, for the advisor line: how many d=1 jumps the tank holds.
export function jumpsLeft(ledger) {
  const perJump = CFG.JUMP_FUEL_BASE + CFG.JUMP_FUEL_PER_STEP;
  return Math.floor(ledger.fuel / perJump);
}
// Is the ship's next suggested jump a blind one (unmapped pays double)?
export function suggestionIsBlind(suggestion) {
  return !!(suggestion && suggestion.plan && suggestion.plan.blind);
}
