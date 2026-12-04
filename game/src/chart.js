// chart.js — the chart itself: which sectors are charted, which are filed.
// CHARTED % is the score the player watches grow. Filed sectors are banked
// for good; uncharted-by-Void-Static sectors can be lost again until filed.
import { CFG } from './config.js';
import { sectorByCode } from './galaxy.js';
import { sectorsWithin } from './data/sectors.js';

// Chart a list of sectors. Returns how many were newly charted.
export function chartSectors(g, codes) {
  let n = 0;
  for (const code of codes) {
    const s = sectorByCode(g, code);
    if (s && !s.charted) { s.charted = true; n++; }
  }
  return n;
}
// Reveal the neighbourhood of a sector (ping). Returns newly charted codes.
export function revealAround(g, code, radius) {
  return sectorsWithin(code, radius).filter((c) => {
    const s = sectorByCode(g, c);
    return s && !s.charted;
  });
}
export function chartedCount(g) {
  return g.sectors.filter((s) => s.charted).length;
}
export function filedCount(g) {
  return g.sectors.filter((s) => s.filed).length;
}
// CHARTED % shown huge on the HUD. floor() so 30/48 reads 62%, never 63.
export function chartedPct(g) {
  return Math.floor((chartedCount(g) / CFG.SECTORS) * 100);
}
// File the chart at a beacon: every charted-but-unfiled sector banks
// 5 credits each and can never be un-charted again.
export function fileChart(g) {
  let newly = 0;
  for (const s of g.sectors) {
    if (s.charted && !s.filed) { s.filed = true; newly++; }
  }
  return newly;
}
// Void Static (Hz5): un-charts the 3x3 around its home unless filed.
export function unchartAround(g, code, radius) {
  let n = 0;
  for (const c of sectorsWithin(code, radius)) {
    const s = sectorByCode(g, c);
    if (s && s.charted && !s.filed) { s.charted = false; n++; }
  }
  return n;
}
// Is every sector charted AND filed? The Cartographer ending.
export function chartComplete(g) {
  return g.sectors.every((s) => s.charted && s.filed);
}
// Sectors the ship can jump to from here: charted sectors only, unless
// the target is adjacent (a blind hop into the dark is allowed at x1.5).
export function jumpableFrom(g, code) {
  return g.sectors.filter((s) => s.charted || isAdjacent(code, s.code));
}
export function isAdjacent(a, b) {
  const ax = a.charCodeAt(0) - 65, ay = +a.slice(1) - 1;
  const bx = b.charCodeAt(0) - 65, by = +b.slice(1) - 1;
  return Math.max(Math.abs(ax - bx), Math.abs(ay - by)) === 1;
}
