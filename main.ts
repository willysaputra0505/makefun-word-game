// Word Forge entrypoint (Node 22, standard library only): hands the game in.
// It copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json with the vendored make.fun library, which is the
// summary the judge reads. Outside the grader, MAKEFUN_OUTPUT_DIR stands in
// for /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The gate's own caps (from the competition's gate.json): the dossier text is
// capped at 160 KiB, at most 4 screenshots of 256 KiB each, game/ at most 993
// entries and 48 MiB, every game/ path at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  validateScreenshots(join(out, 'screenshots'));
  const dossierPath = join(out, 'dossier.json');
  writeFileSync(dossierPath, buildDossier(out, caps));
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'));
  const gameBytes = treeBytes(join(out, 'game'));
  const dossierText = JSON.parse(readFileSync(dossierPath, 'utf8'));
  const textBytes = Buffer.byteLength(dossierText.text ?? '', 'utf8');
  console.log(`Word Forge handed in: ${shots.length} screenshots, game/ ${gameBytes} bytes, dossier.json written (dossier text ${textBytes} bytes, cap ${caps.text_max_bytes}).`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

// Pre-flight: every screenshot must be a real JPEG or PNG inside the gate's
// size cap, or the hand-in fails here with the file named instead of dying
// inside buildDossier with a bare cap error.
function validateScreenshots(dir: string): void {
  const maxBytes = 262144;
  for (const name of readdirSync(dir).filter((n) => !n.startsWith('.'))) {
    const path = join(dir, name);
    const bytes = readFileSync(path);
    if (bytes.length > maxBytes) {
      throw new Error(`screenshot ${name} is ${bytes.length} bytes, over the ${maxBytes} cap`);
    }
    const isJpeg = bytes.length > 2 && bytes[0] === 0xff && bytes[1] === 0xd8;
    const isPng = bytes.length > 3 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    if (!isJpeg && !isPng) {
      throw new Error(`screenshot ${name} is not a JPEG or PNG file`);
    }
  }
}

// Total bytes of every regular file under a directory, walked by hand.
function treeBytes(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) total += treeBytes(path);
    else if (entry.isFile()) total += statSync(path).size;
  }
  return total;
}
