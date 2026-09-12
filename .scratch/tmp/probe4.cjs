const fs = require('fs')
const src = fs.readFileSync('.scratch/tmp/assemble.cjs', 'utf8')
const i = src.indexOf('const literal')
console.log('ASSEMBLER:', JSON.stringify(src.slice(i, i + 180)))

const gen = fs.readFileSync('.scratch/tmp/page-css-selectors.cjs', 'utf8')
const j = gen.indexOf('const LAB')
const tick = gen.indexOf('`', j)
let k = tick + 1
while (k < gen.length) {
  if (gen[k] === '\\') { k += 2; continue }
  if (gen[k] === '`') break
  k++
}
const lab = new Function('return ' + gen.slice(tick, k + 1))()
console.log('LAB runtime line:', JSON.stringify(lab.split('\n').find(l => l.indexOf('while (j') >= 0)))
