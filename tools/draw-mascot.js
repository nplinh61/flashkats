// Draws Cami, the Flashkats orange tabby cat, in six moods and writes one SVG file per mood.
// Usage: node draw-mascot.js <output folder>
const fs = require("fs");
const path = require("path");

const C = {
  line: "#6E4129",
  fur: "#F6A85E",
  stripe: "#E07F3A",
  cream: "#FFF3E3",
  pink: "#F7A9A8",
  blush: "#FF9C9C",
  iris: "#A9C95A",
  pupil: "#2A1C15",
  mouth: "#E0646F",
  book: "#BFE3D0",
  page: "#FFFDF7",
  heart: "#FF8FA3",
  spark: "#FFD36E",
};

const outline = `stroke="${C.line}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const stroke = (color, width, extra = "") =>
  `fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}`;

// A thick rounded limb: dark outline stroke under a fur stroke.
const limb = (d, width = 16) => `
  <path d="${d}" ${stroke(C.line, width + 7)}/>
  <path d="${d}" ${stroke(C.fur, width)}/>`;

// A paw seen from the front, with pink toe beans.
const pawPad = (x, y) => `
  <circle cx="${x}" cy="${y}" r="10" fill="${C.cream}" ${outline}/>
  <ellipse cx="${x}" cy="${y + 2}" rx="4" ry="3.2" fill="${C.pink}"/>
  <circle cx="${x - 5}" cy="${y - 4}" r="1.8" fill="${C.pink}"/>
  <circle cx="${x}" cy="${y - 6}" r="1.8" fill="${C.pink}"/>
  <circle cx="${x + 5}" cy="${y - 4}" r="1.8" fill="${C.pink}"/>`;

// Shared body parts, drawn back to front.
const body = `
  <path d="M66 118 C38 160 40 214 72 226 L128 226 C160 214 162 160 134 118 Z" fill="${C.fur}" ${outline}/>
  <ellipse cx="62" cy="202" rx="25" ry="25" fill="${C.fur}" ${outline}/>
  <ellipse cx="138" cy="202" rx="25" ry="25" fill="${C.fur}" ${outline}/>
  <path d="M46 192 Q54 186 62 192 M44 204 Q52 198 60 204 M154 192 Q146 186 138 192 M156 204 Q148 198 140 204" ${stroke(C.stripe, 3)}/>
  <ellipse cx="46" cy="224" rx="13" ry="6.5" fill="${C.cream}" ${outline}/>
  <ellipse cx="154" cy="224" rx="13" ry="6.5" fill="${C.cream}" ${outline}/>
  <path d="M76 124 Q72 160 85 172 Q90 167 93 176 Q100 169 107 176 Q110 167 115 172 Q128 160 124 124 Z" fill="${C.cream}"/>`;

const frontLeg = (x) => `
  <rect x="${x - 11}" y="146" width="22" height="76" rx="11" fill="${C.fur}" ${outline}/>
  <path d="M${x - 8} 172 H${x + 5} M${x - 8} 185 H${x + 5} M${x - 8} 198 H${x + 5}" ${stroke(C.stripe, 2.5)}/>
  <ellipse cx="${x}" cy="222" rx="13" ry="8" fill="${C.cream}" ${outline}/>
  <path d="M${x - 4} 218 V224 M${x + 4} 218 V224" ${stroke(C.line, 1.8)}/>`;

const tail = `
  <path d="M156 210 C186 204 188 236 150 236 C122 238 98 236 76 232" ${stroke(C.line, 21)}/>
  <path d="M156 210 C186 204 188 236 150 236 C122 238 98 236 76 232" ${stroke(C.fur, 14)}/>
  <path d="M156 210 C186 204 188 236 150 236 C122 238 98 236 76 232" fill="none" stroke="${C.stripe}" stroke-width="14" stroke-dasharray="5 13"/>`;

const head = `
  <path d="M52 84 L47 30 Q48 23 55 26 L92 50 Z" fill="${C.fur}" ${outline}/>
  <path d="M148 84 L153 30 Q152 23 145 26 L108 50 Z" fill="${C.fur}" ${outline}/>
  <path d="M59 72 L56 38 L84 55 Z" fill="${C.pink}"/>
  <path d="M141 72 L144 38 L116 55 Z" fill="${C.pink}"/>
  <path d="M60 64 L66 52 M63 68 L71 58 M140 64 L134 52 M137 68 L129 58" ${stroke(C.cream, 2.2)}/>
  <path d="M100 42 C130 42 150 56 156 80 Q167 90 159 98 Q168 106 155 114 C146 130 124 140 100 140 C76 140 54 130 45 114 Q32 106 41 98 Q33 90 44 80 C50 56 70 42 100 42 Z" fill="${C.fur}" ${outline}/>
  <path d="M84 50 L90 63 L100 54 L110 63 L116 50 M100 44 V54" ${stroke(C.stripe, 3.5)}/>
  <path d="M44 95 L58 98 M46 105 L58 104 M156 95 L142 98 M154 105 L142 104" ${stroke(C.stripe, 3)}/>
  <ellipse cx="60" cy="114" rx="9" ry="5.5" fill="${C.blush}" opacity="0.55"/>
  <ellipse cx="140" cy="114" rx="9" ry="5.5" fill="${C.blush}" opacity="0.55"/>
  <ellipse cx="100" cy="128" rx="12" ry="8" fill="${C.cream}"/>
  <ellipse cx="90" cy="117" rx="12" ry="9.5" fill="${C.cream}"/>
  <ellipse cx="110" cy="117" rx="12" ry="9.5" fill="${C.cream}"/>
  <circle cx="86" cy="116" r="1.3" fill="${C.line}"/><circle cx="90" cy="120" r="1.3" fill="${C.line}"/>
  <circle cx="114" cy="116" r="1.3" fill="${C.line}"/><circle cx="110" cy="120" r="1.3" fill="${C.line}"/>
  <path d="M80 115 Q60 109 36 108 M80 119 Q60 119 34 122 M82 123 Q64 128 42 135 M120 115 Q140 109 164 108 M120 119 Q140 119 166 122 M118 123 Q136 128 158 135" ${stroke(C.line, 1.4, 'opacity="0.55"')}/>
  <path d="M94 107 Q100 104 106 107 Q102 113 100 113 Q98 113 94 107 Z" fill="${C.pink}" stroke="${C.line}" stroke-width="2" stroke-linejoin="round"/>`;

// Face parts.
const eyeOpen = (x) => `
  <ellipse cx="${x}" cy="92" rx="14" ry="15" fill="${C.iris}" ${outline}/>
  <ellipse cx="${x}" cy="93" rx="7.5" ry="11.5" fill="${C.pupil}"/>
  <circle cx="${x + 4.5}" cy="86" r="4.8" fill="#fff"/>
  <circle cx="${x - 4}" cy="98" r="2" fill="#fff"/>`;
const eyeSmile = (x) => `<path d="M${x - 11} 96 Q${x} 82 ${x + 11} 96" ${stroke(C.line, 4)}/>`;
const eyeSleep = (x) => `
  <path d="M${x - 11} 92 Q${x} 101 ${x + 11} 92" ${stroke(C.line, 3.5)}/>
  <path d="M${x - 9} 96 L${x - 12} 100 M${x + 9} 96 L${x + 12} 100" ${stroke(C.line, 2)}/>`;

const mouthSmall = `<path d="M100 113 V117 M100 117 Q95 122 90 118 M100 117 Q105 122 110 118" ${stroke(C.line, 2.4)}/>`;
const mouthOpen = `
  <path d="M100 113 V116" ${stroke(C.line, 2.4)}/>
  <path d="M91 117 Q100 134 109 117 Q100 121 91 117 Z" fill="${C.mouth}" stroke="${C.line}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M96 126 Q100 122 104 126 Q100 130 96 126 Z" fill="${C.pink}"/>`;
const worriedBrows = `<path d="M64 76 L82 72 M136 76 L118 72" ${stroke(C.line, 3)}/>`;

// A front leg raised to wave, starting at the shoulder. side is 1 (right) or -1 (left).
const raisedArm = (side) => {
  const x = (dx) => 100 + side * dx;
  return limb(`M${x(18)} 152 Q${x(58)} 140 ${x(74)} 98`) + pawPad(x(76), 92);
};

const spark = (x, y, r) =>
  `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z" fill="${C.spark}"/>`;
