const fs = require('fs')
const src = fs.readFileSync('.scratch/tmp/page-css-basics.cjs', 'utf8')
const head = src.indexOf('const SIM = ')
const tick = src.indexOf('`', head)
let i = tick + 1
while (i < src.length) {
  if (src[i] === '\\') { i += 2; continue }
  if (src[i] === '`') break
  i++
}
const literalSource = src.slice(tick, i + 1)
const pos = literalSource.indexOf('var re')
console.log('SOURCE segment:', JSON.stringify(literalSource.slice(pos, pos + 60)))
const hex = Buffer.from(literalSource.slice(pos, pos + 60)).toString('hex')
console.log('SOURCE hex    :', hex)
