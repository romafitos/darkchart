// drives.js — the 6 drive modes. A mode unlocks when both of its relics
// are collected AND filed at a beacon. One mode is active at a time; the
// unlock must visibly change the next move (criterion 2: discoveries
// change the next move).
import { driveById, relicById } from './data/relics.js';

// Check every drive: unlock it when both relics are filed. Returns the
// newly unlocked drive ids (for the unlock fanfare).
export function checkDriveUnlocks(g, log) {
  const filed = new Set(log.filter((e) => e.filed && e.relic).map((e) => e.relic));
  const fresh = [];
  for (const d of g.drives) {
    if (d.unlocked) continue;
    if (d.pair.every((r) => filed.has(r))) {
      d.unlocked = true; fresh.push(d.id);
    }
  }
  return fresh;
}
// Switch the active drive mode. Returns the mode or null.
export function setActiveDrive(g, id) {
  const d = driveById(g.drives, id);
  if (!d || !d.unlocked) return null;
  for (const x of g.drives) x.active = false;
  d.active = true;
  return d;
}
export function activeDrive(g) {
  const d = g.drives.find((x) => x.active);
  return d ? d.id : null;
}
export function unlockedDrives(g) {
  return g.drives.filter((d) => d.unlocked).length;
}
// GHOST: one quiet jump per filing. The flag is armed here, spent on jump.
export function armGhost(st) { st.ghostArmed = true; }
export function spendGhost(st) {
  const armed = !!st.ghostArmed;
  st.ghostArmed = false;
  return armed;
}
// TETHER: one free return to the last beacon per filing.
export function armTether(st) { st.tetherReady = true; }
export function tetherHome(g, st, ledger, CFG) {
  if (!st.tetherReady) return { ok: false, reason: 'TETHER NOT READY' };
  const beacon = st.lastBeacon || 'D3';
  st.tetherReady = false;
  ledger.year = Math.min(CFG.YEAR_LIMIT, ledger.year + 4.0);
  st.shipSector = beacon;
  return { ok: true, beacon };
}
// Collect a relic when its world is sampled. Returns the relic id.
export function collectRelic(g, world) {
  if (!world.relic) return null;
  const r = relicById(g.relics, world.relic);
  if (!r || r.collected) return null;
  r.collected = true;
  return r.id;
}
