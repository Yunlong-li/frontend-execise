const fs = require('fs')
const f = '.scratch/tmp/page-css-selectors.cjs'
let s = fs.readFileSync(f, 'utf8')
const old = `function matchCompound(node, compound) {
  var parts = compound.trim().split(/(?=[.#\\[:])/).filter(Boolean)`
const neu = `function matchCompound(node, compound) {
  var parts = compound.trim().split(/(?=[.#\\[:])/).filter(Boolean)
  if (typeof log === 'function') log('DBG split(' + compound + ') = ' + JSON.stringify(parts))`
if (s.indexOf(old) < 0) { console.error('anchor not found'); process.exit(1) }
s = s.replace(old, neu)
fs.writeFileSync(f, s)
console.log('ok')
