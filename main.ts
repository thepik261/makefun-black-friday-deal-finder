// DealBeacon — a make.fun black-friday-deal-finder-01 entry (Node 22, stdlib only).
// The site is this directory's app/ folder: plain static files a browser opens
// at app/index.html (ES modules, CSS, no build step, no network loads), its 43
// deals held in its own app/deals.js, every price checked on 28 Nov 2026 at the
// named store or in a deals source naming the store and price.
//
// This program hands the entry in: it copies app/ and screenshots/ from beside
// this file into the output directory and writes /output/dossier.json with the
// vendored make.fun library. Leave vendor/makefun-frontend.ts as it is: the
// scorer requires dossier.json to be byte for byte what its own copy writes.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The grader collects outputs as another user, so every file this program
// writes under the output directory must be world-readable (0644) and every
// directory 0755. Only touch paths this program itself creates, and never
// chmod the output directory itself or anything it does not own.
function makeReadable(path) {
  try {
    const info = statSync(path);
    chmodSync(path, info.isDirectory() ? 0o755 : 0o644);
  } catch {
    // A path that is already gone or not ours to change is not fatal here;
    // the dossier build below still validates the files it reads.
  }
}

function makeTreeReadable(root) {
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) {
      makeTreeReadable(path);
    }
    makeReadable(path);
  }
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
makeTreeReadable(join(out, 'app'));
makeTreeReadable(join(out, 'screenshots'));
makeReadable(join(out, 'app'));
makeReadable(join(out, 'screenshots'));

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in app/
// or 16 MiB of app files: app/ counts beside /output's own 1000-entry cap,
// its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
makeReadable(join(out, 'dossier.json'));
