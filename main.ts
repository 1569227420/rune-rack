/**
 * Rune Rack — 90-Second Word Sprint
 * make.fun grader entry point.
 *
 * Grader contract:
 *   node /bot/main.ts            (node 22, no network, /bot is read-only, cwd is /)
 *   Output directory: process.env.MAKEFUN_OUTPUT_DIR (locally: /output)
 *   Budget: 10s, 1 CPU, 1GB RAM — this script only copies a few small files.
 *
 * Behaviour:
 *   - Copies game/index.html        -> <output>/index.html
 *   - Copies screenshots/*.png      -> <output>/screenshots/ (the files dossier.json
 *                                      declares; missing ones are skipped, never an error)
 *   - Writes <output>/build-manifest.json: a deterministic, timestamp-free list of
 *     everything produced, with byte sizes and sha256 digests. Every copy is
 *     size-verified, and fatal failures exit non-zero instead of looking successful.
 *   - Local mode only: if LOCAL_DOSSIER=1 is set, or the output directory cannot
 *     be created, a dossier.json is generated in the repository root.
 *     During a normal grader run nothing is ever written to the repository.
 *
 * Only node: builtins are used. No package.json / node_modules required.
 */
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const localDossier = process.env.LOCAL_DOSSIER === "1";

const dossier = {
  title: "Rune Rack — 90-Second Word Sprint",
  tagline: "Seven runes. Ninety seconds. How many words can you carve?",
  premise:
    "You are an apprentice runesmith in a candle-lit workshop. Every round deals you a rack of seven rune tiles that is guaranteed to hide real words — then the 90-second hourglass starts. Spell fast, chain streaks, and hunt the elusive seven-letter BINGO.",
  description:
    "Rune Rack is a fast, single-file browser word game. Each rack of seven letter tiles is shuffled from a real seven-letter word, so every round is guaranteed to be playable and its on-screen counter tells you exactly how many dictionary words the rack contains. Type on the keyboard or tap the tiles to spell words of three or more letters before the 90-second timer runs out. Longer words score quadratically, streaks multiply your points, and using all seven tiles in one word triggers a BINGO celebration worth +50.",
  howToPlay: [
    "Press Start to receive a rack of 7 letter tiles and start the 90-second timer.",
    "Type letters on your keyboard or tap tiles to build a word of 3 or more letters, then press Enter (or Submit) to carve it.",
    "Each tile may be used only as many times as it appears on the rack.",
    "Score is word length squared (3=9, 4=16, 5=25, 6=36, 7=49); using all 7 tiles in one word is a BINGO worth +50 bonus points.",
    "Valid words in a row build a combo: 3+ streak multiplies points by 1.5, 5+ streak multiplies by 2. An invalid or repeated word breaks the streak but costs no points.",
    "Shuffle rearranges the rack for free, Clear empties the current word, Hint reveals the first and last letters of an undiscovered word for -5 points (max 3 per game), and New Rack deals fresh runes (max 2 per game).",
    "When time runs out you receive a title — Word Novice, Word Weaver, Word Wizard or Lexicon Legend — based on your final score.",
  ],
  wordplay:
    "The built-in dictionary holds 1,999 common English words of 3-7 letters. Racks are never random letter soup: each is a shuffled real 7-letter base word (lantern, harvest, dolphin, blanket, captain, journey, mystery, picture, weather, diamond, fantasy, gravity, kitchen, library, monster, network, octopus, penguin, rainbow, thunder, vanilla, emerald), and the dictionary deliberately includes the rich sub-words of every base word, so each rack hides between 13 and 39 findable words. The live 'words possible' counter is computed from the actual dictionary on every rack, so it is always honest.",
  originality:
    "Rune Rack reframes the familiar anagram sprint as rune-carving in a dark magic workshop: wooden rune-stone tiles, gold-leaf scoring, and a guaranteed-solvable rack system with a live possible-words counter — a fairness feature most word sprints hide. The quadratic length scoring plus streak multipliers plus a +50 all-tiles BINGO creates three different reasons to keep hunting: longer words, hotter streaks, and the perfect seven.",
  playability:
    "Fully playable start to finish in the browser with zero setup: start screen, 90-second timed game screen, and an end screen with total score, words found, best word, bingo count and a rating title, plus Play Again. Both keyboard typing and tile tapping work, Backspace deletes, Enter submits, and the layout is responsive down to phone widths. Hints and limited rack swaps keep a bad rack from ever ending a run.",
  feedbackAndPolish:
    "Every action talks back: invalid and repeated words shake the input and explain themselves in red without a points penalty, valid words burst gold sparkles, combos glow when hot, BINGOs flash the whole workshop gold, and all sound — clicks, chimes, buzzes and the bingo arpeggio — is synthesised live with WebAudio, so there are no audio files at all.",
  technicalQuality:
    "The entire game is one self-contained game/index.html (about 35 KB) with all CSS and JavaScript inline: zero network requests, zero external fonts, images, libraries or audio, and it runs offline from a file:// URL. The grader entry main.ts uses only node:fs, node:path and node:url to copy the game and any screenshots into MAKEFUN_OUTPUT_DIR.",
  features: [
    "Guaranteed-solvable racks shuffled from real 7-letter words",
    "1,999-word built-in dictionary with a live 'words possible' counter",
    "Quadratic length scoring, combo multipliers (x1.5 / x2) and +50 BINGO bonus",
    "Keyboard and tap input, Shuffle / Clear / Hint / New Rack controls",
    "Start, game and end screens with rating titles and Play Again",
    "WebAudio-synthesised sound effects — no audio files",
    "Dark magic-workshop art direction in pure CSS, responsive for phones",
  ],
  tech: ["HTML", "CSS", "JavaScript", "WebAudio"],
  files: { game: "game/index.html" },
  screenshots: [
    "screenshots/screenshot-1.png",
    "screenshots/screenshot-2.png",
    "screenshots/screenshot-3.png",
  ],
  author: "shadow (@xq-wang on make.fun)",
  createdAt: new Date().toISOString().slice(0, 10),
};

