// HearthLedger — the hand-in program for the make.fun household budget site.
// Node 22, standard library only. It takes the site in app/ and the screenshots
// in screenshots/ from beside this file, copies them into the output directory
// the grader provides (/output, or MAKEFUN_OUTPUT_DIR outside the grader), and
// writes output/dossier.json with the kit's vendored library. The library file
// vendor/makefun-frontend.ts is the kit's copy, unchanged, so the dossier the
// scorer rebuilds matches this one byte for byte.
//
// Run it locally to check the entry:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });

const shotsDir = join(outputDir, "screenshots");
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), shotsDir, { recursive: true });
}

// The scorer's caps from the kit's gate: at most 4 screenshots, each at most
// 256 KiB; app/ at most 993 files and directories and 16 MiB in all.
writeFileSync(
  join(outputDir, "dossier.json"),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`HearthLedger handed in to ${outputDir}: app/, screenshots/ and dossier.json written.`);
