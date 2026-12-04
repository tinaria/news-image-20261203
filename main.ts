import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const dest = join(outDir, 'entry.png');

const buf = readFileSync(src);
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!buf.subarray(0, 8).equals(PNG_MAGIC)) {
  throw new Error('entry.png is not a valid PNG (bad magic bytes)');
}
if (buf.length < 10000) {
  throw new Error(`entry.png too small: ${buf.length} bytes`);
}

if (!existsSync(outDir)) {
  mkdirSync(outDir, { recursive: true });
}
copyFileSync(src, dest);

const copied = statSync(dest);
if (copied.size !== buf.length) {
  throw new Error(`copy size mismatch: ${copied.size} vs ${buf.length}`);
}
const check = readFileSync(dest);
if (!check.subarray(0, 8).equals(PNG_MAGIC)) {
  throw new Error('copied file failed PNG magic check');
}
const width = check.readUInt32BE(16);
const height = check.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`unexpected PNG size: ${width}x${height}`);
}
console.log(`copied entry.png (${buf.length} bytes, ${width}x${height}) -> ${dest}`);
