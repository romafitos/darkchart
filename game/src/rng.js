// rng.js — the ONLY source of randomness in the game.
// mulberry32 seeded from (seed, x, y): the galaxy is a function of the seed,
// so the same seed always builds the same universe, the same textures and
// the same screenshots. No Math.random anywhere in game code.
export function mulberry32(a) {
  let s = a >>> 0;
  return function next() {
    s |= 0; s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// FNV-1a style hash of a seed plus coordinates — stable across runs.
export function hash(seed, x, y) {
  let h = 2166136261 >>> 0;
  h = Math.imul(h ^ (seed >>> 0), 16777619);
  h = Math.imul(h ^ ((x + 1000) >>> 0), 16777619);
  h = Math.imul(h ^ ((y + 1000) >>> 0), 16777619);
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return h >>> 0;
}
// A deterministic RNG for one (seed, x, y) point — used for starfields,
// texture noise and any per-sector decoration.
export function rngAt(seed, x, y) {
  return mulberry32(hash(seed, x, y));
}
// Pick one item from a list with a seeded RNG.
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}
// Shuffle a copy of a list with a seeded RNG (Fisher-Yates).
export function shuffle(rng, list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
