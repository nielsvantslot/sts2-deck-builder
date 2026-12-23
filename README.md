# STS2 Deck Builder

Browse cards, build decks, and share them for Slay the Spire 2. Vue 3 and Vite, hosted on Vercel.

- **Deck builder** for each of the five characters, with search, filters, and a mana curve. Decks are saved in the browser and listed under My decks.
- **Card effects** explained on hover or tap, including created cards like Shiv, with a filter and a per-deck summary.
- **Upgraded cards**, per copy, in decks and share links.
- **Relics** in every deck, starting with the character's own, with search and explanations.
- **Build plans**: mark cards as core, good or optional, name replacements and add a note.
- **Run helper**: log what you pick up during a run and see what your build still needs.
- **Share links** that hold the whole deck in the URL, so there is no database.
- **Featured decks**: 15 written guides with pickups, relics, removals, and combos.

## Development

Needs Node 20.19+ or 22.12+, and pnpm.

```sh
pnpm install
pnpm dev         # start the dev server
pnpm test        # run the tests
pnpm lint        # check formatting and lint rules (lint:fix to fix)
pnpm build       # type check and build
```

`pnpm dev` doesn't run `middleware.ts` or `api/share.js`. Use `vercel dev` for those.

## Updating card data

```sh
pnpm fetch-data
pnpm test
```

This replaces `cards.json`, `created-cards.json` and `relics.json` in `src/data/` with the current data from [Spire Codex](https://spire-codex.com). The tests fail if a guide or starter deck uses a card or relic that no longer exists. They can't check the guide text, so when costs or numbers change, review the guides in `src/data/decks/` too.

`potions.json` is not used yet. It came from [cjodo/sts2](https://github.com/cjodo/sts2) in March 2026 and is not refreshed by the script.

A GitHub Actions workflow (`.github/workflows/update-cards.yml`) does this every Monday and opens a pull request if anything changed. It needs *Settings > Actions > General > Allow GitHub Actions to create and approve pull requests*.

## Card art

Art comes from Untapped.gg. In production, Vercel resizes it to small WebP files and caches them (`images` in `vercel.json`, `src/lib/card-art.ts`). If that fails, the browser loads the original instead. Locally it always loads the originals.

Relic icons are small WebP files, loaded straight from Spire Codex.

## Card effects

`src/lib/effects.ts` lists every effect with its explanation and the wording that identifies it in the rules text. When the game adds a new effect, add it there.

## How sharing works

A deck is stored as card titles and counts (a title ending in `+` is an upgraded card), plus the deck's name, relics and build plan (`src/lib/plan.ts`), compressed into the `d` query parameter (`src/lib/deck-code.ts`). Chat and social bots that open a `/share/` link are sent to `api/share.js`, which returns the preview title and image.

## Credits

Card and relic data and relic icons from [Spire Codex](https://spire-codex.com), card art from [Untapped.gg](https://sts2.untapped.gg). This is an unofficial fan project. Slay the Spire 2 belongs to Mega Crit.
