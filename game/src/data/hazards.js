// data/hazards.js — 8 hazards, dormant until woken.
// Every ping adds noise; at noise 3 the nearest dormant hazard wakes and
// noise resets to 0. An awake hazard shows on the chart (red icon + name)
// and in the jump planner as RISK. "Every ping charts a sector and wakes
// something" is the game's central tension.
export const HAZARDS = [
  [1, 'Drift Mines', 'F2',
    '5 mines drift in this sector; contact -1 hull; lock-on above speed 200',
    'go slow, or use GHOST'],
  [2, 'Solar Storm', 'D1',
    'sectors ring <=1 from home lose 2 energy per jump; the screen flickers',
    'do not ping while the storm rages'],
  [3, 'Gravity Well', 'G4',
    'jumps through or into a neighbouring sector cost +6 fuel; space view pulls 90 px/s^2',
    'route around it — a real route choice'],
  [4, 'Ion Squall', 'E5',
    'sampling here takes 2x time and the rover drifts',
    'GLIDE does not help; come while it sleeps'],
  [5, 'Void Static', 'A3',
    'un-charts the 3x3 around its home if those sectors are not filed yet',
    'file fast'],
  [6, 'Comet Shoal', 'B6',
    'one seeded jump in three through ring >=2, cols A-C, costs -1 hull',
    'travel through ring 1 instead'],
  [7, 'Pulsar Beam', 'G6',
    'a beam sweeps space view every 6s; hit = -1 hull and -10 energy',
    'time your crossing'],
  [8, 'The Listener', 'H3',
    'boss: follows 1 sector per 2 jumps toward the ship; sharing a sector costs -2 hull and -3 unfiled log entries',
    'file before it arrives; watch LISTENER DISTANCE'],
];
export function hazardObjects() {
  return HAZARDS.map(([id, name, home, effect, counter]) => ({
    id, name, home, effect, counter, awake: false,
  }));
}
export function hazardById(list, id) {
  return list.find((h) => h.id === id);
}
export function hazardBySector(list, sector) {
  return list.find((h) => h.home === sector);
}
