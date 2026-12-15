// Twin Lanterns: The Mirrored Market, a spot-the-difference game for
// make.fun (Node 22, standard library only).
//
// The playable game lives in game/ as plain static files a desktop browser
// loads offline: game/index.html plus its ES modules and stylesheet, every
// picture painted with canvas paths and every sound synthesized with
// WebAudio oscillators, so there are no image or audio assets and no
// network requests. Three scenes (a lantern market, a harbor at dawn and a
// glass garden) each hide seven differences between an original painting
// and its twin.
//
// This program hands the entry in. It copies game/ and screenshots/ from
// beside this file into the output directory (/output in the grader,
// MAKEFUN_OUTPUT_DIR anywhere else) and writes dossier.json there with the
// vendored make.fun library, under the same caps the scorer applies.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the game with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's caps: dossier text budget, at most four screenshots of at
// most 256 KiB each, and the game tree limits that leave room inside the
// output directory's own entry and size ceilings.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(root, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(root, "screenshots"))) {
  cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, "dossier.json"), dossier);
  console.log(`dossier.json written (${dossier.length} bytes) to ${out}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
