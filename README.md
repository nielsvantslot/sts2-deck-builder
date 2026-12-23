# STS2 Deck Builder

Browse cards, build decks, and share them for Slay the Spire 2. Vue 3 and Vite, hosted on Vercel.

- **Deck builder** for each of the five characters, with search, filters, and a mana curve. Your deck is saved in the browser.
- **Card effects** explained on hover or tap, including created cards like Shiv, with a filter and a per-deck summary.
- **Share links** that hold the whole deck in the URL, so there is no database.
- **Featured decks**: 15 written guides with pickups, removals, and combos.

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

This replaces `cards.json` and `created-cards.json` in `src/data/` with the current cards from [Spire Codex](https://spire-codex.com). The tests fail if a guide or starter deck uses a card that no longer exists. They can't check the guide text, so when costs or numbers change, review the guides in `src/data/decks/` too.

`relics.json` and `potions.json` are not used yet. They came from [cjodo/sts2](https://github.com/cjodo/sts2) in March 2026 and are not refreshed by the script.

## Card effects

`src/lib/effects.ts` lists every effect with its explanation and the wording that identifies it in the rules text. When the game adds a new effect, add it there.

## How sharing works

A deck is stored as card titles and counts, compressed into the `d` query parameter (`src/lib/deck-code.ts`). Chat and social bots that open a `/share/` link are sent to `api/share.js`, which returns the preview title and image.

## Credits

Card data from [Spire Codex](https://spire-codex.com), card art from [Untapped.gg](https://sts2.untapped.gg). This is an unofficial fan project. Slay the Spire 2 belongs to Mega Crit.
