import type { Lang } from '../i18n'

const VOICE: Record<Lang, string> = { vi: 'vi', en: 'en-us', de: 'de' }
const CACHE_LIMIT = 30

const cache = new Map<string, Blob>()

/**
 * Makes a WAV file with eSpeak. It runs inside the page, so it works offline.
 * The engine is large, so it loads only when this voice is used for the first time.
 */
export async function synthesize(text: string, lang: Lang): Promise<Blob> {
  const key = `${lang}:${text}`
  const hit = cache.get(key)
  if (hit) return hit
  const { default: create } = await import('espeak-ng')
  const engine = await create({ arguments: ['-w', 'out.wav', '-v', VOICE[lang], text], print: () => undefined, printErr: () => undefined })
  const blob = new Blob([engine.FS.readFile('out.wav') as BlobPart], { type: 'audio/wav' })
  if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value as string)
  cache.set(key, blob)
  return blob
}
