// render/planner_view.js — the jump planner: the route as a dashed gold
// line across the mini-chart, the destination sector half-dark with its
// payout multiplier, and the decision panel: FUEL, TIME, PAYOUT, RISK —
// printed BEFORE the player commits. This panel is the game's route
// decision, and the reason shot 2 exists.
import { CFG, cheb } from '../config.js';
import { sectorRect } from './chart_view.js';
import { sectorByCode } from '../galaxy.js';

export function drawPlannerView(ctx, g, st, plan) {
  ctx.fillStyle = '#0A1428';
  ctx.fillRect(0, 0, 1280, 720);
  drawMiniChart(ctx, g, st, plan);
  drawDecisionPanel(ctx, g, st, plan);
  drawPlannerHints(ctx);
}
// A small chart (left) with the route drawn as a dashed gold line.
function drawMiniChart(ctx, g, st, plan) {
  const ox = 60, oy = 150, cw = 56, ch = 56;
  ctx.strokeStyle = 'rgba(232,200,106,0.6)';
  ctx.lineWidth = 1;
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 8; c++) {
      const code = String.fromCharCode(65 + c) + (r + 1);
      const s = sectorByCode(g, code);
      const x = ox + c * cw, y = oy + r * ch;
      if (s.charted) {
        ctx.fillStyle = 'rgba(232,200,106,0.12)';
        ctx.fillRect(x, y, cw - 2, ch - 2);
      } else {
        ctx.fillStyle = 'rgba(4,8,18,0.8)';
        ctx.fillRect(x, y, cw - 2, ch - 2);
      }
      ctx.strokeRect(x, y, cw - 2, ch - 2);
    }
  const from = st.shipSector, to = plan ? plan.to : st.shipSector;
  const fxy = sectorCenter(from, ox, oy, cw, ch);
  const txy = sectorCenter(to, ox, oy, cw, ch);
  // Dashed route line.
  ctx.strokeStyle = '#E8C86A';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.moveTo(fxy.x, fxy.y); ctx.lineTo(txy.x, txy.y); ctx.stroke();
  ctx.setLineDash([]);
  // Ship marker and destination marker.
  ctx.fillStyle = '#F2EAD8';
  ctx.beginPath(); ctx.arc(fxy.x, fxy.y, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = plan && plan.blind ? '#FF5A4E' : '#E8C86A';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(plan && plan.blind ? '?' : '◆', txy.x, txy.y + 7);
  ctx.fillStyle = '#F2EAD8';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('FROM ' + from + '  →  ' + to, ox + 224, oy + 380);
}
function sectorCenter(code, ox, oy, cw, ch) {
  const c = code.charCodeAt(0) - 65, r = +code.slice(1) - 1;
  return { x: ox + c * cw + cw / 2, y: oy + r * ch + ch / 2 };
}
// The decision panel (right): four quantities + the COMMIT button.
function drawDecisionPanel(ctx, g, st, plan) {
  const x = 620, y = 150, w = 600, h = 400;
  ctx.fillStyle = 'rgba(232,200,106,0.08)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#E8C86A';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#E8C86A';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left';
  const target = plan ? sectorByCode(g, plan.to) : null;
  const wname = target && target.world
    ? g.worlds.find((w) => w.id === target.world).name.toUpperCase() : 'DEEP SPACE';
  ctx.fillText('JUMP TO ' + (plan ? plan.to : '—') + ' · ' + wname, x + 24, y + 44);
  if (!plan) {
    ctx.fillStyle = '#F2EAD8';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('CLICK A SECTOR ON THE CHART TO PLAN A JUMP', x + 24, y + 110);
    return;
  }
  // The four decision quantities, each on its own high-contrast line.
  const rows = [
    ['FUEL', plan.fuel + '  (have ' + Math.round(st.ledger.fuel) + ')', plan.fuel > st.ledger.fuel],
    ['TIME', plan.time.toFixed(1) + 'y  (year ' + Math.floor(st.ledger.year) + '/150)', false],
    ['PAYOUT', '×' + plan.payoutMult + (plan.blind ? ' UNMAPPED' : '')
      + (plan.outer ? ' · OUTER' : ''), false],
    ['RISK', plan.risks.length ? plan.risks.join(' · ') : 'NONE KNOWN', plan.risks.length > 0],
  ];
  let ry = y + 100;
  for (const [label, value, bad] of rows) {
    ctx.fillStyle = '#E8C86A';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(label, x + 24, ry);
    ctx.fillStyle = bad ? '#FF5A4E' : '#F2EAD8';
    ctx.font = 'bold 20px sans-serif';
    // Long values (RISK lists) wrap inside the panel instead of overflowing.
    const maxW = x + w - 24 - (x + 160);
    if (ctx.measureText(value).width <= maxW) {
      ctx.fillText(value, x + 160, ry);
      ry += 46;
    } else {
      const words = value.split(' ');
      let line = '', ly = ry;
      for (const word of words) {
        const test = line ? line + ' ' + word : word;
        if (ctx.measureText(test).width > maxW && line) {
          ctx.fillText(line, x + 160, ly); ly += 24; line = word;
        } else line = test;
      }
      if (line) ctx.fillText(line, x + 160, ly);
      ry = ly + 46;
    }
  }
  if (plan.fold) {
    ctx.fillStyle = '#7FD4FF';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('FOLD DRIVE: d=2 FOR THE FUEL OF d=1', x + 24, ry + 6);
  }
  // COMMIT button.
  ctx.fillStyle = plan.fuel > st.ledger.fuel ? 'rgba(255,90,78,0.25)' : '#E8C86A';
  ctx.fillRect(x + 24, y + h - 84, 220, 52);
  ctx.fillStyle = plan.fuel > st.ledger.fuel ? '#FF5A4E' : '#0A1428';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(plan.fuel > st.ledger.fuel ? 'NO FUEL' : 'COMMIT  ⏎', x + 48, y + h - 50);
  ctx.fillStyle = '#F2EAD8';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('ESC cancels · the price is printed before you pay it',
    x + 260, y + h - 50);
}
function drawPlannerHints(ctx) {
  ctx.fillStyle = 'rgba(242,234,216,0.7)';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('JUMP PLANNER — every jump prints fuel + time before you commit.',
    60, 600);
  ctx.fillText('Unmapped sectors pay double. Outer sectors pay 1.5x. Both stack to x3.',
    60, 624);
}
