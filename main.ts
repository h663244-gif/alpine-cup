// Alpine Cup hand-in: copies game/ + screenshots/ beside this file to /output
// and writes /output/dossier.json with the kit's vendored library.
// Node 22 stdlib only. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
// The grader runs this twice and the two runs must write identical bytes, so
// nothing here depends on time, randomness or the environment.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`alpine-cup: dossier.json written (${Buffer.byteLength(dossier)} bytes)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('main.ts: dossier refused:');
  console.error(describeRefusals(out));
  console.error(`(buildDossier: ${err.message})`);
  process.exitCode = 1;
}

function describeRefusals(dir: string): string {
  const lines: string[] = [];
  const gameDir = join(dir, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) lines.push('dossier: game/index.html is missing');
  const shots = join(dir, 'screenshots');
  if (!existsSync(shots)) lines.push('dossier: screenshots/ is missing');
  else {
    const names = readdirSync(shots).filter((n) => !n.startsWith('.')).sort();
    if (names.length === 0) lines.push('dossier: screenshots/ holds no image');
    if (names.length > 4) lines.push(`dossier cap: screenshots/ has ${names.length} files (max 4)`);
    for (const n of names) {
      const b = statSync(join(shots, n)).size;
      if (b > 262144) lines.push(`dossier cap: screenshots/${n} is ${b} bytes (max 262144)`);
    }
  }
  return lines.length ? lines.map((l) => `  ${l}`).join('\n') : '  (no local detail: see buildDossier message above)';
}
