// ledger.js — fuel, energy, hull, credits and the expedition clock.
// One object holds the run's resources; every spend goes through here so
// the HUD, the planner and the results screen can never disagree.
import { CFG } from './config.js';

export function newLedger() {
  return {
    fuel: CFG.FUEL_START, energy: CFG.ENERGY_START, hull: CFG.HULL_START,
    credits: CFG.CREDITS_START, year: CFG.YEAR_START,
    spentFuel: 0, spentEnergy: 0, jumps: 0, pings: 0, refuels: 0,
  };
}
export function canAffordFuel(L, n) { return L.fuel >= n; }
export function canAffordEnergy(L, n) { return L.energy >= n; }
export function spendFuel(L, n) {
  L.fuel = Math.max(0, L.fuel - n); L.spentFuel += n;
  return L.fuel;
}
export function spendEnergy(L, n) {
  L.energy = Math.max(0, L.energy - n); L.spentEnergy += n;
  return L.energy;
}
export function addFuel(L, n) {
  L.fuel = Math.min(CFG.FUEL_MAX, L.fuel + n);
  return L.fuel;
}
export function addEnergy(L, n) {
  L.energy = Math.min(CFG.ENERGY_MAX, L.energy + n);
  return L.energy;
}
export function damageHull(L, n) {
  L.hull = Math.max(0, L.hull - n);
  return L.hull;
}
export function repairHull(L, n) {
  L.hull = Math.min(CFG.HULL_MAX, L.hull + n);
  return L.hull;
}
export function addCredits(L, n) {
  L.credits += n;
  return L.credits;
}
export function spendCredits(L, n) {
  L.credits = Math.max(0, L.credits - n);
  return L.credits;
}
export function advanceYear(L, years) {
  L.year = Math.min(CFG.YEAR_LIMIT, L.year + years);
  return L.year;
}
// Refuel at a beacon: 2 credits per unit of fuel, up to full.
export function refuelAtBeacon(L) {
  const need = CFG.FUEL_MAX - L.fuel;
  const afford = Math.floor(L.credits / CFG.REFUEL_PRICE);
  const buy = Math.min(need, afford);
  if (buy <= 0) return 0;
  spendCredits(L, buy * CFG.REFUEL_PRICE);
  addFuel(L, buy); L.refuels++;
  return buy;
}
// Recharge energy at a beacon — always free, always full.
export function rechargeAtBeacon(L) {
  addEnergy(L, CFG.ENERGY_MAX);
  return L.energy;
}
// Years left on the expedition clock.
export function yearsLeft(L) {
  return Math.max(0, CFG.YEAR_LIMIT - L.year);
}
// The ship is stranded when it has no fuel, is not at a beacon, and no
// ICE world it can reach (adjacent, charted) can refuel it.
export function strandedCheck(L, atBeacon, iceReachable) {
  return L.fuel <= 0 && !atBeacon && !iceReachable;
}
