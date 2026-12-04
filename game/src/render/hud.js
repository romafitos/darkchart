// render/hud.js — the heads-up display, drawn on every view.
// The CHARTED % is the biggest number on screen (≥64 px): it is the score.
// Fuel, energy, credits, log and year sit in a strip; the rule strip names
// the twist; the Listener gets a distance bar when it is awake.
import { CFG } from '../config.js';
import { chartedPct } from '../chart.js';
import { loggedWorlds } from '../logbook.js';
import { activeDrive, unlockedDrives } from '../drives.js';
import { listenerDistance } from '../jump.js';

export function drawHUD(ctx, g, st, ledger, log) {
  drawTopStrip(ctx, g, st, ledger, log);
  drawRuleStrip(ctx);
  drawDriveStrip(ctx, g);
  drawListenerBar(ctx, g, st);
}
function drawTopStrip(ctx, g, st, ledger, log) {
  // Navy band across the top.
  ctx.fillStyle = 'rgba(6,13,30,0.92)';
  ctx.fillRect(0, 0, 1280, 96);
  ctx.strokeStyle = 'rgba(232,200,106,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, 96); ctx.lineTo(1280, 96); ctx.stroke();
  // CHARTED % — the score, huge, top-left.
  ctx.fillStyle = '#E8C86A';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CHARTED ' + chartedPct(g) + '%', 24, 68);
  // Resource figures, right-aligned in a row.
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'right';
  const items = [
    'FUEL ' + Math.round(ledger.fuel),
    'ENERGY ' + Math.round(ledger.energy),
    'CR ' + ledger.credits,
    'LOG ' + loggedWorlds(log) + '/24',
    'YEAR ' + Math.floor(ledger.year) + '/150',
  ];
  let x = 1256;
  for (const it of items) {
    ctx.fillStyle = '#F2EAD8';
    ctx.fillText(it, x, 42);
    x -= ctx.measureText(it).width + 28;
  }
  // Hull pips under the resources.
  ctx.textAlign = 'right';
  ctx.font = 'bold 18px sans-serif';
  let pips = '';
  for (let i = 0; i < CFG.HULL_MAX; i++)
    pips += i < ledger.hull ? '◆ ' : '◇ ';
  ctx.fillStyle = ledger.hull <= 1 ? '#FF5A4E' : '#F2EAD8';
  ctx.fillText('HULL ' + pips, 1256, 74);
  // Noise meter: pings wake things.
  ctx.fillStyle = '#F2EAD8';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('NOISE ' + '●'.repeat(st.ping.noise) + '○'.repeat(3 - st.ping.noise)
    + '  ·  SEED ' + g.seed, 24, 88);
}
function drawRuleStrip(ctx) {
  ctx.fillStyle = '#E8C86A';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE MAP IS THE SCORE — UNMAPPED PAYS DOUBLE', 640, 122);
}
function drawDriveStrip(ctx, g) {
  const active = activeDrive(g);
  const unlocked = unlockedDrives(g);
  ctx.fillStyle = 'rgba(242,234,216,0.75)';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  const modes = g.drives.map((d) =>
    d.id + (d.active ? ' ●' : d.unlocked ? ' ○' : ' —')).join('   ');
  ctx.fillText('DRIVES ' + unlocked + '/6   ' + modes, 24, 706);
  if (active) {
    ctx.fillStyle = '#7FD4FF';
    ctx.textAlign = 'right';
    ctx.fillText('ACTIVE DRIVE: ' + active, 1256, 706);
  }
}
function drawListenerBar(ctx, g, st) {
  const d = listenerDistance(g, st);
  if (d === null) return;
  ctx.fillStyle = '#FF5A4E';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LISTENER DISTANCE: ' + d + ' SECTORS — FILE THE CHART',
    640, 148);
  // Bar: full when far, empty when it arrives.
  const w = 220, frac = Math.max(0, Math.min(1, d / 8));
  ctx.strokeStyle = '#FF5A4E';
  ctx.lineWidth = 2;
  ctx.strokeRect(640 - w / 2, 156, w, 10);
  ctx.fillStyle = '#FF5A4E';
  ctx.fillRect(640 - w / 2, 156, w * frac, 10);
}
