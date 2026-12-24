const SCOPE = 'https://www.googleapis.com/auth/drive.appdata'
const FILE_NAME = 'flashkats-sync.json'
const API = 'https://www.googleapis.com'

interface TokenResponse { access_token?: string; error?: string }
interface TokenClient { requestAccessToken(opts?: { prompt?: string }): void }
interface GoogleApi {
  accounts: {
    oauth2: {
      initTokenClient(cfg: {
        client_id: string
        scope: string
        callback: (r: TokenResponse) => void
        error_callback: (e: { type: string }) => void
      }): TokenClient
    }
  }
}

declare global {
  interface Window { google?: GoogleApi }
}

let scriptPromise: Promise<void> | null = null

function loadScript(): Promise<void> {
  if (window.google) return Promise.resolve()
  scriptPromise ??= new Promise((resolve, reject) => {
    const el = document.createElement('script')
    el.src = 'https://accounts.google.com/gsi/client'
    el.onload = () => resolve()
    el.onerror = () => { scriptPromise = null; reject(new Error('Cannot load Google sign-in')) }
    document.head.appendChild(el)
  })
  return scriptPromise
}

/** Ask Google for a short lived token. `silent` tries without any popup. */
export async function getToken(clientId: string, silent: boolean): Promise<string> {
  await loadScript()
  return new Promise((resolve, reject) => {
    const client = window.google!.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: SCOPE,
      callback: (r) => (r.access_token ? resolve(r.access_token) : reject(new Error(r.error ?? 'No token'))),
      error_callback: (e) => reject(new Error(e.type)),
    })
    client.requestAccessToken({ prompt: silent ? 'none' : '' })
  })
}

async function call(token: string, url: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(url, { ...init, headers: { ...init.headers, Authorization: `Bearer ${token}` } })
  if (!res.ok) throw new Error(`Drive ${res.status}`)
  return res
}

async function findFileId(token: string): Promise<string | null> {
  const q = encodeURIComponent(`name='${FILE_NAME}'`)
  const res = await call(token, `${API}/drive/v3/files?spaces=appDataFolder&q=${q}&fields=files(id)`)
  const data = await res.json()
  return data.files?.[0]?.id ?? null
}

export async function downloadSync(token: string): Promise<{ id: string | null; text: string | null }> {
  const id = await findFileId(token)
  if (!id) return { id: null, text: null }
  const res = await call(token, `${API}/drive/v3/files/${id}?alt=media`)
  return { id, text: await res.text() }
}

export async function uploadSync(token: string, id: string | null, text: string): Promise<void> {
  const boundary = 'flashkats' + Date.now()
  const meta = id ? {} : { name: FILE_NAME, parents: ['appDataFolder'] }
  const body =
    `--${boundary}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(meta)}\r\n` +
    `--${boundary}\r\nContent-Type: application/json\r\n\r\n${text}\r\n--${boundary}--`
  const url = id
    ? `${API}/upload/drive/v3/files/${id}?uploadType=multipart`
    : `${API}/upload/drive/v3/files?uploadType=multipart`
  await call(token, url, {
    method: id ? 'PATCH' : 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body,
  })
}
