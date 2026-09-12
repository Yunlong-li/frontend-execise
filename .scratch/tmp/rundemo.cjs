/**
 * 打印某个 .vue 页面里 :initial-code 引用 demo 的真实运行输出（与 CodeRunner 同款包装）。
 * 用法: node .scratch/tmp/rundemo.cjs <vueFile> <constName>
 */
const fs = require('fs')

const file = process.argv[2]
const name = process.argv[3]
const src = fs.readFileSync(file, 'utf8')
const anchor = src.indexOf('<script setup lang="ts">')
const script = src.slice(anchor, src.indexOf('</script>', anchor))

const head = new RegExp('const\\s+' + name + '\\s*=\\s*', 'g')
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
const wrapped = '"use strict";\nreturn (async () => {\n' + code + '\n})();'
const fn = new Function('log', 'delay', 'logError', 'logSuccess', wrapped)
const out = []
const fmt = (a) => (a === null ? 'null' : a === undefined ? 'undefined'
  : typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a))
fn(
  (...a) => out.push(a.map(fmt).join(' ')),
  () => Promise.resolve(),
  (...a) => out.push('❌ ' + a.map(fmt).join(' ')),
  (...a) => out.push('✅ ' + a.map(fmt).join(' ')),
).then(() => {
  console.log(out.join('\n'))
  console.log('\n--- ' + out.length + ' lines ---')
})
