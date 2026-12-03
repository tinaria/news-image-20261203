// THE WORLD TODAY — news-image entry for 3 December 2026.
// Copies the pre-rendered front page (entry.png) to the output directory.
// Stdlib only, no network, deterministic.
import { copyFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, 'entry.png');
if (!existsSync(src)) {
  throw new Error('entry.png not found next to main.ts');
}
const size = statSync(src).size;
if (size === 0 || size > 1024 * 1024) {
  throw new Error('entry.png has an unexpected size: ' + size + ' bytes');
}
copyFileSync(src, dest);
console.log('wrote ' + dest + ' (' + size + ' bytes)');
