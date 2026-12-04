// jump.js — the jump planner. Every jump prints its price BEFORE the
// player commits: fuel, earth-time, payout multiplier and risk. That panel
// is the game's route decision, visible on screen in shot 2.
// Fuel: (4 + 4*d) x1.5 when the target is unmapped (blind). FOLD makes a
// d=2 jump cost the fuel of d=1 but time x1.5, and cannot target unmapped.
// Time: 3.1y per step. Payout: x2 blind, x1.5 outer ring, stacking to x3.
import { CFG, cheb, ringMult } from './config.js';
import { sectorByCode } from './galaxy.js';
import { isAdjacent } from './chart.js';

// One planned jump: all four decision quantities, computed, not guessed.
export function planJump(g, from, to, activeDrive, ghostArmed) {
  const d = cheb(from, to);
  const target = sectorByCode(g, to);
  const blind = target ? !target.charted : true;
  const outer = target ? target.ring >= 3 : false;
  let fuel = CFG.JUMP_FUEL_BASE + CFG.JUMP_FUEL_PER_STEP * d;
  let time = CFG.JUMP_TIME_PER_STEP * d;
  let fold = false;
  if (activeDrive === 'FOLD' && d === 2 && !blind) {
    fuel = CFG.JUMP_FUEL_BASE + CFG.JUMP_FUEL_PER_STEP * 1;
    time = time * CFG.JUMP_TIME_FOLD_MULT;
    fold = true;
  }
  if (blind && !ghostArmed) fuel = fuel * CFG.JUMP_FUEL_BLIND_MULT;
  fuel = Math.ceil(fuel);
  time = Math.round(time * 10) / 10;
  const payoutMult = (blind && !ghostArmed ? CFG.PAYOUT_BLIND_MULT : 1)
    * (outer ? CFG.PAYOUT_OUTER_MULT : 1);
  const risks = jumpRisks(g, from, to, blind);
  return {
    from, to, d, blind, outer, fuel, time, payoutMult, fold, risks,
    ok: d >= 1,
  };
}
// Risk list for the planner panel: awake hazards on the route or target,
// the Gravity Well tax, the Comet Shoal odds, the Listener's approach.
export function jumpRisks(g, from, to, blind) {
  const risks = [];
  const target = sectorByCode(g, to);
  if (!target) return risks;
  for (const h of g.hazards) {
    if (!h.awake) continue;
    if (h.home === to) risks.push(h.name.toUpperCase());
    else if (h.id === 2 && cheb(to, 'D1') <= 1) risks.push('SOLAR STORM');
    else if (h.id === 3 && isAdjacent(h.home, to)) risks.push('GRAVITY WELL +6 FUEL');
  }
  if (target.ring >= 2 && to.charCodeAt(0) <= 67) risks.push('COMET SHOAL 1-IN-3');
  const listener = g.hazards.find((h) => h.id === 8);
  if (listener && listener.awake) risks.push('THE LISTENER CLOSES IN');
  if (blind) risks.push('UNMAPPED — NO CHART DATA');
  return risks;
}
// Commit a jump: spend fuel and years, move the ship, advance the Listener.
// Returns {ok, reason} — the planner already showed the price, so a
// failure here means the player spent fuel or energy since planning.
export function commitJump(g, st, ledger, plan, activeDrive) {
  if (ledger.fuel < plan.fuel) return { ok: false, reason: 'NOT ENOUGH FUEL' };
  if (activeDrive === 'FOLD' && plan.d === 2 && plan.blind)
    return { ok: false, reason: 'FOLD CANNOT TARGET UNMAPPED' };
  ledger.fuel -= plan.fuel; ledger.spentFuel += plan.fuel;
  ledger.year = Math.min(CFG.YEAR_LIMIT, ledger.year + plan.time);
  ledger.jumps++;
  st.shipSector = plan.to;
  st.lastJump = plan;
  // Solar Storm tax: jumping near D1 while Hz2 is awake costs energy.
  const storm = g.hazards.find((h) => h.id === 2);
  if (storm && storm.awake && cheb(plan.to, 'D1') <= 1)
    ledger.energy = Math.max(0, ledger.energy - CFG.STORM_ENERGY_PER_JUMP);
  // Gravity Well tax: jumping adjacent to G4 while Hz3 is awake.
  const well = g.hazards.find((h) => h.id === 3);
  if (well && well.awake && isAdjacent(well.home, plan.to))
    ledger.fuel = Math.max(0, ledger.fuel - CFG.GRAVITY_WELL_FUEL);
  // The Listener steps 1 sector per 2 jumps toward the ship.
  stepListener(g, st);
  return { ok: true, plan };
}
// The Listener chases the ship one sector per two jumps, once awake.
export function stepListener(g, st) {
  const L = g.hazards.find((h) => h.id === 8);
  if (!L || !L.awake) return;
  st.listenerJumps = (st.listenerJumps || 0) + 1;
  if (st.listenerJumps % CFG.LISTENER_STEP_JUMPS !== 0) return;
  const dx = Math.sign(st.shipSector.charCodeAt(0) - L.home.charCodeAt(0));
  const dy = Math.sign(+st.shipSector.slice(1) - +L.home.slice(1));
  const col = String.fromCharCode(L.home.charCodeAt(0) + dx);
  const row = +L.home.slice(1) + dy;
  if (col >= 'A' && col <= 'H' && row >= 1 && row <= 6) L.home = col + row;
}
// Distance from the Listener to the ship, for the HUD health bar.
export function listenerDistance(g, st) {
  const L = g.hazards.find((h) => h.id === 8);
  if (!L || !L.awake) return null;
  return cheb(L.home, st.shipSector);
}
