import type { Lang } from '../i18n'

const LOCALE: Record<Lang, string> = { vi: 'vi-VN', en: 'en-US', de: 'de-DE' }

export const speechSupported = (): boolean => typeof window !== 'undefined' && 'speechSynthesis' in window

/** True when the device has a voice for the language. Unknown (voices not loaded yet) counts as true. */
export function hasVoice(lang: Lang): boolean {
  if (!speechSupported()) return false
  const voices = window.speechSynthesis.getVoices()
  return voices.length === 0 || voices.some((v) => v.lang.toLowerCase().startsWith(lang))
}

export function speak(text: string, lang: Lang): void {
  if (!speechSupported() || !text.trim()) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = LOCALE[lang]
  window.speechSynthesis.speak(utterance)
}

export const stopSpeaking = (): void => {
  if (speechSupported()) window.speechSynthesis.cancel()
}
