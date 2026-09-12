/**
 * 确保生成器源码里的模板字面量使用「双反斜杠字节」书写：
 *   [\w]  →  [\\w]      （源码两个字节，运行时才是单个 \）
 * 规则：单反斜杠（前面不是反斜杠）翻倍；已经是双反斜杠的保持不动。
 * 幂等：连续运行不会继续加斜杠。
 */
const fs = require('fs')

for (const f of process.argv.slice(2)) {
  let s = fs.readFileSync(f, 'utf8')
  let n = 0
  s = s.replace(/(^|[^\\])\\(?!\\)/g, function (_, pre) { n++; return pre + '\\\\' })
  fs.writeFileSync(f, s)
  console.log(f + ': 翻倍 ' + n + ' 个单反斜杠')
}
