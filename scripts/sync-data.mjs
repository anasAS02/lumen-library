// Copies the canonical data/library.json into the API (seed) and the web app (offline fallback).
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(root, 'data/library.json');
const targets = [
  resolve(root, 'apps/api/prisma/library.json'),
  resolve(root, 'apps/web/src/data/library.json'),
];

for (const target of targets) {
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(source, target);
  console.log('synced ->', target.replace(root + '/', ''));
}
