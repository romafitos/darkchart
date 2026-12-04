// logbook.js — the discovery log. The log IS the score: every sampled
// world stamps one entry with its payout. Entries are UNFILED until the
// ship files the chart at a beacon; if the ship is lost, unfiled entries
// are gone. The results screen lists exactly these entries, so the
// arithmetic on screen always reconciles with the log.
import { CFG } from './config.js';

// One log entry: a sampled world, its payout, and whether it is filed.
export function logEntry(world, payout, opts) {
  return {
    world: world.id, name: world.name, sector: world.sector, kind: world.kind,
    payout, relic: opts.relic || null, blind: !!opts.blind,
    outer: !!opts.outer, filed: false, year: opts.year || 0,
  };
}
export function addLog(log, entry) {
  log.push(entry);
  return entry;
}
export function unfiledEntries(log) {
  return log.filter((e) => !e.filed);
}
export function filedEntries(log) {
  return log.filter((e) => e.filed);
}
export function logCount(log) { return log.length; }
// Credits from log payouts only (world samples + relics), not filing fees.
export function logCredits(log) {
  return log.reduce((s, e) => s + e.payout, 0);
}
// File every unfiled entry. Returns the number filed.
export function fileLog(log) {
  let n = 0;
  for (const e of log) if (!e.filed) { e.filed = true; n++; }
  return n;
}
// Lose the ship: unfiled entries are destroyed. Returns what was lost.
export function loseUnfiled(log) {
  const lost = unfiledEntries(log);
  for (let i = log.length - 1; i >= 0; i--)
    if (!log[i].filed) log.splice(i, 1);
  return lost;
}
// Relics filed so far (for the Pilgrim ending: 6 relics filed).
export function filedRelics(log) {
  return filedEntries(log).filter((e) => e.relic).length;
}
// Worlds logged so far — the HUD shows LOG n/24.
export function loggedWorlds(log) {
  return new Set(log.map((e) => e.world)).size;
}
// Reconcile: every number the HUD and results screen show must come from
// this one log. Returns a summary object used by both.
export function logSummary(log) {
  return {
    entries: log.length,
    worlds: loggedWorlds(log),
    filed: filedEntries(log).length,
    unfiled: unfiledEntries(log).length,
    credits: logCredits(log),
    relicsFiled: filedRelics(log),
  };
}
