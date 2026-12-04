// main.js — game loop (fixed-step 60 Hz) + state machine.
// States: title / chart / plan / flight / surface / results.
// The state object S is the whole run: galaxy, ledger, log, ship, rover.
// ?shot=N in the URL builds a scripted screenshot state instead of a
// fresh run, renders one frame, and sets window.__shotReady.
import { CFG, ringMult } from './config.js';
import { buildGalaxy, sectorByCode } from './galaxy.js';
import { fileChart } from './chart.js';
import { newLedger, refuelAtBeacon, rechargeAtBeacon } from './ledger.js';
import { logEntry, fileLog, loseUnfiled, loggedWorlds } from './logbook.js';
import { firePing, stepPingRing } from './ping.js';
import { planJump, commitJump } from './jump.js';
import { checkDriveUnlocks, setActiveDrive, activeDrive, armGhost, tetherHome } from './drives.js';
import { applyJumpHazards, minesForSector, inPulsarBeam, listenerArrival } from './hazards.js';
import { newShip, stepShip, landingCheck, resetShipPosition, shipSpeed } from './ship.js';
import { newRover, stepRover, siteX } from './rover.js';
import { checkEndings, checkFailure, resultsData } from './endings.js';
import { bakePlanetTextures } from './render/planets.js';
import { drawChartView } from './render/chart_view.js';
import { drawSpaceView } from './render/space_view.js';
import { drawSurfaceView } from './render/surface_view.js';
import { drawHUD } from './render/hud.js';
import { drawPlannerView } from './render/planner_view.js';
import { drawResultsView } from './render/results_view.js';
import { newAudio, ensureAudio, setMuted, playPing, playChime, playStamp, playAlarm, playUnlock, playJump, setThrust } from './audio.js';
import { newInput, attachInput, moveInput, wasPressed, endFrameInput, driveKeyPressed } from './input.js';
import { setupShot, payoutFor } from './shots.js';
import { suggestRoute } from './route.js';
import { drawHelp } from './help.js';
import { worldBySector } from './data/worlds.js';

