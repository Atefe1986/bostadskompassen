// Copies the self-hosted font files from node_modules into each iteration's assets/fonts.
// Run with `npm run vendor` (also part of `npm run build`).
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outs = ['iteration_1', 'iteration_2'].map(it => join(root, it, 'assets', 'fonts'));
for (const out of outs) mkdirSync(out, { recursive: true });

const files = [
  ['@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2', 'plus-jakarta-sans-latin-wght-normal.woff2'],
  ['@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-wght-normal.woff2', 'plus-jakarta-sans-latin-ext-wght-normal.woff2'],
  ['material-symbols/material-symbols-outlined.woff2', 'material-symbols-outlined.woff2']
];

for (const out of outs) {
  for (const [from, to] of files) copyFileSync(join(root, 'node_modules', from), join(out, to));
  console.log(`copied fonts to ${out}`);
}
