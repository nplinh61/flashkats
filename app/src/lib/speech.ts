import type { Lang } from '../i18n'
import { synthesize } from './espeak'
import { getSettings } from './settings'

const LOCALE: Record<Lang, string> = { vi: 'vi-VN', en: 'en-US', de: 'de-DE' }

export const speechSupported = (): boolean => typeof window !== 'undefined' && 'speechSynthesis' in window

/** True when the device has a voice for the language. Unknown (voices not loaded yet) counts as true. */
export function hasVoice(lang: Lang): boolean {
  if (getSettings().offlineVoice) return true
  if (!speechSupported()) return false
  const voices = window.speechSynthesis.getVoices()
  return voices.length === 0 || voices.some((v) => v.lang.toLowerCase().startsWith(lang))
}

/**
 * One audio element for the whole app. A sound played from a tap is allowed by iPhone,
 * and the same element can then play the sound that eSpeak makes a moment later.
 * Sounds from an audio element are not muted by the silent switch, unlike the system voice.
 */
let player: HTMLAudioElement | null = null
let ticket = 0

const SILENCE = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA=='

async function speakWithEspeak(text: string, lang: Lang): Promise<void> {
  const mine = ++ticket
  player ??= new Audio()
  player.src = SILENCE
  void player.play().catch(() => undefined)
  try {
    const blob = await synthesize(text, lang)
    if (mine !== ticket) return
    player.src = URL.createObjectURL(blob)
    await player.play()
  } catch {
    // Playback can fail when the browser blocks it. Staying quiet is better than an error.
  }
}

function speakWithSystem(text: string, lang: Lang): void {
  if (!speechSupported()) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = LOCALE[lang]
  window.speechSynthesis.speak(utterance)
}

export function speak(text: string, lang: Lang): void {
  if (!text.trim()) return
  stopSpeaking()
  if (getSettings().offlineVoice) void speakWithEspeak(text, lang)
  else speakWithSystem(text, lang)
}

export function stopSpeaking(): void {
  ticket++
  player?.pause()
  if (speechSupported()) window.speechSynthesis.cancel()
}
