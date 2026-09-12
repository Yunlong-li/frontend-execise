const fs = require('fs')
const spec = JSON.parse(fs.readFileSync('.scratch/tmp/spec-css-1.json', 'utf8'))
const c = spec[0].content
// 找每个 "const NAME = `"
const re = /const\s+(\w+)\s*=\s*`/g
let m
while ((m = re.exec(c))) {
  const start = m.index + m[0].length
  // 扫描到下一个未转义反引号
  let i = start
  let closed = -1
  while (i < c.length) {
    if (c[i] === '\\') { i += 2; continue }
    if (c[i] === '`') { closed = i; break }
    i++
  }
  console.log(m[1].padEnd(16), 'open@' + start, closed >= 0 ? 'close@' + closed + '  len=' + (closed - start) : 'UNTERMINATED')
}
console.log('total backticks:', (c.match(/`/g) || []).length)
