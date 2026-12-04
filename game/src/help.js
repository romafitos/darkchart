// help.js — the in-game help overlay (key H on the chart view).
// One panel, plain language: the loop, the keys, the three endings, and
// the one rule that matters (file before you lose it). No manual needed.
export const HELP_LINES = [
  ['THE LOOP', 'Ping to chart sectors. Jump to worlds. Land the rover,'],
  ['', 'sample the world, log the discovery. Fly to a beacon and'],
  ['', 'press F to FILE the chart — unfiled log dies with the ship.'],
  ['', ''],
  ['KEYS', 'Arrows / WASD — fly the ship, drive the rover'],
  ['', 'P — ping (chart 3x3, costs 4 energy, wakes things)'],
  ['', 'J — jump planner (fuel + time + payout + risk, before you pay)'],
  ['', 'Enter — commit jump / land in the orbit ring'],
  ['', 'Space — hold to sample at the site marker'],
  ['', 'F — file chart at a beacon (also refuels + recharges)'],
  ['', 'G — route advisor (cheapest next move, cyan line)'],
  ['', '1-6 — switch drive mode (once its relic pair is filed)'],
  ['', 'T — tether home (once per filing, when TETHER is active)'],
  ['', 'M — mute · H — this help · Esc — back to the chart'],
  ['', ''],
  ['ENDINGS', 'CARTOGRAPHER — chart + file all 48 sectors before year 150'],
  ['', 'PILGRIM — file 6 relics at the Far Beacon (H1)'],
  ['', 'MAGNATE — file 1,000 credits before year 150'],
  ['', ''],
  ['THE RULE', 'Unmapped space pays double. Outer sectors pay 1.5x.'],
  ['', 'The map is the score — so chart it, then file it.'],
];
// Draw the overlay centred on the canvas.
export function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(6,13,30,0.95)';
  ctx.fillRect(190, 60, 900, 600);
  ctx.strokeStyle = '#E8C86A';
  ctx.lineWidth = 2;
  ctx.strokeRect(190, 60, 900, 600);
  ctx.textAlign = 'left';
  let y = 110;
  for (const [head, body] of HELP_LINES) {
    if (head) {
      ctx.fillStyle = '#E8C86A';
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText(head, 220, y);
    }
    if (body) {
      ctx.fillStyle = '#F2EAD8';
      ctx.font = '15px sans-serif';
      ctx.fillText(body, head ? 340 : 220, y);
    }
    y += 24;
  }
  ctx.fillStyle = '#7FD4FF';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PRESS H OR ESC TO CLOSE', 640, 640);
}
