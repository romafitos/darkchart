// data/sectors.js — the 48-sector chart, grid 8 cols A-H x 6 rows 1-6.
// Home Beacon is D3. Ring = Chebyshev distance from D3:
// ring 0 = 1 sector, ring 1 = 8, ring 2 = 16, ring 3 = 17, ring 4 = 6 (col H).
// Layout key: W## = world, B = beacon, Hz# = hazard home, . = empty dust.
// Two hazard homes share a sector with a world (F2, E5).
// Counts: 24 worlds + 3 beacons + 6 hazard-only sectors + 15 empty = 48.
export const SECTOR_LAYOUT = [
  //   A     B     C     D     E     F     G     H
  ['W21', '.',   'W09', 'Hz2', 'W10', '.',   'W22', 'B-Far'],  // row 1
  ['.',   'W13', '.',   'W01', '.',   'W11+Hz1', '.',   'W23'],  // row 2
  ['Hz5', 'W05', 'W02', 'B-Home','W03','.',   'W14', 'Hz8'],  // row 3
  ['W17', '.',   'W06', 'W04', '.',   'W07', 'Hz3', '.'],    // row 4
  ['.',   'B-Way','W15', '.',   'W08+Hz4', '.',   'W18', 'W24'],  // row 5
  ['W19', 'Hz6', '.',   'W16', '.',   'W12', 'Hz7', 'W20'],  // row 6
];
export const BEACONS = [
  { id: 'home', name: 'HOME BEACON', sector: 'D3', short: 'HOME' },
  { id: 'way', name: 'WAYSTATION', sector: 'B5', short: 'WAY' },
  { id: 'far', name: 'FAR BEACON', sector: 'H1', short: 'FAR' },
];
// Sector code from column (0-7) and row (0-5): 'A1' .. 'H6'.
export function sectorCode(col, row) {
  return String.fromCharCode(65 + col) + (row + 1);
}
// Column/row back from a code.
export function sectorXY(code) {
  return { col: code.charCodeAt(0) - 65, row: +code.slice(1) - 1 };
}
// Ring of a sector = Chebyshev distance from Home Beacon D3.
export function sectorRing(code) {
  const { col, row } = sectorXY(code);
  return Math.max(Math.abs(col - 3), Math.abs(row - 2));
}
// All 48 sector codes, row-major A1..H6.
export function allSectorCodes() {
  const out = [];
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 8; c++) out.push(sectorCode(c, r));
  return out;
}
// Neighbours within Chebyshev distance d (used by ping reveal).
export function sectorsWithin(code, d) {
  const { col, row } = sectorXY(code);
  const out = [];
  for (let r = Math.max(0, row - d); r <= Math.min(5, row + d); r++)
    for (let c = Math.max(0, col - d); c <= Math.min(7, col + d); c++)
      out.push(sectorCode(c, r));
  return out;
}
// Parse one layout cell: returns {world, beacon, hazard} ids or nulls.
// A cell may hold both a world and a hazard, written 'W11+Hz1'.
export function parseCell(cell) {
  if (cell === '.' || cell === undefined) return {};
  const out = {};
  for (const part of cell.split('+')) {
    if (part.startsWith('W')) out.world = +part.slice(1);
    else if (part.startsWith('Hz')) out.hazard = +part.slice(2);
    else if (part.startsWith('B-')) out.beacon = part.slice(2).toLowerCase();
  }
  return out;
}
