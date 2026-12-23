import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { z } from 'zod'
import type { Card, CreatedCard, DataMeta } from '../src/lib/types'
import { RawCardSchema, normalizeCard, normalizeCreatedCard } from './normalize-card'

const SOURCE = 'https://spire-codex.com/api/cards'

async function main() {
  console.log(`Fetching ${SOURCE}...`)
  const res = await fetch(SOURCE)
  if (!res.ok) throw new Error(`Failed to fetch ${SOURCE}: ${res.status}`)

  const raw = z.array(RawCardSchema).parse(await res.json())
  const created = raw
    .map(normalizeCreatedCard)
    .filter((c): c is CreatedCard => c !== null)
    .sort((a, b) => a.title.localeCompare(b.title))
  const cards = raw
    .map(normalizeCard)
    .filter((c): c is Card => c !== null)
    .sort((a, b) => a.character.localeCompare(b.character) || a.title.localeCompare(b.title))

  // Guard against an empty or truncated response replacing good data.
  if (cards.length < 400) throw new Error(`Only ${cards.length} cards returned, refusing to write`)

  const outDir = resolve(import.meta.dirname, '..', 'src', 'data')
  const write = (file: string, data: unknown): boolean => {
    const path = resolve(outDir, file)
    const next = `${JSON.stringify(data, null, 2)}\n`
    if (existsSync(path) && readFileSync(path, 'utf8') === next) return false
    writeFileSync(path, next)
    return true
  }

  const changed = [write('cards.json', cards), write('created-cards.json', created)].some(Boolean)
  if (!changed) {
    console.log(`${cards.length} cards, already up to date`)
    return
  }

  const meta: DataMeta = {
    lastFetched: new Date().toISOString(),
    sourceUrl: SOURCE,
    cardCount: cards.length,
  }
  write('meta.json', meta)
  console.log(`${cards.length} cards written to src/data/`)
}

main().catch((err) => {
  console.error('Failed to fetch data:', err)
  process.exit(1)
})
