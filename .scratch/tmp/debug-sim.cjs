const fs = require('fs')
const src = fs.readFileSync('css-tutorial/src/views/Basics.vue', 'utf8')
const startTag = src.match(/<script setup lang="ts">/)
const from = startTag.index + startTag[0].length
const end = src.indexOf('</script>', from)
const script = src.slice(from, end)
function extractTemplateLiteral(script, name) {
  const head = new RegExp('const\\s+' + name + '\\s*=\\s*', 'g')
  const m = head.exec(script)
  if (!m) return null
  let i = m.index + m[0].length
  if (script[i] !== '`') return null
  const start = i
  i++
  while (i < script.length) {
    const ch = script[i]
    if (ch === '\\') { i += 2; continue }
    if (ch === '`') return script.slice(start, i + 1)
    i++
  }
  return null
}
const lit = extractTemplateLiteral(script, 'pipelineSim')
const code = new Function('return ' + lit)()
fs.writeFileSync('.scratch/tmp/decoded-sim.js', code)
const lines = code.split('\n')
console.log('decoded lines:', lines.length)
try {
  new Function('"use strict";\nreturn (async () => {\n' + code + '\n})();')
  console.log('COMPILE OK')
} catch (e) {
  console.log('COMPILE ERROR:', e.message)
  // 粗略定位：逐行追加编译
  for (let n = 1; n <= lines.length; n++) {
    try {
      new Function('"use strict";\nreturn (async () => {\n' + lines.slice(0, n).join('\n') + '\n})();')
    } catch (err) {
      console.log('first failing prefix at line ' + n + ': ' + lines[n - 1])
      console.log('   -> ' + err.message)
      break
    }
  }
}
