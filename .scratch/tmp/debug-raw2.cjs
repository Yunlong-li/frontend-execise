const fs = require('fs')
const b = fs.readFileSync('.scratch/tmp/page-css-basics.json')
let idx = []
let from = 0
for (;;) {
  const i = b.indexOf(Buffer.from('var re'), from)
  if (i < 0) break
  idx.push(i)
  from = i + 1
}
console.log('occurrences in json:', idx.length)
for (const i of idx) {
  console.log('hex :', b.slice(i, i + 46).toString('hex'))
  console.log('utf8:', JSON.stringify(b.slice(i, i + 46).toString('utf8')))
}
// 同时检查是否存在 “\\w” 的 JSON 转义形式（两个字符 5c 5c）
console.log('json contains 5c77 (single):', b.includes(Buffer.from([0x5c, 0x77])))
console.log('json contains 5c5c77 (double):', b.includes(Buffer.from([0x5c, 0x5c, 0x77])))