// A fresh run: ship at Home Beacon D3, chart empty except home sector.
export function newState(seed) {
  const g = buildGalaxy(seed);
  const S = {
    g, seed, ledger: newLedger(), log: [],
    shipSector: 'D3', ship: newShip('D3'),
    ping: { noise: 0, ring: null, lastGain: 0, totalCharted: 0 },
    view: 'title', plan: null, lastJump: null,
    lastBeacon: 'D3', lastFiledBeacon: null, atBeacon: true,
    iceReachable: false, listenerJumps: 0,
    ghostArmed: false, tetherReady: false,
    surfaceWorld: null, rover: null, surfaceStorm: false,
    results: null, lostLog: [], clockSec: 0, muted: false,
    blindArrival: false, minesHit: new Set(), lastBeamHit: -99,
    banner: null, bannerT: 0, helpOpen: false, suggestion: null,
  };
  sectorByCode(g, 'D3').charted = true;
  return S;
}
// Sample the world the rover stands on. Payout: base x blind x outer;
// desert with a relic gives the relic, desert without gives a fragment.
export function sampleWorld(S) {
  const w = S.surfaceWorld;
  if (!w || w.sampled) return null;
  const sector = sectorByCode(S.g, w.sector);
  const blind = S.blindArrival;
  let payout = payoutFor(S.g, w, blind);
  let relic = null;
  if (w.relic) {
    relic = w.relic;
    payout += CFG.RELIC_VALUE;
    const r = S.g.relics.find((x) => x.id === relic);
    if (r) r.collected = true;
  }
  w.sampled = true;
  const entry = logEntry(w, payout, { relic, blind, outer: sector.ring >= 3, year: S.ledger.year });
  S.log.push(entry);
  S.ledger.credits += payout;
  // Resource by kind: ice refuels, ocean recharges, lava patches hull.
  // SIPHON doubles the ICE/OCEAN gain and adds +0.5y per sample.
  const siphon = activeDrive(S.g) === 'SIPHON';
  const iceGain = siphon && w.kind === 'ice' ? CFG.ICE_FUEL * 2 : CFG.ICE_FUEL;
  const oceanGain = siphon && w.kind === 'ocean' ? CFG.OCEAN_ENERGY * 2 : CFG.OCEAN_ENERGY;
  if (w.kind === 'ice') S.ledger.fuel = Math.min(CFG.FUEL_MAX, S.ledger.fuel + iceGain);
  if (w.kind === 'ocean') S.ledger.energy = Math.min(CFG.ENERGY_MAX, S.ledger.energy + oceanGain);
  if (w.kind === 'lava') S.ledger.hull = Math.min(CFG.HULL_MAX, S.ledger.hull + CFG.LAVA_HULL + (siphon ? 1 : 0));
  if (siphon) S.ledger.year = Math.min(CFG.YEAR_LIMIT, S.ledger.year + 0.5);
  return entry;
}
// File the chart at a beacon: bank sectors + log, refuel, recharge, unlock.
export function fileAtBeacon(S) {
  const sector = sectorByCode(S.g, S.shipSector);
  if (!sector || !sector.beacon) return { ok: false, reason: 'NO BEACON HERE' };
  const sectorsFiled = fileChart(S.g);
  const logFiled = fileLog(S.log);
  S.ledger.credits += sectorsFiled * CFG.SECTOR_FILE_VALUE;
  refuelAtBeacon(S.ledger);
  rechargeAtBeacon(S.ledger);
  const fresh = checkDriveUnlocks(S.g, S.log);
  S.lastFiledBeacon = S.shipSector;
  S.lastBeacon = S.shipSector;
  S.tetherReady = true; // TETHER re-arms on every filing
  return { ok: true, sectorsFiled, logFiled, fresh };
}
export function banner(S, text) { S.banner = text; S.bannerT = 3; }
// --- per-frame update -------------------------------------------------
function updateChart(S, input, audio) {
  if (wasPressed(input, 'p')) {
    const r = firePing(S.g, S, S.ledger, activeDrive(S.g));
    if (r.ok) {
      playPing(audio);
      banner(S, 'PING — CHARTED +' + r.newly.length + ' SECTORS'
        + (r.wake ? ' · ' + r.wake.name.toUpperCase() + ' WAKES' : ''));
      if (r.wake) playAlarm(audio);
    } else banner(S, r.reason);
  }
  if (wasPressed(input, 'j')) { S.view = 'plan'; S.plan = null; }
  // Help overlay (H), drawn over the chart.
  if (wasPressed(input, 'h')) S.helpOpen = !S.helpOpen;
  // Route advisor (G): suggest the cheapest next move, drawn in cyan.
  if (wasPressed(input, 'g')) {
    S.suggestion = S.suggestion ? null : suggestRoute(S.g, S, S.ledger);
    if (S.suggestion) banner(S, S.suggestion.reason);
  }
  if (wasPressed(input, 'f')) {
    const r = fileAtBeacon(S);
    if (r.ok) {
      playStamp(audio);
      banner(S, 'FILED ' + r.sectorsFiled + ' SECTORS · ' + r.logFiled + ' LOG ENTRIES'
        + (r.fresh.length ? ' · DRIVE UNLOCKED: ' + r.fresh.join(', ') : ''));
      if (r.fresh.length) playUnlock(audio);
    } else banner(S, r.reason);
  }
  if (wasPressed(input, 'Enter') || wasPressed(input, ' ')) {
    S.view = 'flight'; resetShipPosition(S.ship, S.shipSector);
  }
  const dk = driveKeyPressed(input);
  if (dk) {
    const d = S.g.drives[dk - 1];
    if (d && setActiveDrive(S.g, d.id)) {
      banner(S, 'DRIVE ACTIVE: ' + d.id);
      if (d.id === 'GHOST') armGhost(S); // next jump is quiet
    }
  }
  // TETHER: one free return to the last beacon per filing (key T).
  if (wasPressed(input, 't') && activeDrive(S.g) === 'TETHER') {
    const r = tetherHome(S.g, S, S.ledger, CFG);
    if (r.ok) {
      banner(S, 'TETHERED HOME TO ' + r.beacon + ' — LOG FILES ON ARRIVAL');
      const f = fileAtBeacon(S);
      if (f.ok) playStamp(audio);
    } else banner(S, r.reason);
  }
  stepPingRing(S, 1 / 60);
}
function updatePlan(S, input, audio) {
  if (wasPressed(input, 'Escape')) { S.view = 'chart'; S.plan = null; return; }
  if (input.mouse.clicked) {
    // Click a sector on the mini-chart to plan a jump to it.
    const ox = 60, oy = 150, cw = 56, ch = 56;
    const c = Math.floor((input.mouse.x - ox) / cw);
    const r = Math.floor((input.mouse.y - oy) / ch);
    if (c >= 0 && c < 8 && r >= 0 && r < 6) {
      const to = String.fromCharCode(65 + c) + (r + 1);
      if (to !== S.shipSector)
        S.plan = planJump(S.g, S.shipSector, to, activeDrive(S.g), S.ghostArmed);
    }
  }
  if (wasPressed(input, 'Enter') && S.plan) {
    const ghost = S.ghostArmed;
    const r = commitJump(S.g, S, S.ledger, S.plan, activeDrive(S.g));
    if (r.ok) {
      if (ghost) S.ghostArmed = false;
      playJump(audio);
      S.blindArrival = S.plan.blind;
      const hits = applyJumpHazards(S.g, S, S.ledger);
      const arrival = listenerArrival(S.g, S, S.ledger, S.log);
      if (arrival) { S.lostLog = S.lostLog.concat([]); banner(S, 'THE LISTENER FOUND YOU — -2 HULL'); }
      if (hits.length) banner(S, hits.join(' · '));
      resetShipPosition(S.ship, S.shipSector);
      S.view = 'flight';
      S.plan = null;
      S.atBeacon = !!sectorByCode(S.g, S.shipSector).beacon;
      const sec = sectorByCode(S.g, S.shipSector);
      const w = sec.world ? worldBySector(S.g.worlds, S.shipSector) : null;
      S.iceReachable = !!(w && w.kind === 'ice' && !w.sampled);
    } else banner(S, r.reason);
  }
}
function updateFlight(S, input, audio, dt) {
  const mv = moveInput(input);
  const burn = stepShip(S.ship, mv, dt, activeDrive(S.g));
  if (burn > 0) S.ledger.fuel = Math.max(0, S.ledger.fuel - burn);
  setThrust(audio, mv.thrust && S.ledger.fuel > 0);
  S.ledger.year = Math.min(CFG.YEAR_LIMIT, S.ledger.year + CFG.FLIGHT_TIME_PER_SEC * dt);
  S.clockSec += dt;
  // Drift mines: contact costs a hull, mine is spent.
  for (const m of minesForSector(S.g, S.shipSector)) {
    const key = S.shipSector + ':' + m.x + ',' + m.y;
    if (!S.minesHit.has(key) && Math.hypot(S.ship.x - m.x, S.ship.y - m.y) < m.r + 12) {
      S.minesHit.add(key);
      S.ledger.hull = Math.max(0, S.ledger.hull - 1);
      playAlarm(audio);
      banner(S, 'DRIFT MINE — -1 HULL');
    }
  }
  // Pulsar beam: one hit per sweep.
  if (inPulsarBeam(S.g, S.clockSec, Math.atan2(S.ship.y - 360, S.ship.x - 640))
      && S.clockSec - S.lastBeamHit > 3) {
    S.lastBeamHit = S.clockSec;
    S.ledger.hull = Math.max(0, S.ledger.hull - 1);
    S.ledger.energy = Math.max(0, S.ledger.energy - 10);
    playAlarm(audio);
    banner(S, 'PULSAR BEAM — -1 HULL, -10 ENERGY');
  }
  if (wasPressed(input, 'Escape')) { S.view = 'chart'; return; }
  if (wasPressed(input, 'Enter')) {
    const lc = landingCheck(S.g, S.ship);
    if (lc.ok) {
      S.surfaceWorld = lc.world;
      S.rover = newRover(lc.world);
      const hz = S.g.hazards.find((h) => h.id === 4);
      S.surfaceStorm = !!(hz && hz.awake && hz.home === S.shipSector);
      S.view = 'surface';
    } else {
      if (lc.bounce) S.ledger.hull = Math.max(0, S.ledger.hull - 1);
      banner(S, lc.reason);
    }
  }
}
function updateSurface(S, input, audio, dt) {
  const mv = moveInput(input);
  const hold = stepRover(S.rover, mv, dt, S.surfaceStorm);
  if (S.rover.sampled && !S.rover.stamped) {
    S.rover.stamped = true;
    const e = sampleWorld(S);
    if (e) { playChime(audio); banner(S, 'SAMPLE LOGGED — ' + e.name.toUpperCase() + ' +' + e.payout + ' CR'); }
  }
  if (wasPressed(input, 'Escape')) { S.view = 'flight'; resetShipPosition(S.ship, S.shipSector); }
}
// --- endings ----------------------------------------------------------
function checkRunEnd(S, audio) {
  const ending = checkEndings(S.g, S, S.ledger, S.log);
  const failure = checkFailure(S.g, S, S.ledger);
  if (ending || failure) {
    if (failure && failure.cause === 'LOST IN THE DARK') {
      S.lostLog = loseUnfiled(S.log);
    }
    S.results = resultsData(S.g, S, S.ledger, S.log, ending, failure);
    S.view = 'results';
    if (ending) playUnlock(audio);
    else playAlarm(audio);
  }
}
// --- title ------------------------------------------------------------
function drawTitle(ctx, S) {
  ctx.fillStyle = '#0A1428';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8C86A';
  ctx.font = 'bold 92px sans-serif';
  ctx.fillText('DARKCHART', 640, 250);
  ctx.fillStyle = '#F2EAD8';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('THE MAP IS THE SCORE', 640, 310);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = 'rgba(242,234,216,0.85)';
  ctx.fillText('48 sectors · 24 worlds · 12 relics · 8 hazards · 6 drive modes · 3 endings', 640, 350);
  ctx.fillText('Ping to chart. Jump what you can afford. File before you lose it.', 640, 390);
  ctx.fillStyle = '#7FD4FF';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('PRESS ENTER TO LAUNCH', 640, 470);
  ctx.fillStyle = 'rgba(242,234,216,0.6)';
  ctx.font = '16px sans-serif';
  ctx.fillText('P ping · J jump planner · F file at beacon · 1-6 drive modes · M mute · seed ' + S.seed, 640, 520);
}
// --- boot -------------------------------------------------------------
export function boot() {
  const params = new URLSearchParams(location.search);
  const seed = +(params.get('seed') || CFG.SEED_DEFAULT);
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const S = newState(seed);
  const audio = newAudio();
  const input = newInput();
  attachInput(input, canvas);
  const textures = bakePlanetTextures(seed);
  const shotN = +(params.get('shot') || 0);
  if (shotN >= 1 && shotN <= 4) {
    setupShot(shotN, S);
    renderFrame(ctx, S, textures, audio);
    window.__shotReady = true;
    window.__game = S;
    return;
  }
  window.__game = S;
  let last = performance.now(), acc = 0;
  const STEP = 1 / 60;
  function frame(now) {
    let dt = Math.min(0.1, (now - last) / 1000);
    last = now; acc += dt;
    while (acc >= STEP) {
      acc -= STEP;
      step(S, input, audio, STEP);
    }
    renderFrame(ctx, S, textures, audio);
    endFrameInput(input);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
function step(S, input, audio, dt) {
  if (S.bannerT > 0) S.bannerT -= dt;
  if (S.view === 'title') {
    if (wasPressed(input, 'Enter')) { ensureAudio(audio); S.view = 'chart'; }
    return;
  }
  if (S.view === 'results') {
    if (wasPressed(input, 'r')) location.reload();
    if (wasPressed(input, 'n')) location.search = '?seed=' + (S.seed + 1);
    return;
  }
  if (wasPressed(input, 'm')) { S.muted = !S.muted; setMuted(audio, S.muted); }
  if (S.view === 'chart') updateChart(S, input, audio);
  else if (S.view === 'plan') updatePlan(S, input, audio);
  else if (S.view === 'flight') updateFlight(S, input, audio, dt);
  else if (S.view === 'surface') updateSurface(S, input, audio, dt);
  checkRunEnd(S, audio);
}
function renderFrame(ctx, S, textures, audio) {
  if (S.view === 'title') { drawTitle(ctx, S); return; }
  if (S.view === 'results') { drawResultsView(ctx, S.results); return; }
  if (S.view === 'chart') drawChartView(ctx, S.g, S, textures);
  else if (S.view === 'plan') drawPlannerView(ctx, S.g, S, S.plan);
  else if (S.view === 'flight') drawSpaceView(ctx, S.g, S, textures, S.clockSec);
  else if (S.view === 'surface') drawSurfaceView(ctx, S.g, S, textures);
  drawHUD(ctx, S.g, S, S.ledger, S.log);
  if (S.helpOpen) drawHelp(ctx);
  if (S.banner && S.bannerT > 0) {
    ctx.fillStyle = 'rgba(6,13,30,0.9)';
    ctx.fillRect(240, 160, 800, 40);
    ctx.strokeStyle = '#E8C86A';
    ctx.strokeRect(240, 160, 800, 40);
    ctx.fillStyle = '#E8C86A';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(S.banner, 640, 186);
  }
}
if (typeof document !== 'undefined') boot();