const heartShape = (x, y, k) =>
  `<path d="M${x} ${y + 14 * k} C${x - 24 * k} ${y} ${x - 14 * k} ${y - 16 * k} ${x} ${y - 6 * k} C${x + 14 * k} ${y - 16 * k} ${x + 24 * k} ${y} ${x} ${y + 14 * k} Z" fill="${C.heart}" stroke="${C.line}" stroke-width="3" stroke-linejoin="round"/>`;
const zLetter = (x, y, k) => `<path d="M${x} ${y} h${10 * k} l${-10 * k} ${12 * k} h${10 * k}" ${stroke(C.line, 3)}/>`;

const bothLegs = frontLeg(89) + frontLeg(111);

const moods = {
  happy: {
    label: "Vui",
    face: eyeOpen(74) + eyeOpen(126) + mouthSmall,
    legs: bothLegs,
  },
  cheer: {
    label: "Cổ vũ",
    face: eyeOpen(74) + eyeSmile(126) + mouthOpen,
    legs: frontLeg(89),
    arms: raisedArm(1),
    extra: spark(190, 62, 8) + spark(170, 50, 5),
  },
  celebrate: {
    label: "Ăn mừng",
    face: eyeSmile(74) + eyeSmile(126) + mouthOpen,
    arms: raisedArm(-1) + raisedArm(1),
    extra:
      spark(16, 50, 7) + spark(186, 46, 8) + spark(14, 150, 5) + spark(188, 156, 6) +
      `<circle cx="40" cy="16" r="4" fill="${C.heart}"/><circle cx="164" cy="14" r="4" fill="${C.book}"/><circle cx="100" cy="20" r="3.5" fill="${C.spark}"/>`,
  },
  comfort: {
    label: "An ủi",
    face: eyeOpen(74) + eyeOpen(126) + worriedBrows + mouthSmall,
    legs: bothLegs,
    arms: heartShape(100, 160, 1.25) + pawPad(82, 160) + pawPad(118, 160),
  },
  sleep: {
    label: "Ngủ",
    face: eyeSleep(74) + eyeSleep(126) + mouthSmall,
    legs: bothLegs,
    extra: zLetter(156, 32, 1) + zLetter(174, 14, 0.7),
  },
  study: {
    label: "Ôm sách",
    face: eyeOpen(74) + eyeOpen(126) + mouthSmall,
    legs: bothLegs,
    arms: `
  <rect x="66" y="146" width="68" height="46" rx="6" fill="${C.book}" ${outline}/>
  <rect x="72" y="151" width="25" height="36" rx="3" fill="${C.page}"/>
  <rect x="103" y="151" width="25" height="36" rx="3" fill="${C.page}"/>
  <path d="M100 147 V191" ${stroke(C.line, 3)}/>
  <path d="M77 160 H92 M77 168 H92 M108 160 H123 M108 168 H118" ${stroke(C.stripe, 2.5, 'opacity="0.7"')}/>
  ${pawPad(70, 154)}${pawPad(130, 154)}`,
  },
};

