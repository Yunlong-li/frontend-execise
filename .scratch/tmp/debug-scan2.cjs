const fs = require('fs')
const src = fs.readFileSync('css-tutorial/src/views/Basics.vue', 'utf8')
const startTag = src.match(/<script setup lang="ts">/)
const from = startTag.index + startTag[0].length
const end = src.indexOf('</script>', from)
const script = src.slice(from, end)

function extractTemplateLiteral(script, name) {
  const head = new RegExp('const\\s+' + name + '\\s*=\\s*', 'g')
  const m = head.exec(script)
  if (!m) return { err: 'no head' }
  let i = m.index + m[0].length
  if (script[i] !== '`') return { err: 'not backtick: ' + JSON.stringify(script[i]) }
  const start = i
  i++
  while (i < script.length) {
    const ch = script[i]
    if (ch === '\\') { i += 2; continue }
    if (ch === '`') return { literal: script.slice(start, i + 1) }
    i++
  }
  return { err: 'unterminated' }
}

const r = extractTemplateLiteral(script, 'pipelineSim')
if (r.err) { console.log('ERR', r.err); process.exit(1) }
console.log('literal length', r.literal.length)
try {
  const code = new Function('return ' + r.literal)()
  console.log('decoded length', code.length)
  console.log('--- decoded tail ---')
  console.log(code.slice(-400))
} catch (e) {
  console.log('EVAL ERROR:', e.message)
}
