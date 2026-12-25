import { describe, expect, it } from 'vitest'
import { buildIcs, parseTime, shouldRemind } from './reminder'

const at = (h: number, m = 0) => new Date(2026, 0, 5, h, m).getTime()

describe('reminder', () => {
  it('parses times', () => {
    expect(parseTime('20:30')).toBe(1230)
    expect(parseTime('')).toBeNull()
    expect(parseTime('25:00')).toBeNull()
  })

  it('reminds only after the time, with due cards and no study yet', () => {
    expect(shouldRemind('20:00', at(19, 59), 5, 0)).toBe(false)
    expect(shouldRemind('20:00', at(20, 0), 5, 0)).toBe(true)
    expect(shouldRemind('20:00', at(21), 0, 0)).toBe(false)
    expect(shouldRemind('20:00', at(21), 5, 3)).toBe(false)
    expect(shouldRemind('', at(21), 5, 0)).toBe(false)
  })

  it('builds a daily calendar event with an alarm', () => {
    const ics = buildIcs('20:30', 'Cami misses you', at(9))
    expect(ics).toContain('RRULE:FREQ=DAILY')
    expect(ics).toContain('DTSTART:20260105T203000')
    expect(ics).toContain('SUMMARY:Cami misses you')
    expect(ics).toContain('BEGIN:VALARM')
    expect(ics.includes('\r\n')).toBe(true)
  })
})
