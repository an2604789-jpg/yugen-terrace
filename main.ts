import { copyFileSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

export const SUBMISSION_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDirectoryDeterministic(srcDir: string, dstDir: string): number {
  rmSync(dstDir, { recursive: true, force: true });
  mkdirSync(dstDir, { recursive: true });
  let count = 0;
  const entries = readdirSync(srcDir, { withFileTypes: true }).sort((a, b) =>
    a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
  );
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const srcPath = join(srcDir, entry.name);
    const dstPath = join(dstDir, entry.name);
    if (entry.isDirectory()) {
      count += copyDirectoryDeterministic(srcPath, dstPath);
    } else if (entry.isFile()) {
      mkdirSync(dirname(dstPath), { recursive: true });
      copyFileSync(srcPath, dstPath);
      count += 1;
    }
  }
  return count;
}

export function handInGame(rootDir: string, outputDir: string): { gameFiles: number; shotFiles: number; dossierBytes: number } {
  const srcGame = join(rootDir, 'game');
  const srcShots = join(rootDir, 'screenshots');
  const outGame = join(outputDir, 'game');
  const outShots = join(outputDir, 'screenshots');

  mkdirSync(outputDir, { recursive: true });
  const gameFiles = copyDirectoryDeterministic(srcGame, outGame);
  const shotFiles = copyDirectoryDeterministic(srcShots, outShots);

  const dossierBytes = buildDossier(outputDir, SUBMISSION_CAPS);
  if (dossierBytes.byteLength > 1572864) {
    throw new Error(`dossier.json exceeds 1.5 MiB cap (${dossierBytes.byteLength} bytes)`);
  }
  writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
  return { gameFiles, shotFiles, dossierBytes: dossierBytes.byteLength };
}

const repoRoot = resolve(import.meta.dirname ?? '.');
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const summary = handInGame(repoRoot, outputDir);
console.log(
  `Yugen Terrace hand-in complete: ${summary.gameFiles} game files, ${summary.shotFiles} screenshots, dossier.json = ${summary.dossierBytes} bytes -> ${outputDir}`,
);
