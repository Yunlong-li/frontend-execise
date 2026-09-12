const fs = require('fs')
const src = fs.readFileSync('.scratch/tmp/page-css-basics.cjs', 'utf8')
// 直接 eval 前一半：把 OUT 重定向到临时文件，避免副作用
const patched = src.replace("const OUT = __dirname + '/page-css-basics.json'", "const OUT = 'X:/nul.json'")
const mod = { exports: {} }
// 用 vm 执行，拿到 SIM 常量值不方便；改为在文件末尾注入打印
const withDump = patched + "\nconsole.log('SIM has backslash-w at runtime:', SIM.includes('\\\\w'))\n"
fs.writeFileSync('.scratch/tmp/_probe.cjs', withDump)
require('./_probe.cjs')
