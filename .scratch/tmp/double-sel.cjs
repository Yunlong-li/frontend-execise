const fs = require('fs')
const f = '.scratch/tmp/page-css-selectors.cjs'
let s = fs.readFileSync(f, 'utf8')
let n = 0
// 把「单个反斜杠 + 非反斜杠」补成双反斜杠（源码层，运行时才是单个）
s = s.replace(/\\(?!\\)/g, function () { n++; return '\\\\' })
fs.writeFileSync(f, s)
console.log('补全 ' + n + ' 处')
