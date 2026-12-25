const fs = require('fs')
const dir = __dirname
const lines = fs.readFileSync(`${dir}/lean4-functional-programming.csv`, 'utf8').split(/\r?\n/).filter(Boolean)
const cards = lines.map((l) => {
  const m = /^(?:"([^"]*)"|([^,]*)),(?:"([^"]*)"|(.*))$/.exec(l)
  return { front: m[1] ?? m[2], back: m[3] ?? m[4], kind: 'basic', tags: ['lean4'] }
})
const cloze = [
  'In Lean 4, {{def}} defines a function and {{theorem}} states a fact to prove.',
  'The type of natural numbers is {{Nat}} and the type of text is {{String}}.',
  '{{List.map}} applies a function to every element of a list.',
  'An Option value is either {{none}} or {{some}} a value.',
]
for (const front of cloze) cards.push({ front, back: '', kind: 'cloze', tags: ['lean4'] })
const out = { format: 'flashkats-deck', version: 1, deck: { name: 'Lean 4 Functional Programming', glyph: 'λ', tint: 'lilac' }, cards }
fs.writeFileSync(`${dir}/lean4-functional-programming.json`, JSON.stringify(out, null, 2))
console.log(cards.length)
