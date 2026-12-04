// render/chart_view.js — the chart: 48 sectors as an ink-gold grid on deep
// navy, fog over the uncharted, icons and names for revealed worlds, a gold
// ping ring expanding from the ship, and the ship's silhouette.
// This is the cover view: one focal (ping ring + ship), chart lines bright
// enough to read as a MAP at 300 px, never a starfield blob.
import { CFG } from '../config.js';
import { pingRingRadius } from '../ping.js';
import { sectorByCode } from '../galaxy.js';
import { drawWorld } from './planets.js';
import { objectives, nextHint } from '../objectives.js';

// Chart geometry: the grid sits left, the log panel right.
export const CHART = { x: 40, y: 130, w: 760, h: 520 };
export function sectorRect(code) {
  const { col, row } = { col: code.charCodeAt(0) - 65, row: +code.slice(1) - 1 };
  const cw = CHART.w / 8, ch = CHART.h / 6;
  return {
    x: CHART.x + col * cw, y: CHART.y + row * ch, w: cw, h: ch,
    cx: CHART.x + col * cw + cw / 2, cy: CHART.y + row * ch + ch / 2,
  };
}
export function drawChartView(ctx, g, st, textures) {
  drawChartBackground(ctx, g);
  drawChartGrid(ctx, g);
  drawChartContents(ctx, g, st, textures);
  drawPingRing(ctx, st);
  drawChartShip(ctx, g, st);
  drawSuggestedRoute(ctx, st);
  drawChartLabels(ctx, g);
  drawObjectivesPanel(ctx, g, st);
}
// The advisor's suggestion: a cyan dashed line from the ship to the target.
function drawSuggestedRoute(ctx, st) {
  if (!st.suggestion || !st.suggestion.plan) return;
  const a = sectorRect(st.shipSector);
  const b = sectorRect(st.suggestion.plan.to);
  ctx.strokeStyle = '#7FD4FF';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath(); ctx.moveTo(a.cx, a.cy); ctx.lineTo(b.cx, b.cy); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#7FD4FF';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ADVISOR → ' + st.suggestion.plan.to, b.cx, b.cy - 34);
}
// Right-hand panel: the three endings with live progress + the next hint.
function drawObjectivesPanel(ctx, g, st) {
  const x = 830, y = 150, w = 410;
  ctx.fillStyle = 'rgba(232,200,106,0.06)';
  ctx.fillRect(x, y, w, 380);
  ctx.strokeStyle = 'rgba(232,200,106,0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, 380);
  ctx.fillStyle = '#E8C86A';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('EXPEDITION OBJECTIVES', x + 16, y + 28);
  const objs = objectives(g, st.ledger, st.log);
  let oy = y + 60;
  for (const o of objs) {
    ctx.fillStyle = o.done ? '#7FD4FF' : '#F2EAD8';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText((o.done ? '✓ ' : '○ ') + o.id, x + 16, oy);
    ctx.fillStyle = 'rgba(242,234,216,0.7)';
    ctx.font = '13px sans-serif';
    ctx.fillText(o.label, x + 16, oy + 18);
    // Progress bar.
    const frac = Math.min(1, o.current / o.target);
    ctx.strokeStyle = '#E8C86A';
    ctx.strokeRect(x + 16, oy + 28, 240, 10);
    ctx.fillStyle = '#E8C86A';
    ctx.fillRect(x + 16, oy + 28, 240 * frac, 10);
    ctx.fillStyle = '#F2EAD8';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(o.current + ' / ' + o.target + o.unit, x + 268, oy + 37);
    oy += 62;
  }
  // The next step, wrapped to two lines.
  ctx.fillStyle = '#7FD4FF';
  ctx.font = 'bold 14px sans-serif';
  const hint = nextHint(g, st, st.ledger, st.log);
  wrapText(ctx, 'NEXT: ' + hint, x + 16, oy + 14, w - 32, 18);
  // Last discoveries, newest first.
  ctx.fillStyle = '#E8C86A';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('RECENT LOG', x + 16, oy + 66);
  ctx.fillStyle = 'rgba(242,234,216,0.8)';
  ctx.font = '13px sans-serif';
  const recent = st.log.slice(-3).reverse();
  let ly = oy + 86;
  for (const e of recent) {
    ctx.fillText(e.name.toUpperCase() + ' · +' + e.payout + ' CR'
      + (e.filed ? ' · FILED' : ' · UNFILED'), x + 16, ly);
    ly += 18;
  }
  if (recent.length === 0) ctx.fillText('No discoveries yet — ping, jump, land.', x + 16, ly);
}
function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy); yy += lineH; line = word;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}
function drawChartBackground(ctx, g) {
  ctx.fillStyle = '#0A1428';
  ctx.fillRect(0, 0, 1280, 720);
  // Sparse seeded stars behind the grid — kept dim so the lines dominate.
  ctx.fillStyle = 'rgba(242,234,216,0.35)';
  for (let i = 0; i < 60; i++) {
    const x = ((g.seed + i * 173) % 1280);
    const y = ((g.seed + i * 311) % 720);
    ctx.fillRect(x, y, 1.5, 1.5);
  }
}
function drawChartGrid(ctx, g) {
  const cw = CHART.w / 8, ch = CHART.h / 6;
  ctx.strokeStyle = '#E8C86A';
  ctx.lineWidth = 2;
  ctx.strokeRect(CHART.x, CHART.y, CHART.w, CHART.h);
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.55;
  for (let c = 1; c < 8; c++) {
    ctx.beginPath();
    ctx.moveTo(CHART.x + c * cw, CHART.y);
    ctx.lineTo(CHART.x + c * cw, CHART.y + CHART.h);
    ctx.stroke();
  }
  for (let r = 1; r < 6; r++) {
    ctx.beginPath();
    ctx.moveTo(CHART.x, CHART.y + r * ch);
    ctx.lineTo(CHART.x + CHART.w, CHART.y + r * ch);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Column labels go BELOW the grid: the rule strip owns the space above it.
  ctx.fillStyle = '#E8C86A';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  for (let c = 0; c < 8; c++)
    ctx.fillText(String.fromCharCode(65 + c), CHART.x + c * cw + cw / 2, CHART.y + CHART.h + 16);
  ctx.textAlign = 'left';
  for (let r = 0; r < 6; r++)
    ctx.fillText(String(r + 1), CHART.x - 18, CHART.y + r * ch + ch / 2 + 5);
}
function drawChartContents(ctx, g, st, textures) {
  for (const s of g.sectors) {
    const r = sectorRect(s.code);
    if (!s.charted) {
      // Fog: dark sector with a faint "?" — unmapped space stays dark.
      ctx.fillStyle = 'rgba(4,8,18,0.82)';
      ctx.fillRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
      ctx.fillStyle = 'rgba(242,234,216,0.25)';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', r.cx, r.cy + 6);
      continue;
    }
    // Charted sector: faint gold fill, brighter when filed.
    ctx.fillStyle = s.filed ? 'rgba(232,200,106,0.14)' : 'rgba(232,200,106,0.06)';
    ctx.fillRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
    if (s.beacon) {
      ctx.fillStyle = '#7FD4FF';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      const name = g.beacons.find((b) => b.id === s.beacon).short;
      ctx.fillText('◆ ' + name, r.cx, r.cy + 4);
    }
    if (s.world) {
      const w = g.worlds.find((x) => x.id === s.world);
      drawWorld(ctx, textures, w.kind, r.cx, r.cy - 6, 20, null);
      ctx.fillStyle = '#F2EAD8';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(w.name.toUpperCase(), r.cx, r.cy + 34);
      if (w.relic && !w.sampled) {
        ctx.fillStyle = '#E8C86A';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('✦', r.cx + 26, r.cy - 22);
      }
    }
    const hz = g.hazards.find((h) => h.home === s.code);
    if (hz && hz.awake) {
      ctx.fillStyle = '#FF5A4E';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('▲ ' + hz.name.toUpperCase(), r.cx, r.cy - 30);
    }
  }
}
function drawPingRing(ctx, st) {
  if (!st.ping.ring) return;
  const r = sectorRect(st.ping.ring.sector);
  const radius = pingRingRadius(st);
  const alpha = 1 - st.ping.ring.t / CFG.PING_RING_TIME;
  ctx.strokeStyle = 'rgba(127,212,255,' + alpha.toFixed(2) + ')';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(r.cx, r.cy, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(232,200,106,' + (alpha * 0.7).toFixed(2) + ')';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(r.cx, r.cy, radius * 0.7, 0, Math.PI * 2); ctx.stroke();
}
function drawChartShip(ctx, g, st) {
  const r = sectorRect(st.shipSector);
  ctx.save();
  ctx.translate(r.cx, r.cy);
  ctx.rotate(-Math.PI / 4);
  ctx.fillStyle = '#F2EAD8';
  ctx.beginPath();
  ctx.moveTo(14, 0); ctx.lineTo(-10, -8); ctx.lineTo(-6, 0); ctx.lineTo(-10, 8);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // Label the ship only when its sector has no world name to collide with.
  const sec = sectorByCode(g, st.shipSector);
  if (!sec || !sec.world) {
    ctx.fillStyle = '#E8C86A';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SURVEYOR', r.cx, r.cy + 46);
  }
}
function drawChartLabels(ctx, g) {
  ctx.fillStyle = '#E8C86A';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SECTOR CHART — 48 SECTORS  ·  P ping · J jump planner · F file at beacon · 1-6 drive modes',
    CHART.x, CHART.y + CHART.h + 38);
}
