import { Link } from 'react-router-dom'
import { Cami } from '../components/Cami'
import { Icon } from '../components/Icon'
import { PomodoroCard } from '../components/Pomodoro'
import { useOverview } from '../db/queries'
import { isNew } from '../db/study'
import { masteryOf, reviewsPerDay, streakOf } from '../db/stats'
import { CHALLENGE_MAX_MISSES, CHALLENGE_SIZE, canChallenge, doneToday as challengeDone, loadChallenge } from '../lib/challenge'
import { greeting, longDate } from '../lib/format'
import { moodOf } from '../lib/mood'
import { shouldRemind } from '../lib/reminder'
import { useSettings } from '../lib/settings'
import { daysUntil, endOfDay, startOfDay } from '../lib/time'
import { useT } from '../lib/useT'

const MIN_PER_CARD = 0.5
const EXAM_HINT_DAYS = 14

export function Home() {
  const { t, f, lang } = useT()
  const { newPerDay, dailyGoal, reminderTime } = useSettings()
  const data = useOverview()
  if (!data) return null

  const now = Date.now()
  const end = endOfDay(now)
  const dueOf = (deckId: string) => data.cards.filter((c) => c.deckId === deckId && !isNew(c) && c.due <= end).length
  const introducedToday = data.cards.filter((c) => c.introducedAt !== null && c.introducedAt >= startOfDay(now)).length
  const newLeft = Math.max(0, newPerDay - introducedToday)
  const newAvailable = Math.min(newLeft, data.cards.filter(isNew).length)
  const dueTotal = data.cards.filter((c) => !isNew(c) && c.due <= end).length + newAvailable
  const doneToday = data.logs.filter((l) => l.at >= startOfDay(now)).length
  const streak = streakOf(reviewsPerDay(data.logs), now)
  const lastAt = data.logs.reduce((max, l) => Math.max(max, l.at), 0)
  const mood = moodOf({
    hour: new Date(now).getHours(), streak, dueTotal, doneToday, dailyGoal,
    daysAway: lastAt === 0 ? null : daysUntil(startOfDay(now), startOfDay(lastAt)),
  })
  const dueDecks = data.decks.map((d) => ({ deck: d, due: dueOf(d.id) })).filter((x) => x.due > 0)
  const exam = data.decks
    .filter((d) => d.examDate !== null && daysUntil(d.examDate, now) >= 0)
    .sort((a, b) => a.examDate! - b.examDate!)[0]
  const empty = data.decks.length === 0
  const examSoon = exam && daysUntil(exam.examDate!, now) <= EXAM_HINT_DAYS ? exam : undefined
  const remind = shouldRemind(reminderTime, now, dueTotal, doneToday)

  return (
    <div className="page">
      <header className="top" style={{ alignItems: 'flex-start' }}>
        <div>
          <div className="fn" style={{ textTransform: 'capitalize' }}>{longDate(now, lang)}</div>
          <h1 className="lt">{greeting(lang, new Date(now).getHours())}</h1>
        </div>
        <span className="pill pinkt"><Icon name="flame" small />{f(t.home.streak, { n: streak })}</span>
      </header>

      {remind && <div className="card pad remind" role="status"><Cami pose="happy" />{f(t.more.remind.banner, { n: dueTotal })}</div>}

      {empty ? (
        <div className="card empty">
          <Cami pose="happy" />
          <p className="sub">{t.home.emptyHint}</p>
          <Link to="/library?new=1" className="btn btn-p">{t.home.createDeck}</Link>
        </div>
      ) : (
        <section className="hero">
          <div className="bubble">{f(t.extras.mood[mood.key], { n: streak })}</div>
          {dueTotal > 0 ? (
            <>
              <span className="fn" style={{ color: 'var(--primary-ink)' }}>{t.home.dueToday}</span>
              <span className="big num">{dueTotal}</span>
              <span className="hl">{t.home.cardsUnit}</span>
              <div className="meta" style={{ marginTop: 6, maxWidth: 150, color: 'var(--ink)', opacity: 0.7 }}>
                {f(t.home.minutes, { n: Math.max(1, Math.round(dueTotal * MIN_PER_CARD)) })}
              </div>
              <Link to="/study" className="btn btn-p" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>
                <Icon name="play" small />{t.home.start}
              </Link>
            </>
          ) : (
            <>
              <span className="big" style={{ fontSize: 36, marginTop: 28 }}>{t.home.allDone}</span>
              <span className="sub" style={{ maxWidth: 150, marginTop: 8 }}>{t.home.allDoneHint}</span>
            </>
          )}
          <Cami pose={mood.pose} alt="Cami" />
        </section>
      )}

      {!empty && (
        <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="top">
            <span className="hl">{t.home.goal}</span>
            <span className="num"><b>{Math.min(doneToday, dailyGoal)}</b> <span className="sub">/ {dailyGoal} {t.home.cardsUnit}</span></span>
          </div>
          <div className="bar"><i style={{ width: `${Math.min(100, (doneToday / dailyGoal) * 100)}%` }} /></div>
        </div>
      )}

      {examSoon && (
        <section className="card pad challenge">
          <div className="grow">
            <span className="hl" style={{ display: 'block' }}>{t.more.exam.suggestTitle}</span>
            <span className="sub">{f(t.more.exam.suggest, { name: examSoon.name, n: daysUntil(examSoon.examDate!, now) })}</span>
          </div>
          <Link to={`/exam/${examSoon.id}`} className="btn btn-p">{t.more.exam.start}</Link>
        </section>
      )}

      {!empty && (
        <section className="card pad challenge">
          <Cami pose="surprise" />
          <div className="grow">
            <span className="hl" style={{ display: 'block' }}>{t.more.challenge.title}</span>
            <span className="sub">{challengeDone(loadChallenge(), now) ? t.more.challenge.done : canChallenge(data.cards) ? f(t.more.challenge.body, { n: CHALLENGE_SIZE, m: CHALLENGE_MAX_MISSES }) : t.more.challenge.need}</span>
          </div>
          {canChallenge(data.cards) && !challengeDone(loadChallenge(), now) && <Link to="/practice?mode=challenge" className="btn btn-p">{t.more.challenge.start}</Link>}
        </section>
      )}

      {!empty && <PomodoroCard />}

      {dueDecks.length > 0 && (
        <section className="sec">
          <div className="sec-h"><h2>{t.home.dueDecks}</h2><Link to="/library">{t.common.all}</Link></div>
          <div className="list">
            {dueDecks.map(({ deck, due }) => (
              <Link key={deck.id} to={`/deck/${deck.id}`} className="row">
                <span className={`ico ${deck.tint}`}>{deck.glyph}</span>
                <span className="grow">
                  <span className="ttl" style={{ display: 'block' }}>{deck.name}</span>
                  <span className="meta">{f(t.home.dueMeta, { n: due })}</span>
                </span>
                <svg className="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
              </Link>
            ))}
          </div>
        </section>
      )}

      {exam && (
        <section className="sec">
          <div className="sec-h"><h2>{t.home.exam}</h2></div>
          <Link to={`/deck/${exam.id}`} className="card pad" style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <span className={`ico ${exam.tint}`} style={{ width: 52, height: 52, borderRadius: 14 }}>{exam.glyph}</span>
            <span className="grow">
              <span className="ttl" style={{ display: 'block' }}>{exam.name}</span>
              <span className="meta">
                {f(t.home.examLeft, { n: daysUntil(exam.examDate!, now), m: masteryOf(data.cards.filter((c) => c.deckId === exam.id)) })}
              </span>
            </span>
          </Link>
        </section>
      )}
    </div>
  )
}
