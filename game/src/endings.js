// endings.js — 3 endings and 3 ways to lose. The results screen ALWAYS
// names the ending or the cause, plus the stats. The first ending reached
// ends the run; the player may CONTINUE EXPEDITION to chase another one.
import { CFG } from './config.js';
import { chartComplete } from './chart.js';
import { filedRelics } from './logbook.js';

// Check endings in priority order. Returns {ending, detail} or null.
export function checkEndings(g, st, ledger, log) {
  if (chartComplete(g) && ledger.year < CFG.YEAR_LIMIT)
    return { ending: 'CARTOGRAPHER', detail: 'CHART 100% FILED' };
  const far = g.sectors.find((s) => s.code === 'H1');
  if (far && far.filed && st.lastFiledBeacon === 'H1'
      && filedRelics(log) >= CFG.PILGRIM_RELICS)
    return { ending: 'PILGRIM', detail: filedRelics(log) + ' RELICS FILED AT THE FAR BEACON' };
  const filedCredits = log.filter((e) => e.filed)
    .reduce((s, e) => s + e.payout, 0);
  if (filedCredits >= CFG.MAGNATE_CREDITS && ledger.year < CFG.YEAR_LIMIT)
    return { ending: 'MAGNATE', detail: filedCredits + ' CREDITS FILED' };
  return null;
}
// Check the three failures. Returns {cause, detail} or null.
export function checkFailure(g, st, ledger) {
  if (ledger.hull <= 0)
    return { cause: 'LOST IN THE DARK', detail: 'hull breached — unfiled log lost' };
  if (ledger.fuel <= 0 && !st.atBeacon && !st.iceReachable)
    return { cause: 'STRANDED', detail: 'no fuel, no beacon, no ice in reach' };
  if (ledger.year >= CFG.YEAR_LIMIT)
    return { cause: 'CLOCK OUT', detail: 'year 150 — the chart stays unfinished' };
  return null;
}
// Results data: one object the results view renders and the dossier keeps.
export function resultsData(g, st, ledger, log, ending, failure) {
  const filed = log.filter((e) => e.filed);
  const lost = st.lostLog || [];
  return {
    ending: ending ? ending.ending : null,
    endingDetail: ending ? ending.detail : null,
    cause: failure ? failure.cause : null,
    causeDetail: failure ? failure.detail : null,
    discoveries: log.map((e) => ({
      name: e.name, kind: e.kind, payout: e.payout,
      state: e.filed ? 'FILED' : 'LOST',
    })),
    lostCount: lost.length,
    creditsTotal: ledger.credits,
    creditsFiled: filed.reduce((s, e) => s + e.payout, 0),
    relics: g.relics.filter((r) => r.collected).length,
    relicsFiled: filedRelics(log),
    drives: g.drives.filter((d) => d.unlocked).length,
    worlds: new Set(log.map((e) => e.world)).size,
    chartedPct: Math.floor(
      (g.sectors.filter((s) => s.charted).length / CFG.SECTORS) * 100),
    yearsUsed: Math.round(ledger.year * 10) / 10,
    jumps: ledger.jumps, pings: ledger.pings, refuels: ledger.refuels,
  };
}
