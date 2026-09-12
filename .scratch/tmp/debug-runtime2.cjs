const fs = require('fs')
const src = fs.readFileSync('.scratch/tmp/page-css-basics.cjs', 'utf8')
// 在文件末尾追加：打印 SIM 的运行时内容（生成器此时已写入 spec）
const patched = src + `
const __line = SIM.split('\\n').find(function (l) { return l.indexOf('var re =') >= 0 })
console.log('RUNTIME SIM LINE:', JSON.stringify(__line))
console.log('RUNTIME has backslash-w:', SIM.indexOf('\\\\w') >= 0)
`
fs.writeFileSync('.scratch/tmp/_probe3.cjs', patched)
require('./_probe3.cjs')
