// data/relics.js — 12 relics, one per relic world, pairing into 6 drive modes.
// A mode unlocks when BOTH of its relics are collected AND filed at a beacon.
// One mode is active at a time; switch with keys 1-6 on the chart view.
// Base thrust ("STANDARD") is not a drive mode and is not counted.
export const RELICS = [
  ['R1', 'Seed Compass', 3, 'GLIDE'],
  ['R2', 'Chime Shard', 5, 'GLIDE'],
  ['R3', 'Tide Key', 7, 'FOLD'],
  ['R4', 'Prism Eye', 10, 'FOLD'],
  ['R5', 'Hollow Bell', 11, 'LANTERN'],
  ['R6', 'Salt Beacon', 12, 'LANTERN'],
  ['R7', 'Cooling Plate', 14, 'GHOST'],
  ['R8', 'North Ash', 17, 'GHOST'],
  ['R9', 'Still Eye', 19, 'TETHER'],
  ['R10', 'Root Knot', 21, 'TETHER'],
  ['R11', 'Ivorn Glass', 23, 'SIPHON'],
  ['R12', 'Lamp Core', 24, 'SIPHON'],
];
// [mode, relic pair, effect, trade-off]
export const DRIVES = [
  ['GLIDE', ['R1', 'R2'],
    'drag x0.5 in space view, thrust fuel burn -25%',
    'hard to stop — landing is trickier'],
  ['FOLD', ['R3', 'R4'],
    'jump d=2 costs fuel of d=1; time x1.5',
    'cannot FOLD into an unmapped sector'],
  ['LANTERN', ['R5', 'R6'],
    'ping radius 2 (5x5 chart reveal)',
    'ping costs 8 energy, noise +2'],
  ['GHOST', ['R7', 'R8'],
    'next jump: noise 0, hazards do not wake, mines do not lock',
    'once per filing; blind payout x2 is switched off'],
  ['TETHER', ['R9', 'R10'],
    'return to last beacon: 0 fuel, +4.0y time',
    'once per filing; log files on arrival at the beacon'],
  ['SIPHON', ['R11', 'R12'],
    'sample ICE/OCEAN gives x2 resource; LAVA +1 extra hull',
    'each sample costs +0.5y'],
];
export function relicObjects() {
  return RELICS.map(([id, name, world, mode]) => ({
    id, name, world, mode, collected: false, filed: false,
  }));
}
export function driveObjects() {
  return DRIVES.map(([id, pair, effect, tradeoff]) => ({
    id, pair, effect, tradeoff, unlocked: false, active: false,
  }));
}
export function driveById(list, id) {
  return list.find((d) => d.id === id);
}
export function relicById(list, id) {
  return list.find((r) => r.id === id);
}
