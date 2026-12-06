# Rune Rack — 90-Second Word Sprint

[![make.fun competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rune Rack rank on make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/1569227420/rune-rack/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rune Rack reward on make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/1569227420/rune-rack/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Seven runes. Ninety seconds. How many words can you carve?**

Rune Rack is a fast, single-file browser word game set in a dark magic
workshop. Each round deals you a rack of seven rune tiles — always shuffled
from a real seven-letter word, so every rack is guaranteed to hide real
words — and starts a 90-second countdown. Type or tap to spell words of three
or more letters, chain streaks for combo multipliers, and hunt the +50
seven-letter BINGO.

## How to play

1. Press **Start** to get a rack of 7 letter tiles.
2. Type on your keyboard or tap tiles to build a word (3+ letters), then
   press **Enter** or **Submit**. Each tile can be used only as many times as
   it appears on the rack.
3. Scoring is length squared: 3 letters = 9, 4 = 16, 5 = 25, 6 = 36,
   7 = 49. Using all 7 tiles in one word is a **BINGO: +50**.
4. Streaks multiply: 3 valid words in a row ×1.5, 5 in a row ×2. Invalid or
   repeated words shake and cost nothing but your streak.
5. Tools: **Shuffle** (free), **Clear**, **Hint** (shows first & last letters
   of an unfound word, −5 pts, max 3), **New Rack** (fresh runes, max 2).
6. The counter always shows how many dictionary words the current rack
   contains. When time expires you earn a title: Word Novice, Word Weaver,
   Word Wizard, or Lexicon Legend.

The built-in dictionary holds 1,999 common English words of 3–7 letters, and
every rack hides between 13 and 39 of them.

## Run it

Just open the game in any browser — no server, no build, no network:

```
open game/index.html        # or double-click it; file:// works
```

## Grader entry (make.fun)

`main.ts` is the grader entry point. With node 22:

```
MAKEFUN_OUTPUT_DIR=/output node main.ts
```

It copies `game/index.html` to `<output>/index.html` and copies any existing
`screenshots/screenshot-*.png` files to `<output>/screenshots/`. It uses only
`node:` builtins. Setting `LOCAL_DOSSIER=1` additionally generates
`dossier.json` in the repository root for local inspection.

## Files

```
game/index.html        the entire game (HTML + CSS + JS inline, ~35 KB)
main.ts                grader entry point / dossier generator
dossier.json           generated submission metadata
screenshots/           screenshot-1..3.png go here (see screenshots/README.txt)
LICENSE                MIT
README.md              this file
```

## Tech

Plain HTML, CSS and JavaScript in a single file. All sound effects are
synthesised live with WebAudio — there are no external fonts, images,
libraries or audio files, and the game makes zero network requests.

## License

MIT — see `LICENSE`. Author: shadow (@xq-wang on make.fun).
