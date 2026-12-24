import { Cami } from './Cami'
import { Icon } from './Icon'
import { dismissPomodoroNotice, pausePomodoro, resetPomodoro, startPomodoro, usePomodoro } from '../lib/pomodoro'
import { useT } from '../lib/useT'

export function formatClock(ms: number): string {
  const total = Math.ceil(ms / 1000)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

/** Timer card for the home page. Cami sleeps during the break. */
export function PomodoroCard() {
  const { t } = useT()
  const p = usePomodoro()
  const x = t.extras.pomo
  return (
    <div className="card pad pomo">
      <Cami pose={p.phase === 'break' ? 'sleep' : 'main'} />
      <div className="grow">
        <span className="fn">{x.title} · {p.phase === 'focus' ? x.focus : x.break}</span>
        <b className="num clock">{formatClock(p.left)}</b>
      </div>
      <button className="btn btn-p" onClick={p.running ? pausePomodoro : startPomodoro}>{p.running ? x.pause : x.start}</button>
      <button className="ibtn" onClick={resetPomodoro} data-tip={x.reset} aria-label={x.reset}><Icon name="close" /></button>
    </div>
  )
}

/** Small timer shown while studying, only when the timer is running. */
export function PomodoroChip() {
  const p = usePomodoro()
  if (!p.running) return null
  return <span className="st peach num">{formatClock(p.left)}</span>
}

/** In-app notice when a phase ends. It stays until the user closes it. */
export function PomodoroToast() {
  const { t } = useT()
  const p = usePomodoro()
  if (!p.finished) return null
  const x = t.extras.pomo
  return (
    <div className="toast pomo-toast" role="status">
      {p.finished === 'focus' ? x.focusDone : x.breakDone}
      <button onClick={dismissPomodoroNotice} aria-label={x.close}><Icon name="close" small /></button>
    </div>
  )
}
