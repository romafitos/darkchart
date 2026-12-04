// main.ts — DARKCHART's hand-in program (Node 22, standard library only).
// It copies game/ and screenshots/ from beside this file into the output
// directory and writes output/dossier.json with buildDossier from the
// vendored make.fun library. Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Run it twice from a different folder; the output is byte-identical.
// It only ever clears the CONTENTS of the output directory — never the
// directory itself, which the grader mounts (deleting it fails the run).
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { lstatSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

// Paths resolve from this file's own location, never from process.cwd():
// the grader runs the entry from /bot with a different working directory.
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Clear the contents of the output directory, keeping the directory.
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
// The scorer's caps for this bounty: source text capped at 160 KiB,
// at most 4 screenshots of 256 KiB each, game/ at most 993 files / 48 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier written to ' + join(out, 'dossier.json'));
} catch (err) {
  if (err instanceof DossierError) {
    console.error('dossier refused:\n' + refusalList(out, caps, err));
    process.exitCode = 1;
  } else {
    throw err;
  }
}
// Every refusal the caps would raise, one line each: buildDossier stops at
// its first, so this walk reports them all for one local run.
function refusalList(dir: string, caps: DossierCaps, first: Error): string[] {
  const found: string[] = [String(first.message ?? first)];
  const gameDir = join(dir, 'game');
  let files = 0, bytes = 0;
  const stack: string[] = [''];
  while (stack.length > 0) {
    const rel = stack.pop() as string;
    let entries;
    try {
      entries = readdirSync(rel === '' ? gameDir : join(gameDir, rel), { withFileTypes: true });
    } catch {
      found.push('dossier: game/' + (rel || '') + ' cannot be read');
      continue;
    }
    for (const e of entries) {
      const path = rel === '' ? e.name : rel + '/' + e.name;
      if (e.isDirectory()) { files++; stack.push(path); continue; }
      files++;
      if (Buffer.byteLength(path) > (caps.game_path_max_bytes ?? 1000))
        found.push('dossier: game/' + path + ' path over 1000 bytes');
      try { bytes += lstatSync(join(gameDir, path)).size; } catch { /* gone */ }
    }
  }
  if (files > (caps.game_max_files ?? 993))
    found.push('dossier cap: game/ has ' + files + ' entries, max 993');
  if (bytes > (caps.game_max_bytes ?? 50331648))
    found.push('dossier cap: game/ is ' + bytes + ' bytes, max 48 MiB');
  const shots = join(dir, 'screenshots');
  if (existsSync(shots)) {
    for (const f of readdirSync(shots)) {
      const size = lstatSync(join(shots, f)).size;
      if (size > 262144)
        found.push('dossier cap: screenshots/' + f + ' is ' + size + ' bytes, max 256 KiB');
    }
  }
  return found;
}
