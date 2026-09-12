const fs = require('fs')
const src = fs.readFileSync('.scratch/tmp/page-css-basics.cjs', 'utf8')
// 抽出 `const SIM = ` 到对应的收尾反引号的整段源码
const head = src.indexOf('const SIM = ')
const tick = src.indexOf('`', head)
let i = tick + 1
while (i < src.length) {
  if (src[i] === '\\') { i += 2; continue }
  if (src[i] === '`') break
  i++
}
const literalSource = src.slice(tick, i + 1)
console.log('literal source length:', literalSource.length)
// 把这段字面量单独求值（不经 JSON / 其他代码）
const value = new Function('return ' + literalSource)()
const line = value.split('\n').find(l => l.indexOf('var re') >= 0)
console.log('isolated eval line:', JSON.stringify(line))
console.log('has backslash:', line.indexOf('\\') >= 0)
