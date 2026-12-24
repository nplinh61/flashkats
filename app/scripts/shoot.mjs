// Dev helper: open pages in headless Edge over CDP and save screenshots.
// Usage: node scripts/shoot.mjs <outDir> <baseUrl> <name:path:width:height[:js]> ...
import { spawn } from 'node:child_process'
import fs from 'node:fs'

const [outDir, base, ...jobs] = process.argv.slice(2)
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const profile = `${outDir}/profile`
fs.mkdirSync(outDir, { recursive: true })
const edge = spawn(EDGE, ['--headless=new', '--disable-gpu', '--remote-debugging-port=9333', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function connect() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch('http://127.0.0.1:9333/json')).json()
      const page = list.find((t) => t.type === 'page')
      if (page) return new WebSocket(page.webSocketDebuggerUrl)
    } catch { /* not ready */ }
    await sleep(200)
  }
  throw new Error('no devtools')
}

const ws = await connect()
await new Promise((r) => (ws.onopen = r))
let id = 0
const pending = new Map()
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data)
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id) }
  else if (msg.method === 'Runtime.exceptionThrown') console.log('PAGE ERROR', msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text)
  else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') console.log('CONSOLE ERROR', msg.params.args.map((a) => a.value ?? a.description).join(' '))
}
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
await send('Runtime.enable'); await send('Page.enable')

for (const job of jobs) {
  const [name, path, w, h, js] = job.split('::')
  await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 600 })
  await send('Page.navigate', { url: base + path })
  await sleep(2500)
  if (js) { await send('Runtime.evaluate', { expression: js, awaitPromise: true }); await sleep(800) }
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(`${outDir}/${name}.png`, Buffer.from(shot.result.data, 'base64'))
  console.log('saved', name)
}
ws.close(); edge.kill()
process.exit(0)
