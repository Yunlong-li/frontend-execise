const fs = require('fs')
// A 用「两个反斜杠字节」写，B 用「一个反斜杠字节」写
const A = `[\\w]`
const B = `[\w]`
const report = [
  'A runtime json: ' + JSON.stringify(A) + ' hex: ' + Buffer.from(A).toString('hex'),
  'B runtime json: ' + JSON.stringify(B) + ' hex: ' + Buffer.from(B).toString('hex'),
  'A has backslash: ' + A.includes('\\w'),
  'B has backslash: ' + B.includes('\\w'),
  'source A hex context: ' + Buffer.from('A = `[\\\\w]`').toString('hex'),
].join('\n')
fs.writeFileSync('.scratch/tmp/esc-report.txt', report)
// 同时把 A B 的源码形态写进一个文件供比对
fs.writeFileSync('.scratch/tmp/esc-source.txt',
  'const A = `[\\\\w]`\n' +      // 源码里两个反斜杠
  'const B = `[\\w]`\n' +        // 源码里一个反斜杠
  'A=' + A + '\nB=' + B + '\n')
