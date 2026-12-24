import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { createCard, deleteCard, updateCard } from '../db/cards'
import { deleteImages, saveImage } from '../db/images'
import { fileToDataUrl } from '../lib/image'
import { CardImage } from '../components/CardImage'
import { db } from '../db/db'
import { useOverview } from '../db/queries'
import type { CardSkin } from '../db/types'
import { SKIN_BG, SKIN_ORDER, SKIN_SIZE } from '../lib/skins'
import { ClozeText, RichText } from '../components/RichText'
import { hasCloze } from '../lib/cloze'
import { hasMath } from '../lib/math'
import { isLeech } from '../lib/leech'
import { useT } from '../lib/useT'

type Side = 'front' | 'back'

export function Editor() {
  const { t } = useT()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const data = useOverview()
  const cardId = params.get('card')
  const [deckId, setDeckId] = useState(params.get('deck') ?? '')
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [skin, setSkin] = useState<CardSkin>('plain')
  const [side, setSide] = useState<Side>('front')
  const [tagDraft, setTagDraft] = useState('')
  const [leech, setLeech] = useState(false)
  const [kind, setKind] = useState<'basic' | 'cloze'>('basic')
  const areaRef = useRef<HTMLTextAreaElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [images, setImages] = useState<{ front?: string; back?: string }>({})
  const saved = useRef<{ front?: string; back?: string }>({})
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    if (!cardId) return
    db.cards.get(cardId).then((c) => {
      if (!c) return
      setDeckId(c.deckId); setFront(c.front); setBack(c.back); setTags(c.tags); setSkin(c.skin); setLeech(isLeech(c)); setKind(c.kind ?? 'basic')
      const pics = { front: c.frontImage, back: c.backImage }
      setImages(pics); saved.current = pics
    })
  }, [cardId])

  useEffect(() => {
    if (!deckId && data && data.decks[0]) setDeckId(data.decks[0].id)
  }, [data, deckId])

  if (!data) return null
  const cloze = kind === 'cloze'
  const valid = deckId !== '' && front.trim() !== '' && (cloze ? hasCloze(front) : back.trim() !== '')
  const backTo = deckId ? `/deck/${deckId}` : '/library'

  async function persist(): Promise<boolean> {
    if (!valid) return false
    const fields = { deckId, front: front.trim(), back: cloze ? '' : back.trim(), tags, skin, kind, frontImage: images.front, backImage: cloze ? undefined : images.back }
    if (cardId) await updateCard(cardId, fields)
    else await createCard(fields)
    const keep = [fields.frontImage, fields.backImage]
    await deleteImages([saved.current.front, saved.current.back].filter((id) => !keep.includes(id)))
    saved.current = { front: fields.frontImage, back: fields.backImage }
    return true
  }

  async function save() {
    if (await persist()) navigate(backTo)
  }

  async function saveAndNew() {
    if (!(await persist())) return
    setFront(''); setBack(''); setSide('front'); setImages({}); saved.current = {}
    setParams({ deck: deckId })
  }

  async function remove() {
    if (!cardId || !confirm(t.common.confirmDelete)) return
    await deleteCard(cardId)
    navigate(backTo)
  }

  function addTag() {
    const tag = tagDraft.trim().replace(/^#/, '')
    if (tag && !tags.includes(tag)) setTags([...tags, tag])
    setTagDraft('')
  }

  const onKey = (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); void save() }
  }

  const activeSide = cloze ? 'front' : side
  const value = activeSide === 'front' ? front : back
  const setValue = activeSide === 'front' ? setFront : setBack

  async function pickImage(file: File | undefined) {
    if (!file) return
    try {
      const id = await saveImage(await fileToDataUrl(file))
      setImages((m) => ({ ...m, [activeSide]: id }))
      setImgError(false)
    } catch {
      setImgError(true)
    }
  }

  function hideSelection() {
    const el = areaRef.current
    if (!el || el.selectionStart === el.selectionEnd) return
    const { selectionStart: a, selectionEnd: b } = el
    setFront(`${front.slice(0, a)}{{${front.slice(a, b)}}}${front.slice(b)}`)
  }

  return (
    <div className="page solo" onKeyDown={onKey}>
      <div className="top">
        <Link to={backTo} className="link" style={{ minWidth: 60 }}>{t.common.cancel}</Link>
        <span className="hl">{cardId ? t.editor.editCard : t.editor.newCard}</span>
        <button className="btn btn-p sm" disabled={!valid} onClick={save} style={{ opacity: valid ? 1 : 0.5 }}>{t.common.save}</button>
      </div>

      <label className="field">
        <span style={{ whiteSpace: 'nowrap' }}>{t.editor.deck}</span>
        <select value={deckId} onChange={(e) => setDeckId(e.target.value)} style={{ textAlign: 'right' }} aria-label={t.editor.deck}>
          {data.decks.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </label>

      <div className="seg" role="tablist">
        {(['basic', 'cloze'] as const).map((k) => (
          <button key={k} role="tab" aria-selected={kind === k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{t.modes.cloze[k]}</button>
        ))}
      </div>

      {!cloze && <div className="seg" role="tablist">
        {(['front', 'back'] as const).map((s) => (
          <button key={s} role="tab" aria-selected={side === s} className={side === s ? 'on' : ''} onClick={() => setSide(s)}>{t.editor[s]}</button>
        ))}
      </div>}

      <div className="card paper" style={{ background: SKIN_BG[skin], backgroundSize: SKIN_SIZE[skin] }}>
        <textarea ref={areaRef} autoFocus value={value} onChange={(e) => setValue(e.target.value)} aria-label={t.editor[activeSide]}
          placeholder={activeSide === 'front' ? t.editor.frontPlaceholder : t.editor.backPlaceholder} />
      </div>

      <div className="img-tools">
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { void pickImage(e.target.files?.[0]); e.target.value = '' }} />
        <CardImage id={images[activeSide]} />
        <button type="button" className="btn btn-s sm" onClick={() => fileRef.current?.click()}>{images[activeSide] ? t.more.img.change : t.more.img.add}</button>
        {images[activeSide] && <button type="button" className="btn btn-s sm" onClick={() => setImages((m) => ({ ...m, [activeSide]: undefined }))}>{t.more.img.remove}</button>}
      </div>
      <p className="fn">{imgError ? t.more.img.fail : t.more.img.note}</p>

      {cloze && (
        <div className="cloze-tools">
          <button type="button" className="btn btn-s sm" onClick={hideSelection}>{t.modes.cloze.hide}</button>
          <span className="fn">{t.modes.cloze.hint}</span>
        </div>
      )}
      <p className="fn">{t.modes.cloze.note}</p>
      {(cloze || hasMath(front) || hasMath(back)) && front.trim() !== '' && (
        <div className="preview"><span className="fn">{t.modes.cloze.preview}</span><br />
          {cloze ? <ClozeText text={front} reveal={false} /> : <><RichText text={front} /><br /><RichText text={back} /></>}
        </div>
      )}

      {leech && <p className="st rose" style={{ height: 'auto', padding: '8px 12px', lineHeight: 1.4 }}>{t.extras.leech.hint}</p>}

      <section className="sec">
        <div className="sec-h"><h2 style={{ fontSize: 17 }}>{t.editor.skin}</h2><span className="fn">{t.editor.chosen}: {t.editor.skins[skin]}</span></div>
        <div className="skins">
          {SKIN_ORDER.map((s) => (
            <button key={s} data-tip={t.editor.skins[s]} aria-label={t.editor.skins[s]} aria-pressed={s === skin} onClick={() => setSkin(s)}
              style={{ background: SKIN_BG[s], backgroundSize: SKIN_SIZE[s] && '10px 10px', boxShadow: s === skin ? '0 0 0 2px var(--bg), 0 0 0 4px var(--primary)' : 'none' }} />
          ))}
        </div>
      </section>

      <section className="sec">
        <div className="sec-h"><h2 style={{ fontSize: 17 }}>{t.editor.tags}</h2></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {tags.map((tag) => <button key={tag} className="chip" onClick={() => setTags(tags.filter((x) => x !== tag))}>{tag} ×</button>)}
          <input className="chip" value={tagDraft} onChange={(e) => setTagDraft(e.target.value)} placeholder={t.editor.addTag} aria-label={t.editor.addTag}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); addTag() } }} onBlur={addTag}
            style={{ borderStyle: 'dashed', width: 140 }} />
        </div>
      </section>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 'auto' }}>
        {!cardId && <button className="btn btn-s" disabled={!valid} onClick={saveAndNew} style={{ opacity: valid ? 1 : 0.5 }}>{t.editor.saveAndNew}</button>}
        {cardId && <button className="btn btn-s" onClick={remove} style={{ color: 'var(--pink)' }}>{t.common.delete}</button>}
      </div>
    </div>
  )
}
