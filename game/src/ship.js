// ship.js — the survey ship: thrust, drift, turn, trail, landing.
// Fixed-step physics: thrust accelerates, drag decays velocity, so the
// drift is visible — a trail of 40 points shows where the ship has been.
// Landing needs slow speed inside the orbit ring of a world.
import { CFG } from './config.js';
import { sectorByCode } from './galaxy.js';
import { worldBySector } from './data/worlds.js';

export function newShip(sector) {
  return {
    sector, x: 640, y: 360, vx: 0, vy: 0, angle: -Math.PI / 2,
    trail: [], thrusting: false, landed: false,
  };
}
// One fixed step (dt seconds). input: {thrust, left, right}.
// Returns the fuel burned this step (0 when not thrusting).
export function stepShip(ship, input, dt, activeDrive) {
  const drag = activeDrive === 'GLIDE' ? CFG.DRAG_GLIDE : CFG.DRAG;
  if (input.left) ship.angle -= CFG.TURN_RATE * dt;
  if (input.right) ship.angle += CFG.TURN_RATE * dt;
  let burn = 0;
  if (input.thrust) {
    ship.vx += Math.cos(ship.angle) * CFG.THRUST_ACCEL * dt;
    ship.vy += Math.sin(ship.angle) * CFG.THRUST_ACCEL * dt;
    burn = activeDrive === 'GLIDE' ? CFG.THRUST_BURN_GLIDE : CFG.THRUST_BURN;
    ship.thrusting = true;
  } else ship.thrusting = false;
  // Drag: exponential decay, so the ship keeps drifting after thrust.
  const decay = Math.exp(-drag * dt);
  ship.vx *= decay; ship.vy *= decay;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > CFG.MAX_SPEED) {
    ship.vx = (ship.vx / speed) * CFG.MAX_SPEED;
    ship.vy = (ship.vy / speed) * CFG.MAX_SPEED;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // Soft walls: bounce off the edges of the sector view.
  if (ship.x < 20) { ship.x = 20; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > 1260) { ship.x = 1260; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 20) { ship.y = 20; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > 700) { ship.y = 700; ship.vy = -Math.abs(ship.vy) * 0.5; }
  ship.trail.push({ x: ship.x, y: ship.y });
  if (ship.trail.length > CFG.TRAIL_POINTS) ship.trail.shift();
  return burn * dt;
}
export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}
// Landing check: inside the orbit ring of the sector's world, slow enough.
// Returns {ok, world, reason}.
export function landingCheck(g, ship) {
  const sector = sectorByCode(g, ship.sector);
  if (!sector || !sector.world) return { ok: false, reason: 'NO WORLD HERE' };
  const world = worldBySector(g.worlds, ship.sector);
  const wx = 640, wy = 360; // the world sits at the centre of space view
  const d = Math.hypot(ship.x - wx, ship.y - wy);
  const orbitR = 150;
  if (d > orbitR + CFG.LAND_RADIUS_PAD)
    return { ok: false, reason: 'FLY INTO THE ORBIT RING' };
  const speed = shipSpeed(ship);
  if (speed > CFG.BOUNCE_HULL_SPEED)
    return { ok: false, reason: 'TOO FAST — BOUNCE, -1 HULL', bounce: true };
  if (speed > CFG.LAND_SPEED)
    return { ok: false, reason: 'SLOW DOWN BELOW 60' };
  return { ok: true, world };
}
// Place the ship at a beacon or world after a jump: centre of the view,
// stopped, facing up. The player flies from here.
export function resetShipPosition(ship, sector) {
  ship.sector = sector;
  ship.x = 640; ship.y = 520; ship.vx = 0; ship.vy = 0;
  ship.angle = -Math.PI / 2; ship.trail = []; ship.landed = false;
}
// Ship silhouette points (a long survey hull with a dish), drawn facing
// the ship's angle by the space view renderer.
export function shipHullPoints() {
  return [
    [26, 0], [10, -8], [-14, -10], [-20, -4], [-20, 4], [-14, 10], [10, 8],
  ];
}
