// config.js — every tuning number for DARKCHART lives here, in one place.
// Nothing else in the game hard-codes a balance value; change it here.
export const CFG = {
  // Universe counts — these MUST match the title line and the HUD.
  SECTORS: 48, COLS: 8, ROWS: 6,
  WORLDS: 24, RELICS: 12, HAZARDS: 8,
  DRIVES: 6, ENDINGS: 3, BEACONS: 3,
  // Ship resources.
  FUEL_MAX: 100, ENERGY_MAX: 40, HULL_MAX: 3,
  FUEL_START: 100, ENERGY_START: 40, HULL_START: 3,
  CREDITS_START: 0, YEAR_START: 0, YEAR_LIMIT: 150,
  // Ping (scan). Radius 1 = the 3x3 around the ship; LANTERN makes it 5x5.
  PING_COST: 4, PING_COST_LANTERN: 8, PING_RADIUS: 1, PING_RADIUS_LANTERN: 2,
  PING_RING_MAX: 260, PING_RING_TIME: 0.9,
  NOISE_WAKE: 3, NOISE_LANTERN: 2,
  // Jump. d = Chebyshev steps. Blind (unmapped target) costs x1.5 fuel.
  JUMP_FUEL_BASE: 4, JUMP_FUEL_PER_STEP: 4,
  JUMP_FUEL_BLIND_MULT: 1.5, JUMP_TIME_PER_STEP: 3.1,
  JUMP_TIME_FOLD_MULT: 1.5,
  // Clock. Flying around in space view also burns expedition years.
  FLIGHT_TIME_PER_SEC: 0.02,
  // Ship flight feel.
  THRUST_ACCEL: 180, DRAG: 0.6, DRAG_GLIDE: 0.3,
  MAX_SPEED: 320, TURN_RATE: 3.2,
  THRUST_BURN: 0.5, THRUST_BURN_GLIDE: 0.375,
  TRAIL_POINTS: 40,
  LAND_SPEED: 60, LAND_RADIUS_PAD: 30, BOUNCE_HULL_SPEED: 200,
  // Rover surface.
  ROVER_SPEED: 120, ROVER_ACCEL: 300, ROVER_FRICTION: 6,
  SURFACE_WIDTH: 2400, SAMPLE_HOLD: 1.5, SAMPLE_HOLD_STORM: 3.0,
  // Payouts. Base per world kind; multipliers stack (blind outer = x3).
  PAYOUT_BASE: { ocean: 20, lava: 30, crystal: 40, ice: 15, jungle: 35, desert: 25 },
  PAYOUT_BLIND_MULT: 2, PAYOUT_OUTER_MULT: 1.5,
  RELIC_VALUE: 25, SECTOR_FILE_VALUE: 5,
  REFUEL_PRICE: 2, ICE_FUEL: 20, OCEAN_ENERGY: 10, LAVA_HULL: 1,
  // Hazards.
  LISTENER_STEP_JUMPS: 2, PULSAR_PERIOD: 6,
  GRAVITY_WELL_PULL: 90, GRAVITY_WELL_FUEL: 6,
  COMET_RING_MIN: 2, MINE_COUNT: 5, MINE_LOCK_SPEED: 200,
  STORM_ENERGY_PER_JUMP: 2, SQUALL_TIME_MULT: 2,
  // Endings.
  MAGNATE_CREDITS: 1000, PILGRIM_RELICS: 6,
  // Presentation.
  VIEW_W: 1280, VIEW_H: 720, SEED_DEFAULT: 20261204,
};
// Kind labels shown on the chart and in the log.
export const KIND_LABEL = {
  ocean: 'OCEAN', lava: 'LAVA', crystal: 'CRYSTAL',
  ice: 'ICE', jungle: 'JUNGLE', desert: 'DESERT',
};
// What sampling a world gives, by kind. Desert without a relic gives a
// fragment payout; desert with a relic gives the relic itself.
export const SAMPLE_TEXT = {
  ocean: 'ocean water sampled — energy cells charged',
  lava: 'basalt core sampled — hull plating patched',
  crystal: 'crystal shards sampled — sold at the beacon',
  ice: 'comet-water sampled — tanks refilled',
  jungle: 'bio-samples taken — the xenolab pays well',
  desert: 'relic dig — something old comes out of the sand',
};
// Ring names: inner rings are cheap and safe, outer rings pay more.
export function ringName(ring) {
  if (ring <= 1) return 'INNER';
  if (ring === 2) return 'MID';
  return 'OUTER';
}
export function ringMult(ring) {
  return ring >= 3 ? CFG.PAYOUT_OUTER_MULT : 1;
}
// Chebyshev distance between two sector codes, e.g. 'D3' to 'F2' = 2.
export function cheb(a, b) {
  const ax = a.charCodeAt(0) - 65, ay = +a.slice(1) - 1;
  const bx = b.charCodeAt(0) - 65, by = +b.slice(1) - 1;
  return Math.max(Math.abs(ax - bx), Math.abs(ay - by));
}