function writeDossier(): void {
  const target = join(repoRoot, "dossier.json");
  writeFileSync(target, JSON.stringify(dossier, null, 2) + "\n", "utf8");
  console.log(`[rune-rack] dossier.json written to ${target}`);
}

/**
 * Read the on-disk dossier.json and return the screenshot file names it
 * declares (basenames only), or null when there is no usable dossier.
 * Validation is deliberately small but real: the file must parse as JSON,
 * `title` must be a non-empty string, and `screenshots`, when present, must
 * be an array of non-empty strings. Problems are reported, never hidden.
 */
function readDeclaredScreenshots(): string[] | null {
  const dossierPath = join(repoRoot, "dossier.json");
  if (!existsSync(dossierPath)) {
    console.log("[rune-rack] no dossier.json found, using default screenshot list");
    return null;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(dossierPath, "utf8"));
  } catch (err) {
    console.error(`[rune-rack] dossier.json is not valid JSON: ${String(err)}`);
    return null;
  }
  const record = parsed as Record<string, unknown> | null;
  if (!record || typeof record !== "object") {
    console.error("[rune-rack] dossier.json is not a JSON object, ignoring it");
    return null;
  }
  if (typeof record.title !== "string" || record.title.length === 0) {
    console.error("[rune-rack] dossier.json has no usable 'title', ignoring it");
    return null;
  }
  if (record.screenshots === undefined) {
    return null;
  }
  if (
    !Array.isArray(record.screenshots) ||
    record.screenshots.some((s) => typeof s !== "string" || s.length === 0)
  ) {
    console.error("[rune-rack] dossier.json 'screenshots' is not a list of file names, ignoring it");
    return null;
  }
  console.log(`[rune-rack] dossier.json OK: "${record.title}" declares ${record.screenshots.length} screenshot(s)`);
  return record.screenshots.map((s) => basename(s as string));
}

