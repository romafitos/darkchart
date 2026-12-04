// render/planets.js — procedural planet textures, baked once at init.
// One offscreen canvas per world kind (6 kinds), drawn from the seeded RNG
// so the same seed always paints the same world. No image files, no network.
import { rngAt } from '../rng.js';

// Base palette per kind: [deep, mid, light, accent].
const KIND_PALETTE = {
  ocean: ['#0b3d5c', '#14708f', '#3fb7c9', '#bfeef2'],
  lava: ['#2b0d05', '#7a1e05', '#e2580f', '#ffc46b'],
  crystal: ['#1c1440', '#4a2d8f', '#9a6ee0', '#e8c86a'],
  ice: ['#12324a', '#2f6d8f', '#8fc7de', '#ffffff'],
  jungle: ['#0d2b12', '#1f5c26', '#4da34d', '#c9e88a'],
  desert: ['#3a2410', '#8a5a24', '#d9a45b', '#f2e3c0'],
};
// Bake one 256x256 texture per kind. Returns a map kind -> canvas.
export function bakePlanetTextures(seed) {
  const out = {};
  for (const kind of Object.keys(KIND_PALETTE)) {
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext('2d');
    paintPlanet(ctx, kind, seed);
    out[kind] = cv;
  }
  return out;
}
// Paint one planet disc: banded base, seeded blotches, polar cap, rim light.
export function paintPlanet(ctx, kind, seed) {
  const [deep, mid, light, accent] = KIND_PALETTE[kind];
  const rng = rngAt(seed, kind.length * 31, 7);
  ctx.clearRect(0, 0, 256, 256);
  // Base disc with a vertical gradient.
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, light); g.addColorStop(0.45, mid); g.addColorStop(1, deep);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(128, 128, 126, 0, Math.PI * 2); ctx.fill();
  // Seeded horizontal bands (oceans, lava rivers, crystal veins...).
  ctx.save();
  ctx.beginPath(); ctx.arc(128, 128, 126, 0, Math.PI * 2); ctx.clip();
  for (let i = 0; i < 9; i++) {
    const y = rng() * 256;
    const h = 4 + rng() * 18;
    ctx.fillStyle = rng() < 0.5 ? mid : accent;
    ctx.globalAlpha = 0.25 + rng() * 0.35;
    ctx.fillRect(0, y, 256, h);
  }
  // Seeded blotches: craters, islands, spires seen from orbit.
  for (let i = 0; i < 26; i++) {
    const x = rng() * 256, y = rng() * 256, r = 3 + rng() * 16;
    ctx.fillStyle = rng() < 0.6 ? deep : light;
    ctx.globalAlpha = 0.2 + rng() * 0.4;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Polar cap for ice / ocean kinds.
  if (kind === 'ice' || kind === 'ocean') {
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.ellipse(128, 18, 90, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Rim light on the lit side.
  const rim = ctx.createLinearGradient(0, 0, 256, 0);
  rim.addColorStop(0, 'rgba(232,200,106,0.55)');
  rim.addColorStop(0.35, 'rgba(232,200,106,0)');
  rim.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, 256, 256);
  ctx.restore();
  // Dark limb on the night side.
  ctx.beginPath(); ctx.arc(128, 128, 126, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(242,234,216,0.35)';
  ctx.lineWidth = 2; ctx.stroke();
}
// Draw a baked texture as a disc at (x, y) with radius r, plus a name tag.
export function drawWorld(ctx, textures, kind, x, y, r, name) {
  const tex = textures[kind];
  if (tex) ctx.drawImage(tex, x - r, y - r, r * 2, r * 2);
  else {
    ctx.fillStyle = '#14708f';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  if (name) {
    ctx.fillStyle = '#F2EAD8';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(name.toUpperCase(), x, y + r + 18);
  }
}
