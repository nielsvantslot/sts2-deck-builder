import { originalArtUrl, smallArtUrl } from '@/lib/card-art'
import { findCard } from '@/lib/card-lookup'
import type { Card } from '@/lib/types'
import { describe, expect, it } from 'vitest'
import vercel from '../vercel.json'

const card = (title: string, character: string) => findCard(title, character) as Card

describe('card art', () => {
  it('builds the art URL', () => {
    const base = 'https://sts2json.untapped.gg/art/card_portraits'
    expect(originalArtUrl(card('Strike', 'silent'))).toBe(`${base}/silent/strike_silent.png`)
    expect(originalArtUrl(card("Banshee's Cry", 'necrobinder'))).toBe(
      `${base}/necrobinder/banshees_cry.png`,
    )
  })

  it('uses the same art for upgraded cards', () => {
    expect(originalArtUrl(card('Strike+', 'silent'))).toBe(
      originalArtUrl(card('Strike', 'silent')),
    )
  })

  it('asks only for sizes and hosts that vercel.json allows', () => {
    const params = new URL(smallArtUrl(card('Bash', 'ironclad')), 'https://x.test').searchParams
    const source = new URL(params.get('url') ?? '')
    expect(vercel.images.sizes).toContain(Number(params.get('w')))
    expect(vercel.images.qualities).toContain(Number(params.get('q')))
    expect(vercel.images.remotePatterns[0]?.hostname).toBe(source.hostname)
    expect(source.pathname).toMatch(new RegExp(vercel.images.remotePatterns[0]?.pathname ?? 'x^'))
  })
})
