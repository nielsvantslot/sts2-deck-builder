import { describe, expect, it } from 'vitest'
// @ts-expect-error plain JS serverless function
import handler from '../api/share.js'
import { encodeDeck } from '../src/lib/deck-code'

function render(query: Record<string, string>, headers: Record<string, string> = { host: 'x.test' }) {
  let html = ''
  const res = {
    setHeader() {},
    status() {
      return this
    },
    send(body: string) {
      html = body
    },
  }
  handler({ query, headers }, res)
  return html
}

const meta = (html: string, prop: string) =>
  html.match(new RegExp(`(?:property|name)="${prop}" content="([^"]*)"`))?.[1]

describe('share preview', () => {
  const entries = [{ title: 'Bash', count: 1 }]

  it('uses the deck name and an absolute PNG image', () => {
    const html = render({ character: 'ironclad', d: encodeDeck(entries, 'Big "Bash"') })
    expect(meta(html, 'og:title')).toBe('Big &quot;Bash&quot;')
    expect(meta(html, 'og:image')).toBe('https://x.test/og-image.png')
    expect(meta(html, 'twitter:card')).toBe('summary_large_image')
  })

  it('reads codes with upgraded cards', () => {
    const d = encodeDeck([{ title: 'Bash+', count: 2 }], 'Upgraded')
    expect(meta(render({ character: 'ironclad', d }), 'og:title')).toBe('Upgraded')
  })

  it('falls back to the character for unnamed decks', () => {
    const html = render({ character: 'ironclad', d: encodeDeck(entries) })
    expect(meta(html, 'og:title')).toBe('Custom Ironclad deck')
  })

  it('still returns a preview for a corrupt code', () => {
    const html = render({ character: 'ironclad', d: 'not-valid-data' })
    expect(meta(html, 'og:title')).toBeTruthy()
    expect(meta(html, 'og:image')).toBe('https://x.test/og-image.png')
  })
})
