import type { Card } from '@/lib/types'

const SHARED_CARD_NAMES = new Set(['defend', 'strike'])

/** Full-size card art, 300-470 KB each. */
export function originalArtUrl(card: Card): string {
  const character = card.character.toLowerCase()
  const base = card.title
    .toLowerCase()
    .replace(/['\u2019]/g, '')
    .replace(/[\s-]+/g, '_')
    .replace(/[^a-z0-9_]/g, '')
  const slug = SHARED_CARD_NAMES.has(base) ? `${base}_${character}` : base
  return `https://sts2json.untapped.gg/art/card_portraits/${character}/${slug}.png`
}

/**
 * Small WebP version, resized and cached by Vercel. Only works on Vercel, and the width, quality
 * and host must match `images` in vercel.json.
 */
export function smallArtUrl(card: Card): string {
  return `/_vercel/image?url=${encodeURIComponent(originalArtUrl(card))}&w=384&q=75`
}