const outDir = process.argv[2];
if (!outDir) throw new Error("Give the output folder as the first argument.");
fs.mkdirSync(outDir, { recursive: true });

for (const [name, m] of Object.entries(moods)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 245" role="img" aria-label="Cami the Flashkats cat: ${name}">
  <title>Cami: ${m.label}</title>${body}${m.legs || ""}${tail}${head}
  ${m.face}${m.arms || ""}
  ${m.extra || ""}
</svg>
`;
  fs.writeFileSync(path.join(outDir, `kat-${name}.svg`), svg);
}

const cards = Object.entries(moods)
  .map(([name, m]) => `    <figure><img src="kat-${name}.svg" alt="${m.label}"><figcaption>${m.label}<br><code>kat-${name}.svg</code></figcaption></figure>`)
  .join("\n");
fs.writeFileSync(
  path.join(outDir, "preview.html"),
  `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>Flashkats mascot: Cami</title>
<style>
  body { margin: 0; padding: 32px; background: #FFF8EE; font-family: "Nunito", "Segoe UI", sans-serif; color: #6E4129; }
  h1 { margin: 0 0 24px; font-size: 28px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; }
  figure { margin: 0; padding: 16px; background: #fff; border-radius: 24px; box-shadow: 0 6px 18px rgba(110, 65, 41, 0.12); text-align: center; }
  img { width: 100%; height: auto; }
  figcaption { font-weight: 700; margin-top: 8px; }
  code { font-weight: 400; font-size: 12px; opacity: 0.7; }
</style>
</head>
<body>
  <h1>Flashkats: mèo Cami</h1>
  <div class="grid">
${cards}
  </div>
</body>
</html>
`
);
console.log("Wrote", Object.keys(moods).length, "SVG files and preview.html to", outDir);