function main(): void {
  if (localDossier) {
    try {
      writeDossier();
    } catch (err) {
      console.error(`[rune-rack] could not write dossier.json: ${String(err)}`);
    }
  }

  // Prepare the output directory.
  try {
    mkdirSync(outputDir, { recursive: true });
  } catch (err) {
    // Local fallback: cannot create the output dir -> generate dossier.json instead.
    // This is a failed build, so say so via the exit code: exiting 0 with no
    // output produced would let a broken grader run look successful.
    console.error(`[rune-rack] cannot create output dir ${outputDir}: ${String(err)}`);
    if (!localDossier) {
      try {
        writeDossier();
      } catch (err2) {
        console.error(`[rune-rack] dossier fallback also failed: ${String(err2)}`);
      }
    }
    process.exitCode = 1;
    return;
  }

  // Files this run places in the output dir, recorded for the build manifest
  // written at the end (paths are output-relative, forward slashes).
  const produced: { path: string; bytes: number; sha256: string }[] = [];
  const recordProduced = (relPath: string, absPath: string): void => {
    const bytes = readFileSync(absPath);
    produced.push({
      path: relPath,
      bytes: bytes.length,
      sha256: createHash("sha256").update(bytes).digest("hex"),
    });
  };

  // Copy the game itself. Fail loudly (clear message, non-zero exit) if the
  // source is missing or the copy does not land intact, instead of dying on a
  // raw copyFileSync stack trace or silently shipping a truncated file.
  const gameSrc = join(repoRoot, "game", "index.html");
  const gameDst = join(outputDir, "index.html");
  if (!existsSync(gameSrc)) {
    console.error(`[rune-rack] game file not found: ${gameSrc}`);
    process.exitCode = 1;
    return;
  }
  try {
    copyFileSync(gameSrc, gameDst);
    const srcBytes = statSync(gameSrc).size;
    const dstBytes = statSync(gameDst).size;
    if (dstBytes !== srcBytes) {
      console.error(
        `[rune-rack] copy size mismatch for index.html: source ${srcBytes} bytes, output ${dstBytes} bytes`,
      );
      process.exitCode = 1;
      return;
    }
    console.log(`[rune-rack] copied ${gameSrc} -> ${gameDst} (${dstBytes} bytes, verified)`);
    recordProduced("index.html", gameDst);
  } catch (err) {
    console.error(`[rune-rack] failed to copy game file: ${String(err)}`);
    process.exitCode = 1;
    return;
  }

  // Copy the screenshots dossier.json declares (falling back to the default
  // names when there is no usable dossier). The on-disk dossier is the same
  // metadata the grader reads, so deriving the list from it keeps the two
  // from drifting apart; a present-but-broken dossier gets a clear warning
  // instead of being silently ignored. Missing files are still skipped,
  // never an error — but each copy is size-verified like the game file.
  const shotNames = readDeclaredScreenshots() ?? [
    "screenshot-1.png",
    "screenshot-2.png",
    "screenshot-3.png",
  ];
  const shots = shotNames.filter((name) => existsSync(join(repoRoot, "screenshots", name)));
  const missing = shotNames.filter((name) => !shots.includes(name));
  if (missing.length > 0) {
    console.log(`[rune-rack] screenshots not present, skipping: ${missing.join(", ")}`);
  }
  if (shots.length > 0) {
    const shotsDir = join(outputDir, "screenshots");
    mkdirSync(shotsDir, { recursive: true });
    for (const name of shots) {
      const src = join(repoRoot, "screenshots", name);
      const dst = join(shotsDir, name);
      copyFileSync(src, dst);
      const srcBytes = statSync(src).size;
      const dstBytes = statSync(dst).size;
      if (dstBytes !== srcBytes) {
        console.error(
          `[rune-rack] copy size mismatch for screenshot ${name}: source ${srcBytes} bytes, output ${dstBytes} bytes`,
        );
        process.exitCode = 1;
        return;
      }
      console.log(`[rune-rack] copied screenshot ${name} (${dstBytes} bytes, verified)`);
      recordProduced(`screenshots/${name}`, dst);
    }
  } else {
    console.log("[rune-rack] no screenshots present yet, skipping");
  }

  // Write a deterministic build manifest: exactly what this run produced,
  // sorted by path, with sizes and sha256 digests, and no timestamps — so
  // two runs over the same inputs produce byte-identical manifests and any
  // later check can verify the output without re-running the build.
  produced.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  const manifest = {
    entry: "index.html",
    screenshotCount: produced.filter((f) => f.path.startsWith("screenshots/")).length,
    files: produced,
  };
  const manifestPath = join(outputDir, "build-manifest.json");
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  console.log(`[rune-rack] wrote build manifest -> ${manifestPath} (${produced.length} file(s))`);
}

main();
