import type { Card, Deck, Tint } from '../db/types'

export const DECK_FORMAT = 'flashkats-deck'

export interface SharedCard {
  front: string
  back: string
  kind?: 'basic' | 'cloze'
  tags?: string[]
  /** Image as a data URL, so the file works on its own. */
  frontImage?: string
  backImage?: string
}

export interface SharedDeck {
  format: typeof DECK_FORMAT
  version: 1
  deck: { name: string; glyph: string; tint: Tint }
  cards: SharedCard[]
}

/** Only content is shared. Learning progress stays private. */
export function buildDeckExport(deck: Deck, cards: Card[], images: Map<string, string>): SharedDeck {
  return {
    format: DECK_FORMAT,
    version: 1,
    deck: { name: deck.name, glyph: deck.glyph, tint: deck.tint },
    cards: cards.map((c) => ({
      front: c.front,
      back: c.back,
      kind: c.kind ?? 'basic',
      tags: c.tags,
      frontImage: c.frontImage ? images.get(c.frontImage) : undefined,
      backImage: c.backImage ? images.get(c.backImage) : undefined,
    })),
  }
}

const TINTS: Tint[] = ['mint', 'lilac', 'sky', 'rose', 'butter', 'peach']
const text = (v: unknown): string => (typeof v === 'string' ? v : '')
const picture = (v: unknown): string | undefined => (typeof v === 'string' && v.startsWith('data:image/') ? v : undefined)

/** Reads a shared deck file. Throws when the file is not a Flashkats deck. */
export function parseDeckExport(json: string): SharedDeck {
  const data = JSON.parse(json)
  if (data?.format !== DECK_FORMAT || !Array.isArray(data.cards) || typeof data.deck?.name !== 'string') throw new Error('bad deck file')
  const cards: SharedCard[] = []
  for (const c of data.cards) {
    const kind = c?.kind === 'cloze' ? 'cloze' : 'basic'
    const front = text(c?.front).trim()
    const back = text(c?.back).trim()
    if (!front || (kind === 'basic' && !back)) continue
    cards.push({
      front, back: kind === 'cloze' ? '' : back, kind,
      tags: Array.isArray(c.tags) ? c.tags.filter((t: unknown): t is string => typeof t === 'string') : [],
      frontImage: picture(c.frontImage), backImage: picture(c.backImage),
    })
  }
  const tint = TINTS.includes(data.deck.tint) ? data.deck.tint : 'mint'
  return { format: DECK_FORMAT, version: 1, deck: { name: data.deck.name.trim() || '?', glyph: text(data.deck.glyph).slice(0, 3), tint }, cards }
}
