// data/worlds.js — 24 worlds, 6 kinds x 4 each. Names are original.
// [id, name, sector, kind, relicId|null, hazardId|null, discovery text]
// Relic ids R1..R12 live on exactly 12 worlds. Desert worlds without a
// relic pay a +25 cr fragment when dug; desert worlds WITH a relic give it.
// A hazard id means the world shares its sector with that hazard home.
export const WORLDS = [
  [1, 'Halden', 'D2', 'ocean', null, null, 'Warm tidal sea; the waves keep time like a clock.'],
  [2, 'Orrin Cay', 'C3', 'ice', null, null, 'Frozen comet-water vents. Tanks fill with a hiss.'],
  [3, 'Tamsel', 'E3', 'jungle', 'R1', null, "Vines that turn toward your rover's headlights."],
  [4, 'Brakk', 'D4', 'lava', null, null, 'Basalt plains; the ground glows under the tracks.'],
  [5, 'Quill Reach', 'B3', 'crystal', 'R2', null, 'Gold spires ring like glass when the wind moves.'],
  [6, 'Sovel', 'C4', 'desert', null, null, 'Dunes hide a buried landing ring older than maps.'],
  [7, 'Ninefold', 'F4', 'ocean', 'R3', null, 'Nine moons pull nine tides across one shallow sea.'],
  [8, 'Ember Lattice', 'E5', 'lava', null, 4, 'Lava rivers braid into a lattice you can see from orbit.'],
  [9, 'Corvane', 'C1', 'ice', null, null, 'Ice shelves crack open; blue light under the crust.'],
  [10, 'Lisk', 'E1', 'crystal', 'R4', null, 'Prism canyon. Every scan comes back in colours.'],
  [11, 'Vesk', 'F2', 'jungle', 'R5', 1, 'Canopy of hollow trees humming in the dark side.'],
  [12, 'Marrow', 'F6', 'desert', 'R6', null, 'Bone-white salt flats; a spire signals every hour.'],
  [13, 'Pellucid', 'B2', 'ocean', null, null, 'A sea so clear the seabed reads like a chart.'],
  [14, 'Hask', 'G3', 'lava', 'R7', null, 'A cooling world; lava lakes crusting into plates.'],
  [15, 'Thessaly Drift', 'C5', 'ice', null, null, 'Ice rings low enough to drive under.'],
  [16, 'Dunmere', 'D6', 'jungle', null, null, 'Fungal towers glow when sampled, then go dim.'],
  [17, 'Ashgrove', 'A4', 'desert', 'R8', null, 'Ash forest, petrified mid-sway, pointing north.'],
  [18, 'Calder', 'G5', 'crystal', null, null, 'Geode moonlet; the rover drives inside it.'],
  [19, "Wren's Hollow", 'A6', 'ocean', 'R9', null, 'Storm-sea in a crater; the eye never moves.'],
  [20, 'Obel', 'H6', 'ice', null, 7, 'Black ice; your lights vanish into it.'],
  [21, 'Sable Knot', 'A1', 'jungle', 'R10', null, 'Roots wrap a dead satellite like a fist.'],
  [22, 'Ostrel', 'G1', 'desert', null, null, 'Red mesas carved by a wind that left long ago.'],
  [23, 'Ivorn', 'H2', 'crystal', 'R11', null, "Crystal sea frozen in mid-wave at the chart's edge."],
  [24, 'The Last Lamp', 'H5', 'lava', 'R12', null, 'A world lit from inside. Something is reading back.'],
];
// Expand the compact rows into objects the game uses.
export function worldObjects() {
  return WORLDS.map(([id, name, sector, kind, relic, hazard, text]) => ({
    id, name, sector, kind, relic, hazard, text,
    sampled: false, filed: false,
  }));
}
export function worldById(list, id) {
  return list.find((w) => w.id === id);
}
export function worldBySector(list, sector) {
  return list.find((w) => w.sector === sector);
}
// Count check used by galaxy.js: 4 worlds of each kind, 12 relics total.
export function countKinds(list) {
  const c = {};
  for (const w of list) c[w.kind] = (c[w.kind] || 0) + 1;
  return c;
}
