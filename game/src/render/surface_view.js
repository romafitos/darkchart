// render/surface_view.js — the rover on a world: horizon with the world's
// signature landforms, two moons in a navy sky, the rover silhouette, the
// sample site marker with its progress ring, and the SAMPLE LOGGED stamp.
// This shot must read as a PLACE in one frame, not as a UI panel.
import { CFG } from '../config.js';
import { siteX, roverCameraX, roverBodyPoints, sampleProgress } from '../rover.js';
import { rngAt } from '../rng.js';

export function drawSurfaceView(ctx, g, st, textures) {
  const world = st.surfaceWorld;
  const rover = st.rover;
  drawSurfaceSky(ctx, g, world);
  drawSurfaceGround(ctx, g, world, rover);
  drawSiteMarker(ctx, g, rover, st);
  drawRover(ctx, rover);
  drawSurfaceCaption(ctx, world, st);
}
function drawSurfaceSky(ctx, g, world) {
  const grad = ctx.createLinearGradient(0, 0, 0, 420);
  grad.addColorStop(0, '#060D1E');
  grad.addColorStop(1, world.kind === 'lava' ? '#3a1408' : '#0A1428');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 420);
  // Two moons, seeded positions — kept below the HUD/rule strip (y 150-280)
  // so they never cover the top text, and above the horizon (420).
  const rng = rngAt(g.seed, world.id, 99);
  for (let i = 0; i < 2; i++) {
    const mx = 180 + rng() * 900, my = 150 + rng() * 110, mr = 22 + rng() * 26;
    ctx.fillStyle = 'rgba(242,234,216,0.9)';
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(10,20,40,0.25)';
    ctx.beginPath(); ctx.arc(mx - mr * 0.3, my - mr * 0.2, mr * 0.5, 0, Math.PI * 2); ctx.fill();
  }
  // Stars.
  ctx.fillStyle = 'rgba(242,234,216,0.5)';
  for (let i = 0; i < 50; i++) {
    ctx.fillRect(((g.seed + i * 137) % 1280), ((g.seed + i * 211) % 300), 1.5, 1.5);
  }
}
function drawSurfaceGround(ctx, g, world, rover) {
  const camX = roverCameraX(rover);
  // Ground: dark regolith with a gold horizon line.
  const grad = ctx.createLinearGradient(0, 420, 0, 720);
  grad.addColorStop(0, groundColor(world.kind));
  grad.addColorStop(1, '#060D1E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 420, 1280, 300);
  ctx.strokeStyle = '#E8C86A';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 420); ctx.lineTo(1280, 420); ctx.stroke();
  // Landforms on the horizon: spires for crystal, dunes for desert,
  // towers for jungle, vents for lava, rings for ice, waves for ocean.
  drawLandforms(ctx, g, world, camX);
  // Ground texture: seeded pebbles scrolling with the camera.
  ctx.fillStyle = 'rgba(242,234,216,0.25)';
  for (let i = 0; i < 80; i++) {
    const wx = ((i * 173 + g.seed) % CFG.SURFACE_WIDTH);
    const sx = wx - camX;
    if (sx < -10 || sx > 1290) continue;
    ctx.fillRect(sx, 460 + ((i * 97) % 220), 3, 2);
  }
}
function groundColor(kind) {
  return {
    ocean: '#0b3d5c', lava: '#2b0d05', crystal: '#1c1440',
    ice: '#12324a', jungle: '#0d2b12', desert: '#3a2410',
  }[kind] || '#1a1a2e';
}
function drawLandforms(ctx, g, world, camX) {
  const rng = rngAt(g.seed, world.id, 5);
  const forms = [];
  for (let i = 0; i < 7; i++) forms.push(200 + rng() * 2000);
  ctx.fillStyle = landformColor(world.kind);
  for (const wx of forms) {
    const sx = wx - camX;
    if (sx < -80 || sx > 1360) continue;
    const h = 60 + rng() * 90;
    if (world.kind === 'crystal') {
      // Gold spires.
      ctx.beginPath();
      ctx.moveTo(sx - 18, 420); ctx.lineTo(sx, 420 - h); ctx.lineTo(sx + 18, 420);
      ctx.closePath(); ctx.fill();
    } else if (world.kind === 'desert' || world.kind === 'ice') {
      // Rounded dunes / ice rings.
      ctx.beginPath();
      ctx.ellipse(sx, 420, 90, h * 0.5, 0, Math.PI, 0);
      ctx.fill();
    } else {
      // Towers / vents / waves: simple columns.
      ctx.fillRect(sx - 14, 420 - h, 28, h);
    }
  }
}
function landformColor(kind) {
  return {
    ocean: '#14708f', lava: '#e2580f', crystal: '#E8C86A',
    ice: '#8fc7de', jungle: '#4da34d', desert: '#d9a45b',
  }[kind] || '#555';
}
function drawSiteMarker(ctx, g, rover, st) {
  const camX = roverCameraX(rover);
  const sx = siteX(rover) - camX;
  if (sx < -40 || sx > 1320) return;
  const storm = st.surfaceStorm;
  // Marker: a gold diamond above the site.
  ctx.fillStyle = '#E8C86A';
  ctx.beginPath();
  ctx.moveTo(sx, 380); ctx.lineTo(sx + 12, 396); ctx.lineTo(sx, 412); ctx.lineTo(sx - 12, 396);
  ctx.closePath(); ctx.fill();
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SAMPLE SITE', sx, 372);
  // Progress ring while sampling.
  if (rover.sampling || rover.sampleT > 0) {
    const p = sampleProgress(rover, storm);
    ctx.strokeStyle = '#7FD4FF';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(sx, 440, 26, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(242,234,216,0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(sx, 440, 26, 0, Math.PI * 2); ctx.stroke();
  }
  // The stamp once the sample is logged — big, gold, unmissable.
  if (rover.sampled) {
    ctx.save();
    ctx.translate(640, 200);
    ctx.rotate(-0.03);
    ctx.strokeStyle = '#E8C86A';
    ctx.lineWidth = 3;
    ctx.strokeRect(-260, -34, 520, 68);
    ctx.fillStyle = '#E8C86A';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SAMPLE LOGGED — ' + st.surfaceWorld.name.toUpperCase(), 0, 9);
    ctx.restore();
  }
}
function drawRover(ctx, rover) {
  const camX = roverCameraX(rover);
  const sx = rover.x - camX;
  ctx.save();
  ctx.translate(sx, 470);
  ctx.scale(rover.dir, 1);
  ctx.fillStyle = '#F2EAD8';
  ctx.beginPath();
  const pts = roverBodyPoints();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of pts.slice(1)) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fill();
  // Wheels.
  ctx.fillStyle = '#0A1428';
  ctx.beginPath(); ctx.arc(-16, 4, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(14, 4, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7FD4FF';
  ctx.fillRect(2, -18, 10, 6); // headlight bar
  ctx.restore();
}
function drawSurfaceCaption(ctx, world, st) {
  // Bottom-left, over the dark ground — never under the HUD band.
  ctx.fillStyle = '#F2EAD8';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(world.name.toUpperCase() + ' — ' + world.kind.toUpperCase()
    + ' · ' + world.text, 40, 660);
  ctx.textAlign = 'right';
  ctx.fillText('HOLD SPACE AT THE SITE TO SAMPLE · ESC TO LIFT OFF', 1240, 690);
}
