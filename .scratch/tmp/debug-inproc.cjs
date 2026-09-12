const fs = require('fs')
// 1) 在同一个 Node 进程里跑生成器
require('./page-css-basics.cjs')
// 2) 立刻读回 spec
const spec = JSON.parse(fs.readFileSync('.scratch/tmp/page-css-basics.json', 'utf8'))
const sim = spec[0].consts[3].value
const line = sim.split('\n').find(l => l.includes('var re ='))
console.log('runtime spec line:', JSON.stringify(line))
// 3) 直接读生成器文件里的那一行
const gen = fs.readFileSync('.scratch/tmp/page-css-basics.cjs', 'utf8')
const gl = gen.split('\n').find(l => l.includes('var re ='))
console.log('generator line   :', JSON.stringify(gl))
