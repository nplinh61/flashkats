// Cuts each Cami pose out of the source images and removes the black background.
// Needs: npm install jpeg-js pngjs
// Usage: node tools/cut-mascot.js assets/mascot/source/cami-single.jpg assets/mascot/source/cami-sheet.jpg assets/mascot
// The boxes below are pixel areas in cami-sheet.jpg. Change them if the sheet changes.
const fs = require('fs');
const path = require('path');
const jpeg = require('jpeg-js');
const { PNG } = require('pngjs');

const BG_LIMIT = 40;    // a pixel darker than this, joined to the edge, is background
const EDGE_BAND = 3;    // pixels near the background that get soft alpha
const EDGE_FULL = 170;  // brightness that counts as fully solid in the band
const MAX_SIDE = 640;
const PAD = 8;

const [single, sheet, outDir] = process.argv.slice(2);
const POSES = [
  { name: 'kat-main', file: single, box: null },
  { name: 'kat-cheer', file: sheet, box: [30, 0, 470, 466] },
  { name: 'kat-comfort', file: sheet, box: [478, 85, 1030, 462] },
  { name: 'kat-happy', file: sheet, box: [1035, 10, 1536, 468] },
  { name: 'kat-surprise', file: sheet, box: [250, 495, 700, 963], drop: [0, 0, 9999, 23] },
  { name: 'kat-sleep', file: sheet, box: [780, 525, 1400, 961], drop: [0, 420, 9999, 9999] },
];
// A dark hole inside the shape is background only when it is pure black.
// Pupils are dark brown, so they stay.
const HOLE_LIMIT = 12;

// Finds groups of joined pixels that pass the test. Returns a label per pixel and the group sizes.
function groups(w, h, test) {
  const label = new Int32Array(w * h).fill(-1);
  const list = [];
  for (let s = 0; s < w * h; s++) {
    if (label[s] >= 0 || !test(s)) continue;
    const g = { id: list.length, pixels: [], x0: w, y0: h, x1: 0, y1: 0 };
    const stack = [s];
    label[s] = g.id;
    while (stack.length) {
      const p = stack.pop();
      const x = p % w, y = (p / w) | 0;
      g.pixels.push(p);
      g.x0 = Math.min(g.x0, x); g.x1 = Math.max(g.x1, x); g.y0 = Math.min(g.y0, y); g.y1 = Math.max(g.y1, y);
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) {
        if (q < 0 || q >= w * h || label[q] >= 0 || !test(q)) continue;
        label[q] = g.id;
        stack.push(q);
      }
    }
    list.push(g);
  }
  return list;
}

// Clears every loose piece that sits fully inside the drop box (crop coordinates).
function dropPieces({ w, h, px }, drop) {
  if (!drop) return;
  const [x0, y0, x1, y1] = drop;
  for (const g of groups(w, h, (p) => px[p * 4 + 3] > 0)) {
    if (g.x0 >= x0 && g.y0 >= y0 && g.x1 <= x1 && g.y1 <= y1) g.pixels.forEach((p) => { px[p * 4 + 3] = 0; });
  }
}

function crop(img, box) {
  const [x0, y0, x1, y1] = box || [0, 0, img.width, img.height];
  const w = x1 - x0, h = y1 - y0;
  const out = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const s = ((y + y0) * img.width + (x + x0)) * 4, d = (y * w + x) * 4;
      out[d] = img.data[s]; out[d + 1] = img.data[s + 1]; out[d + 2] = img.data[s + 2]; out[d + 3] = 255;
    }
  }
  return { w, h, px: out };
}

function removeBackground({ w, h, px }) {
  const bright = (p) => Math.max(px[p * 4], px[p * 4 + 1], px[p * 4 + 2]);
  const dist = new Int32Array(w * h).fill(-1);
  let queue = [];
  for (const g of groups(w, h, (p) => bright(p) < BG_LIMIT)) {
    const onEdge = g.x0 === 0 || g.y0 === 0 || g.x1 === w - 1 || g.y1 === h - 1;
    const avg = g.pixels.reduce((sum, p) => sum + bright(p), 0) / g.pixels.length;
    if (onEdge || avg < HOLE_LIMIT) g.pixels.forEach((p) => { dist[p] = 0; queue.push(p); });
  }
  // First fill the background, then walk a few steps into the shape.
  for (let step = 0; queue.length; step++) {
    const next = [];
    for (const p of queue) {
      const x = p % w;
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) {
        if (q < 0 || q >= w * h || dist[q] !== -1) continue;
        if (dist[p] < EDGE_BAND) { dist[q] = dist[p] + 1; next.push(q); }
      }
    }
    queue = next;
  }
  for (let p = 0; p < w * h; p++) {
    const i = p * 4;
    if (dist[p] === 0) { px[i + 3] = 0; continue; }
    if (dist[p] < 0) continue;
    const a = Math.min(1, bright(p) / EDGE_FULL);
    px[i + 3] = a * 255;
    if (a > 0) for (let c = 0; c < 3; c++) px[i + c] = Math.min(255, px[i + c] / a);
  }
}

function trim({ w, h, px }) {
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (px[(y * w + x) * 4 + 3] > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }
  const nw = x1 - x0 + 1 + PAD * 2, nh = y1 - y0 + 1 + PAD * 2;
  const out = new Float32Array(nw * nh * 4);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const s = (y * w + x) * 4, d = ((y - y0 + PAD) * nw + (x - x0 + PAD)) * 4;
    for (let c = 0; c < 4; c++) out[d + c] = px[s + c];
  }
  return { w: nw, h: nh, px: out };
}

// Box filter in premultiplied color, so soft edges do not turn dark.
function shrink(img) {
  const scale = Math.min(1, MAX_SIDE / Math.max(img.w, img.h));
  if (scale === 1) return img;
  const w = Math.round(img.w * scale), h = Math.round(img.h * scale);
  const out = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx0 = Math.floor(x / scale), sx1 = Math.min(img.w, Math.ceil((x + 1) / scale));
    const sy0 = Math.floor(y / scale), sy1 = Math.min(img.h, Math.ceil((y + 1) / scale));
    let r = 0, g = 0, b = 0, a = 0, n = 0;
    for (let sy = sy0; sy < sy1; sy++) for (let sx = sx0; sx < sx1; sx++) {
      const i = (sy * img.w + sx) * 4, al = img.px[i + 3] / 255;
      r += img.px[i] * al; g += img.px[i + 1] * al; b += img.px[i + 2] * al; a += al; n++;
    }
    const d = (y * w + x) * 4;
    if (a > 0) { out[d] = r / a; out[d + 1] = g / a; out[d + 2] = b / a; }
    out[d + 3] = (a / n) * 255;
  }
  return { w, h, px: out };
}

function writePng(img, file) {
  const png = new PNG({ width: img.w, height: img.h });
  for (let i = 0; i < img.px.length; i++) png.data[i] = Math.round(img.px[i]);
  fs.writeFileSync(file, PNG.sync.write(png));
}

fs.mkdirSync(outDir, { recursive: true });
const cache = {};
for (const pose of POSES) {
  cache[pose.file] = cache[pose.file] || jpeg.decode(fs.readFileSync(pose.file), { useTArray: true });
  const part = crop(cache[pose.file], pose.box);
  removeBackground(part);
  dropPieces(part, pose.drop);
  const done = shrink(trim(part));
  writePng(done, path.join(outDir, pose.name + '.png'));
  console.log(pose.name, done.w + 'x' + done.h);
}
