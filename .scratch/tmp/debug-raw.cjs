const fs = require('fs')
require('./page-css-basics.cjs')            // 生成 spec
const raw = fs.readFileSync('.scratch/tmp/page-css-basics.json')
const i = raw.indexOf(Buffer.from('var re ='))
console.log('raw bytes around regex:', JSON.stringify(raw.slice(i, i + 70).toString('utf8')))
console.log('raw contains backslash-w?', raw.includes(Buffer.from('\\w')))
// 用 JSON.parse 之后再 stringify 看是否仍然一致
const parsed = JSON.parse(raw.toString('utf8'))
const line = parsed[0].consts[3].value.split('\n').find(l => l.includes('var re ='))
console.log('parsed line:', JSON.stringify(line))
