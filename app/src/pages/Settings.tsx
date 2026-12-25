import { useRef, useState } from 'react'
import { Cami } from '../components/Cami'
import { db } from '../db/db'
import { LANGS, type Lang } from '../i18n'
import { buildIcs } from '../lib/reminder'
import { THEMES, updateSettings, useSettings, type Mode } from '../lib/settings'
import { useT } from '../lib/useT'
import { exportBackup, importBackup } from '../db/backup'
import { syncNow } from '../sync/sync'

const MODES: Mode[] = ['light', 'dark', 'auto']
const VERSION = '0.1'

function downloadIcs(time: string, title: string): void {
  const url = URL.createObjectURL(new Blob([buildIcs(time, title, Date.now())], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'flashkats-reminder.ics'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function Stepper({ label, value, onChange, min, max, step }: { label: string; value: number; onChange: (n: number) => void; min: number; max: number; step: number }) {
  return (
    <div className="row" style={{ minHeight: 52 }}>
      <span className="grow ttl" style={{ fontWeight: 600 }}>{label}</span>
      <button className="ibtn" style={{ width: 36, height: 36 }} aria-label={`${label} -`} onClick={() => onChange(Math.max(min, value - step))}>−</button>
      <b className="num" style={{ minWidth: 28, textAlign: 'center' }}>{value}</b>
      <button className="ibtn" style={{ width: 36, height: 36 }} aria-label={`${label} +`} onClick={() => onChange(Math.min(max, value + step))}>+</button>
    </div>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="row" style={{ minHeight: 52 }}>
      <span className="grow ttl" style={{ fontWeight: 600 }}>{label}</span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ width: 22, height: 22, accentColor: 'var(--primary)' }} />
    </label>
  )
}

export function Settings() {
  const { t, f } = useT()
  const s = useSettings()
  const fileRef = useRef<HTMLInputElement>(null)
  const [note, setNote] = useState('')

  const [busy, setBusy] = useState(false)

  async function onSync() {
    setBusy(true)
    try {
      updateSettings({ lastSync: await syncNow(db, s.googleClientId.trim()) })
      flash(t.settings.synced)
    } catch {
      flash(t.settings.syncFail)
    } finally {
      setBusy(false)
    }
  }

  const flash = (msg: string) => { setNote(msg); setTimeout(() => setNote(''), 2500) }

  async function onImport(file: File | undefined) {
    if (!file) return
    try {
      await importBackup(db, await file.text())
      flash(t.settings.imported)
    } catch {
      flash(t.settings.badFile)
    }
  }

  return (
    <div className="page" style={{ gap: 28 }}>
      <h1 className="lt">{t.settings.title}</h1>

      <div className="list">
        <div className="row" style={{ minHeight: 80 }}>
          <span className="avatar"><Cami pose="main" /></span>
          <span className="grow">
            <input value={s.mascotName} aria-label={t.settings.rename} onChange={(e) => updateSettings({ mascotName: e.target.value })}
              style={{ display: 'block', width: '100%', border: 0, background: 'none', outline: 0, fontSize: 18, fontWeight: 700 }} />
            <span className="meta">{t.settings.mascot}</span>
          </span>
        </div>
      </div>

      <section className="grp">
        <h2>{t.settings.appearance}</h2>
        <div className="list">
          <div className="row" style={{ minHeight: 52 }}><span className="grow ttl" style={{ fontWeight: 600 }}>{t.settings.color}</span><span className="val">{t.settings.themes[s.theme as keyof typeof t.settings.themes]}</span></div>
          <div className="themes" role="radiogroup" aria-label={t.settings.color}>
            {THEMES.map((th) => (
              <button key={th.id} role="radio" data-tip={t.settings.themes[th.id as keyof typeof t.settings.themes]} aria-checked={th.id === s.theme} aria-label={t.settings.themes[th.id as keyof typeof t.settings.themes]}
                onClick={() => updateSettings({ theme: th.id })}
                style={{ background: th.color, boxShadow: th.id === s.theme ? `0 0 0 3px var(--surface), 0 0 0 5px ${th.color}` : 'none' }} />
            ))}
          </div>
          <div className="row">
            <span className="grow ttl" style={{ fontWeight: 600 }}>{t.settings.mode}</span>
            <div className="seg" style={{ width: 210 }}>
              {MODES.map((m) => <button key={m} className={s.mode === m ? 'on' : ''} onClick={() => updateSettings({ mode: m })}>{t.settings[m]}</button>)}
            </div>
          </div>
        </div>
      </section>

      <section className="grp">
        <h2>{t.settings.study}</h2>
        <div className="list plain">
          <label className="row" style={{ minHeight: 52 }}>
            <span className="grow ttl" style={{ fontWeight: 600 }}>{t.settings.language}</span>
            <select className="select" value={s.lang} onChange={(e) => updateSettings({ lang: e.target.value as Lang })}>
              {LANGS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
            </select>
          </label>
          <Stepper label={t.settings.newPerDay} value={s.newPerDay} min={0} max={100} step={5} onChange={(n) => updateSettings({ newPerDay: n })} />
          <Toggle label={t.extras.settings.celebrate} checked={s.celebrate} onChange={(v) => updateSettings({ celebrate: v })} />
          <Toggle label={t.extras.speech.auto} checked={s.autoSpeak} onChange={(v) => updateSettings({ autoSpeak: v })} />
          <Toggle label={t.extras.speech.offline} checked={s.offlineVoice} onChange={(v) => updateSettings({ offlineVoice: v })} />
          {s.offlineVoice && <p className="fn row-hint">{t.extras.speech.offlineHint}</p>}
          <label className="row" style={{ minHeight: 52 }}>
            <span className="grow ttl" style={{ fontWeight: 600 }}>{t.more.remind.time}</span>
            <input type="time" className="select" value={s.reminderTime} onChange={(e) => updateSettings({ reminderTime: e.target.value })} aria-label={t.more.remind.time} />
          </label>
          {s.reminderTime && (
            <>
              <p className="fn row-hint">{t.more.remind.hint}</p>
              <button className="row" style={{ border: 0, background: 'none', width: '100%', textAlign: 'left', minHeight: 52 }} onClick={() => downloadIcs(s.reminderTime, t.more.remind.eventTitle)}>
                <span className="grow ttl" style={{ fontWeight: 600 }}>{t.more.remind.calendar}</span>
              </button>
            </>
          )}
          <Stepper label={t.settings.goal} value={s.dailyGoal} min={5} max={200} step={5} onChange={(n) => updateSettings({ dailyGoal: n })} />
        </div>
      </section>

      <section className="grp">
        <h2>{t.settings.data}</h2>
        <div className="list plain">
          <div className="row" style={{ minHeight: 52 }}><span className="dot" /><span className="grow meta" style={{ fontSize: 14 }}>{t.settings.local}</span></div>
          <button className="row" style={{ border: 0, background: 'none', width: '100%', textAlign: 'left', minHeight: 52 }} onClick={() => exportBackup(db)}><span className="grow ttl" style={{ fontWeight: 600 }}>{t.settings.export}</span></button>
          <button className="row" style={{ border: 0, background: 'none', width: '100%', textAlign: 'left', minHeight: 52 }} onClick={() => fileRef.current?.click()}><span className="grow ttl" style={{ fontWeight: 600 }}>{t.settings.import}</span></button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { onImport(e.target.files?.[0]); e.target.value = '' }} />
        </div>
      </section>

      <section className="grp">
        <h2>{t.settings.sync}</h2>
        <div className="list plain">
          <div className="row" style={{ minHeight: 52 }}>
            <label className="field" style={{ width: "100%" }}><input value={s.googleClientId} placeholder={t.settings.clientId} aria-label={t.settings.clientId}
              onChange={(e) => updateSettings({ googleClientId: e.target.value })} /></label>
          </div>
          <button className="row" disabled={busy || !s.googleClientId.trim()} style={{ border: 0, background: 'none', width: '100%', textAlign: 'left', minHeight: 52 }} onClick={onSync}>
            <span className="grow ttl" style={{ fontWeight: 600 }}>{busy ? t.settings.syncing : t.settings.syncNow}</span>
            <span className="meta">{s.lastSync ? f(t.settings.lastSync, { time: new Date(s.lastSync).toLocaleString(s.lang) }) : t.settings.never}</span>
          </button>
        </div>
        <p className="fn">{t.settings.syncHint}</p>
      </section>

      <p className="fn" style={{ textAlign: 'center', fontWeight: 500 }}>{f(t.settings.footer, { v: VERSION })}</p>
      {note && <div className="toast" role="status">{note}</div>}
    </div>
  )
}
