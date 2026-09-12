const fs = require('fs')
const src = fs.readFileSync('css-tutorial/src/views/Selectors.vue', 'utf8')
const anchor = src.indexOf('<script setup lang="ts">')
const script = src.slice(anchor, src.indexOf('</script>', anchor))
const head = new RegExp('const\\s+selectorLab\\s*=\\s*', 'g')
const m = head.exec(script)
let i = m.index + m[0].length
const start = i
i++
while (i < script.length) {
  if (script[i] === '\\') { i += 2; continue }
  if (script[i] === '`') break
  i++
}
const code = new Function('return ' + script.slice(start, i + 1))()
const lines = code.split('\n')
lines.forEach((l, n) => {
  if (l.indexOf('str[t]') >= 0 || l.indexOf('str[q]') >= 0 || l.indexOf('str[j]') >= 0) {
    console.log((n + 1) + ': ' + JSON.stringify(l))
    console.log('    hex:', Buffer.from(l).toString('hex'))
  }
})
