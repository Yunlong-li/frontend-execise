// 直接在同一个进程里加载 assemble.cjs 的逻辑做最小验证
const s = '  while (j < str.length && /[\\w-]/.test(str[j])) j++'   // 含单个 \w
console.log('input :', JSON.stringify(s))

function escape(v) {
  return v.replace(/\\+/g, function (run) {
    return run.length % 2 === 0 ? '\\\\' : '\\'
  })
}
console.log('output:', JSON.stringify(escape(s)))
console.log('output line backslash count:', (escape(s).match(/\\/g) || []).length)

// 读回生成器里的 LAB 运行时值再跑一遍
const fs = require('fs')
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
const line = lab.split('\n').find(l => l.indexOf('while (j') >= 0)
console.log('LAB line       :', JSON.stringify(line))
console.log('LAB line escaped:', JSON.stringify(escape(line)))
