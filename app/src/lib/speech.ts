import type { Lang } from '../i18n'

const LOCALE: Record<Lang, string> = { vi: 'vi-VN', en: 'en-US', de: 'de-DE' }

export const speechSupported = (): boolean => typeof window !== 'undefined' && 'speechSynthesis' in window

/** True when the device has a voice for the language. Unknown (voices not loaded yet) counts as true. */
export function hasVoice(lang: Lang): boolean {
  if (!speechSupported()) return false
  const voices = window.speechSynthesis.getVoices()
  return voices.length === 0 || voices.some((v) => v.lang.toLowerCase().startsWith(lang))
}

let keeper: HTMLAudioElement | null = null

/** One second of silence as a WAV file, built in code so no asset is needed. */
function silentWav(): string {
  const rate = 8000
  const bytes = new Uint8Array(44 + rate)
  const view = new DataView(bytes.buffer)
  const text = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)))
  text(0, 'RIFF'); view.setUint32(4, 36 + rate, true); text(8, 'WAVEfmt ')
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true)
  view.setUint32(24, rate, true); view.setUint32(28, rate, true); view.setUint16(32, 1, true); view.setUint16(34, 8, true)
  text(36, 'data'); view.setUint32(40, rate, true)
  bytes.fill(128, 44)
  return URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }))
}

/**
 * iPhone mutes speech on the speaker when the silent switch is on. Playing a silent
 * sound makes Safari treat the page as media playback, which the switch does not mute.
 */
function keepAudioAlive(): void {
  if (!keeper) {
    keeper = new Audio(silentWav())
    keeper.loop = true
  }
  void keeper.play().catch(() => undefined)
}

const releaseAudio = (): void => keeper?.pause()

export function speak(text: string, lang: Lang): void {
  if (!speechSupported() || !text.trim()) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = LOCALE[lang]
  utterance.onend = releaseAudio
  utterance.onerror = releaseAudio
  keepAudioAlive()
  window.speechSynthesis.speak(utterance)
}

export const stopSpeaking = (): void => {
  if (speechSupported()) window.speechSynthesis.cancel()
  releaseAudio()
}
