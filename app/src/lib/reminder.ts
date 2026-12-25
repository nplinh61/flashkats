const pad = (n: number) => String(n).padStart(2, '0')

/** "HH:MM" to minutes after midnight, or null when empty or invalid. */
export function parseTime(value: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(value)
  if (!m) return null
  const h = Number(m[1]), min = Number(m[2])
  return h < 24 && min < 60 ? h * 60 + min : null
}

/** Show the banner when the reminder time has passed, cards are due, and nothing was studied today. */
export function shouldRemind(value: string, nowMs: number, dueTotal: number, doneToday: number): boolean {
  const at = parseTime(value)
  if (at === null || dueTotal <= 0 || doneToday > 0) return false
  const d = new Date(nowMs)
  return d.getHours() * 60 + d.getMinutes() >= at
}

const stamp = (ms: number) => {
  const d = new Date(ms)
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`
}

/** A daily repeating calendar event with an alarm at the start. Needs no server. */
export function buildIcs(value: string, title: string, nowMs: number): string {
  const at = parseTime(value) ?? 20 * 60
  const start = new Date(nowMs)
  start.setHours(Math.floor(at / 60), at % 60, 0, 0)
  const end = start.getTime() + 10 * 60_000
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Flashkats//EN', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT', 'UID:flashkats-daily-reminder@flashkats', `DTSTAMP:${stamp(nowMs)}`,
    `DTSTART:${stamp(start.getTime())}`, `DTEND:${stamp(end)}`, 'RRULE:FREQ=DAILY',
    `SUMMARY:${title}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n') + '\r\n'
}
