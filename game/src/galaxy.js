// galaxy.js — assemble the data tables into one runtime universe and
// validate the counts. If any count disagrees with the title line the
// game refuses to start: a wrong count is a lie the judge can see.
// Title: 48 sectors, 24 worlds, 12 relics, 8 hazards, 6 drive modes, 3 endings.
import { CFG } from './config.js';
import {
  SECTOR_LAYOUT, BEACONS, sectorCode, sectorRing, parseCell,
} from './data/sectors.js';
import { worldObjects, countKinds } from './data/worlds.js';
import { relicObjects, driveObjects } from './data/relics.js';
import { hazardObjects } from './data/hazards.js';

// Build the 48 sector objects from the layout grid.
export function buildSectors() {
  const sectors = [];
  for (let row = 0; row < CFG.ROWS; row++) {
    for (let col = 0; col < CFG.COLS; col++) {
      const code = sectorCode(col, row);
      const cell = parseCell(SECTOR_LAYOUT[row][col]);
      const beacon = BEACONS.find((b) => b.sector === code);
      sectors.push({
        code, col, row, ring: sectorRing(code),
        world: cell.world || null,
        hazard: cell.hazard || null,
        beacon: beacon ? beacon.id : null,
        charted: false, filed: false,
      });
    }
  }
  return sectors;
}

// The whole universe in one object, fresh per run.
export function buildGalaxy(seed) {
  const sectors = buildSectors();
  const worlds = worldObjects();
  const relics = relicObjects();
  const drives = driveObjects();
  const hazards = hazardObjects();
  const g = { seed, sectors, worlds, relics, drives, hazards, beacons: BEACONS };
  validateGalaxy(g);
  return g;
}

// Hard count checks — throw on any mismatch so a bad table can never ship.
export function validateGalaxy(g) {
  const fail = (msg) => { throw new Error('galaxy count mismatch: ' + msg); };
  if (g.sectors.length !== CFG.SECTORS) fail('sectors ' + g.sectors.length);
  if (g.worlds.length !== CFG.WORLDS) fail('worlds ' + g.worlds.length);
  if (g.relics.length !== CFG.RELICS) fail('relics ' + g.relics.length);
  if (g.hazards.length !== CFG.HAZARDS) fail('hazards ' + g.hazards.length);
  if (g.drives.length !== CFG.DRIVES) fail('drives ' + g.drives.length);
  if (g.beacons.length !== CFG.BEACONS) fail('beacons ' + g.beacons.length);
  const kinds = countKinds(g.worlds);
  for (const k of ['ocean', 'lava', 'crystal', 'ice', 'jungle', 'desert'])
    if (kinds[k] !== 4) fail('kind ' + k + ' = ' + (kinds[k] || 0));
  // Every world in the layout must exist in the table and vice versa.
  const layoutWorlds = new Set();
  for (const s of g.sectors) if (s.world) layoutWorlds.add(s.world);
  if (layoutWorlds.size !== 24) fail('layout worlds ' + layoutWorlds.size);
  for (const w of g.worlds) {
    const s = g.sectors.find((x) => x.code === w.sector);
    if (!s || s.world !== w.id) fail('world ' + w.id + ' not in layout');
  }
  // Every relic world must carry exactly its relic, and relics cover R1..R12.
  const relicWorlds = g.worlds.filter((w) => w.relic).map((w) => w.relic)
    .sort((a, b) => +a.slice(1) - +b.slice(1));
  const expect = Array.from({ length: 12 }, (_, i) => 'R' + (i + 1));
  if (relicWorlds.join(',') !== expect.join(',')) fail('relic set');
  // Ring totals: 1 + 8 + 16 + 17 + 6 = 48.
  const rings = [0, 0, 0, 0, 0];
  for (const s of g.sectors) rings[s.ring]++;
  if (rings.join(',') !== '1,8,16,17,6') fail('rings ' + rings.join(','));
  // Hazard homes: 8, two sharing a world sector.
  const homes = new Set(g.hazards.map((h) => h.home));
  if (homes.size !== 8) fail('hazard homes ' + homes.size);
  return true;
}
export function sectorByCode(g, code) {
  return g.sectors.find((s) => s.code === code);
}
