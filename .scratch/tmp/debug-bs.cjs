const fs = require('fs')
const s = JSON.parse(fs.readFileSync('.scratch/tmp/page-css-basics.json', 'utf8'))
const sim = s[0].consts[3].value
console.log('spec has backslash-w:', sim.includes('\\w'))
console.log('spec regex line:', JSON.stringify(sim.split('\n').find(l => l.includes('var re ='))))
const src = fs.readFileSync('.scratch/tmp/page-css-basics.cjs', 'utf8')
const at = src.indexOf('var re =')
console.log('generator line:', JSON.stringify(src.slice(at, at + 90)))
const gen = require('child_process')
