// render/space_view.js — flight in a sector: starfield, the world at the
// centre with its orbit ring, beacons, the ship with its drift trail,
// drift mines, the pulsar beam, and the gravity well's pull.
// The ship silhouette must read at a glance; thrust shows as a flame.
import { CFG } from '../config.js';
import { shipHullPoints, shipSpeed } from '../ship.js';
import { drawWorld } from './planets.js';
import { minesForSector, pulsarBeam } from '../hazards.js';
import { sectorByCode } from '../galaxy.js';
import { worldBySector } from '../data/worlds.js';

export function drawSpaceView(ctx, g, st, textures, clockSec) {
  drawSpaceBackground(ctx, g);
  const sector = sectorByCode(g, st.shipSector);
  const world = sector && sector.world ? worldBySector(g.worlds, st.shipSector) : null;
  if (world) drawOrbitWorld(ctx, textures, world, st);
  if (sector && sector.beacon) drawBeacon(ctx, sector);
  drawMines(ctx, g, st);
  drawPulsar(ctx, g, clockSec);
  drawTrail(ctx, st.ship);
  drawShip(ctx, st.ship);
  drawSpaceCaption(ctx, g, st, world);
}
function drawSpaceBackground(ctx, g) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#060D1E'); grad.addColorStop(1, '#0A1428');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  // Two star layers, seeded positions — stable per seed.
  for (let i = 0; i < 140; i++) {
    const x = ((g.seed * 7 + i * 191) % 1280);
    const y = ((g.seed * 13 + i * 271) % 720);
    const bright = i % 7 === 0;
    ctx.fillStyle = bright ? 'rgba(242,234,216,0.9)' : 'rgba(242,234,216,0.4)';
    ctx.fillRect(x, y, bright ? 2.5 : 1.5, bright ? 2.5 : 1.5);
  }
  // A faint nebula wash for depth, kept dark so the ship stays the focal.
  const neb = ctx.createRadialGradient(980, 140, 20, 980, 140, 320);
  neb.addColorStop(0, 'rgba(74,45,143,0.20)');
  neb.addColorStop(1, 'rgba(74,45,143,0)');
  ctx.fillStyle = neb;
  ctx.fillRect(0, 0, 1280, 720);
}
function drawOrbitWorld(ctx, textures, world, st) {
  // Orbit ring the ship must enter to land.
  ctx.strokeStyle = 'rgba(232,200,106,0.5)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath(); ctx.arc(640, 360, 150, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  drawWorld(ctx, textures, world.kind, 640, 360, 95, world.name);
  ctx.fillStyle = '#E8C86A';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ORBIT RING — SLOW BELOW 60 TO LAND', 640, 360 + 172);
  if (world.sampled) {
    ctx.fillStyle = '#7FD4FF';
    ctx.fillText('✓ SAMPLED', 640, 360 - 112);
  }
}
function drawBeacon(ctx, sector) {
  ctx.strokeStyle = '#7FD4FF';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(640, 360, 60, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#7FD4FF';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('◆ BEACON — FILE (F) · REFUEL · RECHARGE', 640, 360 + 82);
}
function drawMines(ctx, g, st) {
  const mines = minesForSector(g, st.shipSector);
  for (const m of mines) {
    ctx.fillStyle = '#FF5A4E';
    ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#FF5A4E';
    ctx.lineWidth = 1.5;
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(m.x + Math.cos(a) * m.r, m.y + Math.sin(a) * m.r);
      ctx.lineTo(m.x + Math.cos(a) * (m.r + 8), m.y + Math.sin(a) * (m.r + 8));
      ctx.stroke();
    }
  }
}
function drawPulsar(ctx, g, clockSec) {
  const beam = pulsarBeam(g, clockSec);
  if (beam === null) return;
  ctx.save();
  ctx.translate(640, 360);
  ctx.rotate(beam);
  const grad = ctx.createLinearGradient(0, 0, 640, 0);
  grad.addColorStop(0, 'rgba(255,90,78,0.55)');
  grad.addColorStop(1, 'rgba(255,90,78,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, -10, 640, 20);
  ctx.restore();
  ctx.fillStyle = '#FF5A4E';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PULSAR BEAM — TIME YOUR CROSSING', 640, 40);
}
function drawTrail(ctx, ship) {
  if (ship.trail.length < 2) return;
  ctx.strokeStyle = 'rgba(127,212,255,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ship.trail[0].x, ship.trail[0].y);
  for (const p of ship.trail) ctx.lineTo(p.x, p.y);
  ctx.stroke();
}
function drawShip(ctx, ship) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    ctx.fillStyle = '#FFB347';
    ctx.beginPath();
    ctx.moveTo(-20, -5); ctx.lineTo(-34, -2);
    ctx.lineTo(-20, 5); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#F2EAD8';
  ctx.beginPath();
  const pts = shipHullPoints();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of pts.slice(1)) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0A1428';
  ctx.beginPath(); ctx.arc(6, 0, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Speed readout under the ship — drift you can see as a number.
  ctx.fillStyle = 'rgba(242,234,216,0.8)';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPEED ' + Math.round(shipSpeed(ship)), ship.x, ship.y + 40);
}
function drawSpaceCaption(ctx, g, st, world) {
  ctx.fillStyle = '#F2EAD8';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  const label = world ? world.name.toUpperCase() + ' — ' + world.kind.toUpperCase()
    : 'DEEP SPACE';
  ctx.fillText('SECTOR ' + st.shipSector + ' · ' + label, 40, 690);
  ctx.textAlign = 'right';
  ctx.fillText('ARROWS thrust/turn · ENTER land · ESC chart', 1240, 690);
}
