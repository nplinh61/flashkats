import fs from 'node:fs'
import { PNG } from 'pngjs'

const src = PNG.sync.read(fs.readFileSync(process.argv[2]))
const out = process.argv[3]
const bg = [0xfd, 0xeb, 0xda]

function make(size) {
  const img = new PNG({ width: size, height: size })
  for (let i = 0; i < size * size; i++) {
    img.data[i * 4] = bg[0]; img.data[i * 4 + 1] = bg[1]; img.data[i * 4 + 2] = bg[2]; img.data[i * 4 + 3] = 255
  }
  const scale = (size * 0.78) / src.height
  const w = Math.round(src.width * scale), h = Math.round(src.height * scale)
  const ox = Math.round((size - w) / 2), oy = Math.round(size * 0.14)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx = Math.min(src.width - 1, Math.floor(x / scale)), sy = Math.min(src.height - 1, Math.floor(y / scale))
    const s = (sy * src.width + sx) * 4, d = ((oy + y) * size + ox + x) * 4
    const a = src.data[s + 3] / 255
    for (let c = 0; c < 3; c++) img.data[d + c] = Math.round(src.data[s + c] * a + img.data[d + c] * (1 - a))
  }
  fs.writeFileSync(`${out}/icon-${size}.png`, PNG.sync.write(img))
}
make(192); make(512)
