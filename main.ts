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
 *   - Copies screenshots/*.png      -> <output>/screenshots/ (only files that exist;
 *                                      missing screenshots are skipped, never an error)
 *   - Local mode only: if LOCAL_DOSSIER=1 is set, or the output directory cannot
 *     be created, a dossier.json is generated in the repository root.
 *     During a normal grader run nothing is ever written to the repository.
 *
 * Only node: builtins are used. No package.json / node_modules required.
 */
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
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
    console.error(`[rune-rack] cannot create output dir ${outputDir}: ${String(err)}`);
    if (!localDossier) {
      try {
        writeDossier();
      } catch (err2) {
        console.error(`[rune-rack] dossier fallback also failed: ${String(err2)}`);
      }
    }
    return;
  }

  // Copy the game itself.
  const gameSrc = join(repoRoot, "game", "index.html");
  const gameDst = join(outputDir, "index.html");
  copyFileSync(gameSrc, gameDst);
  console.log(`[rune-rack] copied ${gameSrc} -> ${gameDst}`);

  // Copy screenshots that exist; missing ones are fine (added later).
  const shotNames = ["screenshot-1.png", "screenshot-2.png", "screenshot-3.png"];
  const shots = shotNames.filter((name) => existsSync(join(repoRoot, "screenshots", name)));
  if (shots.length > 0) {
    const shotsDir = join(outputDir, "screenshots");
    mkdirSync(shotsDir, { recursive: true });
    for (const name of shots) {
      copyFileSync(join(repoRoot, "screenshots", name), join(shotsDir, name));
      console.log(`[rune-rack] copied screenshot ${name}`);
    }
  } else {
    console.log("[rune-rack] no screenshots present yet, skipping");
  }
}

main();
