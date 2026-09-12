const fs = require('fs')
const out = []
const push = (s) => out.push(s)

const t1 = `[\w]`
const t2 = `[\\w]`
push('t1 raw          : ' + t1)
push('t1 hex          : ' + Buffer.from(t1).toString('hex'))
push('t1 includes \\\\w : ' + t1.includes('\\w'))
push('t1 length       : ' + t1.length)
push('t2 raw          : ' + t2)
push('t2 hex          : ' + Buffer.from(t2).toString('hex'))
push('t2 length       : ' + t2.length)
push('String.raw t1   : ' + String.raw`[\w]`)
push('String.raw t2   : ' + String.raw`[\\w]`)

fs.writeFileSync('.scratch/tmp/probe-report.txt', out.join('\n') + '\n')
