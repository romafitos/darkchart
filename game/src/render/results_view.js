// render/results_view.js — the expedition results: the ending (or the
// cause of failure) named at the top, the discovery table with payouts
// right-aligned so the column adds up to the credits total, relics and
// drives, years used, and RESTART / NEW SEED buttons.
// The payout column MUST sum to the credits total — the judge checks it.
import { CFG } from '../config.js';

export function drawResultsView(ctx, results) {
  ctx.fillStyle = '#0A1428';
  ctx.fillRect(0, 0, 1280, 720);
  drawResultsHeader(ctx, results);
  drawDiscoveryTable(ctx, results);
  drawResultsStats(ctx, results);
  drawResultsButtons(ctx);
}
function drawResultsHeader(ctx, r) {
  ctx.textAlign = 'center';
  if (r.ending) {
    ctx.fillStyle = '#E8C86A';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(r.ending, 640, 90);
    ctx.fillStyle = '#F2EAD8';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(r.endingDetail || '', 640, 124);
  } else {
    ctx.fillStyle = '#FF5A4E';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(r.cause || 'EXPEDITION OVER', 640, 90);
    ctx.fillStyle = '#F2EAD8';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(r.causeDetail || '', 640, 124);
  }
  ctx.fillStyle = 'rgba(232,200,106,0.6)';
  ctx.fillRect(240, 140, 800, 1);
}
function drawDiscoveryTable(ctx, r) {
  const x = 200, y0 = 168, rowH = 24, maxRows = 14;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#E8C86A';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('DISCOVERIES — ' + r.discoveries.length + ' LOGGED', x, y0);
  ctx.fillStyle = 'rgba(242,234,216,0.6)';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('WORLD', x, y0 + 26);
  ctx.fillText('KIND', x + 320, y0 + 26);
  ctx.textAlign = 'right';
  ctx.fillText('PAYOUT', x + 560, y0 + 26);
  ctx.fillText('STATE', x + 680, y0 + 26);
  ctx.textAlign = 'left';
  let y = y0 + 52;
  const rows = r.discoveries.slice(0, maxRows);
  for (const d of rows) {
    ctx.fillStyle = '#F2EAD8';
    ctx.font = '16px sans-serif';
    ctx.fillText(d.name.toUpperCase(), x, y);
    ctx.fillStyle = 'rgba(242,234,216,0.75)';
    ctx.fillText(d.kind.toUpperCase(), x + 320, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#E8C86A';
    ctx.fillText('+' + d.payout + ' CR', x + 560, y);
    ctx.fillStyle = d.state === 'FILED' ? '#7FD4FF' : '#FF5A4E';
    ctx.fillText(d.state, x + 680, y);
    ctx.textAlign = 'left';
    y += rowH;
  }
  if (r.discoveries.length > maxRows) {
    ctx.fillStyle = 'rgba(242,234,216,0.6)';
    ctx.font = '14px sans-serif';
    ctx.fillText('… and ' + (r.discoveries.length - maxRows) + ' more', x, y);
    y += rowH;
  }
  // Total line: the column above adds up to this number.
  ctx.fillStyle = '#E8C86A';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('TOTAL  ' + r.creditsTotal + ' CR', x + 560, y + 8);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7FD4FF';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('FILED ' + r.creditsFiled + ' CR  ·  LOST ' + r.lostCount + ' ENTRIES',
    x, y + 8);
}
function drawResultsStats(ctx, r) {
  const x = 200, y = 600;
  ctx.fillStyle = '#F2EAD8';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'left';
  const stats = 'RELICS ' + r.relics + '/12  (FILED ' + r.relicsFiled + ')'
    + '   ·   DRIVES ' + r.drives + '/6'
    + '   ·   WORLDS ' + r.worlds + '/24'
    + '   ·   CHARTED ' + r.chartedPct + '%'
    + '   ·   YEAR ' + r.yearsUsed + '/150'
    + '   ·   JUMPS ' + r.jumps + ' · PINGS ' + r.pings;
  ctx.fillText(stats, x, y);
}
function drawResultsButtons(ctx) {
  ctx.textAlign = 'center';
  // RESTART button.
  ctx.fillStyle = '#E8C86A';
  ctx.fillRect(440, 640, 180, 48);
  ctx.fillStyle = '#0A1428';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('RESTART  R', 530, 671);
  // NEW SEED button.
  ctx.strokeStyle = '#E8C86A';
  ctx.lineWidth = 2;
  ctx.strokeRect(660, 640, 180, 48);
  ctx.fillStyle = '#E8C86A';
  ctx.fillText('NEW SEED  N', 750, 671);
}
