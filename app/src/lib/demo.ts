import { db } from '../db/db'
import { createCard } from '../db/cards'
import { createDeck } from '../db/decks'
import { review } from '../db/study'
import { DAY_MS } from '../srs/sm2'

const SETS: Record<string, [string, string][]> = {
  'Giải tích 2': [['Định lý Rolle', 'f(a) = f(b) ⇒ ∃ c: f′(c) = 0'], ['Tích phân từng phần', '∫u dv = uv − ∫v du'], ['Chuỗi Taylor', 'Σ f⁽ⁿ⁾(a)(x − a)ⁿ / n!'], ['Định lý Lagrange', 'f(b) − f(a) = f′(c)(b − a)']],
  'Tiếng Đức A2': [['der Apfel', 'quả táo'], ['die Katze', 'con mèo'], ['das Buch', 'quyển sách'], ['lernen', 'học']],
}

/** Dev only: fill an empty database with sample data and a few days of history. */
export async function seedDemo(): Promise<void> {
  if ((await db.decks.count()) > 0) return
  const now = Date.now()
  let n = 0
  for (const [name, rows] of Object.entries(SETS)) {
    const deck = await createDeck({ name, examDate: n++ === 0 ? now + 18 * DAY_MS : null })
    for (const [front, back] of rows) await createCard({ deckId: deck.id, front, back })
  }
  const cards = await db.cards.toArray()
  for (let d = 6; d >= 1; d--) {
    for (const c of cards.slice(0, 3 + (d % 3))) await review((await db.cards.get(c.id))!, 2, now - d * DAY_MS)
  }
}
