// rover.js — the surface rover: drive across a 2400 px wide surface,
// hold at a sample site to log the discovery. The camera follows the
// rover; the site marker and the sample progress ring sit above the site.
// Ion Squall doubles the hold time and makes the rover drift.
import { CFG } from './config.js';

export function newRover(world) {
  return {
    world: world.id, x: 200, vx: 0, dir: 1,
    sampling: false, sampleT: 0, sampled: false, drift: 0,
  };
}
// One fixed step. input: {left, right, sample}. storm=true under Ion Squall.
// Returns nothing; state is mutated. sampleT reaches the hold time when done.
export function stepRover(rover, input, dt, storm) {
  const hold = storm ? CFG.SAMPLE_HOLD_STORM : CFG.SAMPLE_HOLD;
  if (input.left) { rover.vx -= CFG.ROVER_ACCEL * dt; rover.dir = -1; }
  if (input.right) { rover.vx += CFG.ROVER_ACCEL * dt; rover.dir = 1; }
  // Friction pulls the rover to a stop; a storm adds a sideways drift.
  const decay = Math.exp(-CFG.ROVER_FRICTION * dt);
  rover.vx *= decay;
  if (storm) rover.vx += Math.sin(rover.x * 0.01) * 20 * dt;
  rover.vx = Math.max(-CFG.ROVER_SPEED, Math.min(CFG.ROVER_SPEED, rover.vx));
  rover.x += rover.vx * dt;
  rover.x = Math.max(40, Math.min(CFG.SURFACE_WIDTH - 40, rover.x));
  // Sampling: hold the key while parked near the site marker.
  const nearSite = Math.abs(rover.x - siteX(rover)) < 60
    && Math.abs(rover.vx) < 40;
  if (input.sample && nearSite && !rover.sampled) {
    rover.sampling = true;
    rover.sampleT += dt;
    if (rover.sampleT >= hold) { rover.sampled = true; rover.sampling = false; }
  } else {
    rover.sampling = false;
    if (!rover.sampled) rover.sampleT = Math.max(0, rover.sampleT - dt * 2);
  }
  return hold;
}
// The sample site sits 70% across the surface — a fixed, readable spot.
export function siteX(rover) {
  return CFG.SURFACE_WIDTH * 0.7;
}
export function sampleProgress(rover, storm) {
  const hold = storm ? CFG.SAMPLE_HOLD_STORM : CFG.SAMPLE_HOLD;
  return Math.min(1, rover.sampleT / hold);
}
// Camera: follow the rover, clamped to the surface bounds, view 1280 wide.
export function roverCameraX(rover) {
  const half = 640;
  return Math.max(0, Math.min(CFG.SURFACE_WIDTH - 1280, rover.x - half));
}
// Rover silhouette points, drawn facing the rover's direction.
export function roverBodyPoints() {
  return [
    [-26, -6], [-26, -16], [-8, -20], [8, -20], [22, -12], [26, -4],
    [26, 2], [-26, 2],
  ];
}
