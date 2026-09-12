/**
 * 规范化生成器源码中的正则转义（幂等）：
 *   把「任意数量的反斜杠 + 字母/斜杠/点等」统一成「恰好一个反斜杠 + 该字符」。
 * 这样无论之前被加了几层，都会回到"源码里写单个 \w"的状态。
 * 真正的加倍由 assemble.cjs 完成（它产出的是 JS 模板字符串源码，需要 \\w）。
 */
const fs = require('fs')

for (const f of process.argv.slice(2)) {
  let s = fs.readFileSync(f, 'utf8')
  const before = (s.match(/\\+/g) || []).reduce((a, b) => a + b.length, 0)
  // 反斜杠序列后跟非反斜杠字符 → 压成一个反斜杠
  s = s.replace(/\\+([^\\])/g, '\\$1')
  const after = (s.match(/\\+/g) || []).reduce((a, b) => a + b.length, 0)
  fs.writeFileSync(f, s)
  console.log(f + ': 反斜杠 ' + before + ' → ' + after)
}
