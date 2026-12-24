import { useEffect, useSyncExternalStore } from 'react'

export type Phase = 'focus' | 'break'

export const PHASE_MS: Record<Phase, number> = { focus: 25 * 60_000, break: 5 * 60_000 }

interface State {
  phase: Phase
  /** End time while running, otherwise null. */
  endsAt: number | null
  /** Time left while paused or stopped. */
  remaining: number
  /** The phase that just ended, until the user closes the notice. */
  finished: Phase | null
}

const KEY = 'flashkats.pomodoro'
const fresh = (phase: Phase = 'focus'): State => ({ phase, endsAt: null, remaining: PHASE_MS[phase], finished: null })

function load(): State {
  try {
    return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return fresh()
  }
}

let state = load()
let timer: ReturnType<typeof setInterval> | null = null
const listeners = new Set<() => void>()
/** Changes on every tick, so React sees a new snapshot each second. */
let version = 0
const notify = (): void => { version++; listeners.forEach((l) => l()) }

function set(next: State): void {
  state = next
  localStorage.setItem(KEY, JSON.stringify(state))
  notify()
}

function complete(): void {
  const next: Phase = state.phase === 'focus' ? 'break' : 'focus'
  set({ ...fresh(next), finished: state.phase })
  navigator.vibrate?.([200, 100, 200])
}

function tick(): void {
  if (state.endsAt !== null && state.endsAt <= Date.now()) complete()
  else notify()
}

function syncTimer(): void {
  if (state.endsAt !== null && timer === null) timer = setInterval(tick, 1000)
  if (state.endsAt === null && timer !== null) { clearInterval(timer); timer = null }
}

export const msLeft = (s: State = state): number => (s.endsAt === null ? s.remaining : Math.max(0, s.endsAt - Date.now()))

export function startPomodoro(): void {
  set({ ...state, endsAt: Date.now() + state.remaining, finished: null })
  syncTimer()
}

export function pausePomodoro(): void {
  set({ ...state, remaining: msLeft(), endsAt: null })
  syncTimer()
}

export function resetPomodoro(): void {
  set(fresh())
  syncTimer()
}

export const dismissPomodoroNotice = (): void => set({ ...state, finished: null })

export function usePomodoro(): State & { left: number; running: boolean } {
  useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb) },
    () => version,
  )
  const s = state
  // Resume ticking after a page reload while a phase was running.
  useEffect(() => {
    if (s.endsAt !== null && s.endsAt <= Date.now()) complete()
    syncTimer()
  }, [s.endsAt])
  return { ...s, left: msLeft(s), running: s.endsAt !== null }
}
