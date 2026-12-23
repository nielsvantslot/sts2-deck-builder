import lzString from 'lz-string'

const { decompressFromEncodedURIComponent } = lzString

function escapeHtmlAttr(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function getOrigin(req) {
  const proto = req.headers['x-forwarded-proto'] || 'https'
  const host = req.headers['x-forwarded-host'] || req.headers.host
  return `${proto}://${host}`
}

/** Deck name from the compressed code. Throws if the code is corrupt. */
function readDeckName(code) {
  const parsed = JSON.parse(decompressFromEncodedURIComponent(code) || 'null')
  if (!parsed) throw new Error('Empty deck code')
  return typeof parsed.name === 'string' ? parsed.name.trim() : ''
}

function renderPage({ title, description, url, image }) {
  const t = escapeHtmlAttr(title)
  const d = escapeHtmlAttr(description)
  const i = escapeHtmlAttr(image)
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${t}</title>
    <meta name="description" content="${d}" />

    <meta property="og:type" content="website" />
    <meta property="og:title" content="${t}" />
    <meta property="og:description" content="${d}" />
    <meta property="og:url" content="${escapeHtmlAttr(url)}" />
    <meta property="og:image" content="${i}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${t}" />
    <meta name="twitter:description" content="${d}" />
    <meta name="twitter:image" content="${i}" />
  </head>
  <body></body>
</html>`
}

/** Link previews for shared decks. middleware.ts sends chat and social bots here. */
export default function handler(req, res) {
  const query = req.query ?? {}
  const text = (key) => (typeof query[key] === 'string' ? query[key].trim() : '')

  const character = text('character')
  const label = character ? character.charAt(0).toUpperCase() + character.slice(1) : ''

  let title = text('n')
  let description = 'Shared deck for Slay the Spire 2 deck builder.'
  if (!title && text('d')) {
    try {
      title = readDeckName(query.d)
    } catch {
      title = 'Invalid or corrupt deck code'
      description = 'There was a problem decoding this deck.'
    }
  }
  title ||= label ? `Custom ${label} deck` : 'Custom deck'

  const origin = getOrigin(req)
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(query)) {
    if (k !== 'character' && typeof v === 'string') params.set(k, v)
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800')
  res.status(200).send(
    renderPage({
      title,
      description,
      url: `${origin}/share/${encodeURIComponent(character)}?${params}`,
      image: `${origin}/og-image.png`,
    }),
  )
}
