import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CardImage } from '../components/CardImage'
import { ClozeText, RichText } from '../components/RichText'
import { Icon } from '../components/Icon'
import { db } from '../db/db'
import type { Card, Deck } from '../db/types'
import { useT } from '../lib/useT'

type Layout = 'list' | 'cut'

function Sides({ card }: { card: Card }) {
  return card.kind === 'cloze' ? (
    <>
      <div><ClozeText text={card.front} reveal={false} /></div>
      <div><ClozeText text={card.front} reveal /></div>
    </>
  ) : (
    <>
      <div><CardImage id={card.frontImage} /><RichText text={card.front} /></div>
      <div><CardImage id={card.backImage} /><RichText text={card.back} /></div>
    </>
  )
}

/** Print view. The browser print dialog can also save a PDF. */
export function Print() {
  const { t } = useT()
  const { id = '' } = useParams()
  const [deck, setDeck] = useState<Deck | null>(null)
  const [cards, setCards] = useState<Card[]>([])
  const [layout, setLayout] = useState<Layout>('list')

  useEffect(() => {
    void db.decks.get(id).then((d) => setDeck(d ?? null))
    void db.cards.where('deckId').equals(id).toArray().then(setCards)
  }, [id])

  if (!deck) return null
  const x = t.more.share
  return (
    <div className="page solo print-page">
      <div className="top no-print">
        <Link to={`/deck/${id}`} className="ibtn tip-l" data-tip={t.common.back} aria-label={t.common.back}><Icon name="back" /></Link>
        <span className="hl">{x.printTitle}</span>
        <button className="btn btn-p sm" onClick={() => window.print()}>{x.printGo}</button>
      </div>
      <div className="seg no-print" role="tablist">
        {(['list', 'cut'] as const).map((l) => (
          <button key={l} role="tab" aria-selected={layout === l} className={layout === l ? 'on' : ''} onClick={() => setLayout(l)}>{l === 'list' ? x.printList : x.printCut}</button>
        ))}
      </div>
      <p className="fn no-print">{x.printHint}</p>

      <h1 className="t2 print-title">{deck.name}</h1>
      {layout === 'list' ? (
        <div className="print-list">
          <b>{x.question}</b><b>{x.answer}</b>
          {cards.map((c) => <Sides key={c.id} card={c} />)}
        </div>
      ) : (
        <div className="print-cut">
          {cards.map((c) => <div className="cut" key={c.id}><Sides card={c} /></div>)}
        </div>
      )}
    </div>
  )
}
