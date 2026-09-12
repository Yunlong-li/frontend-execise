const fs = require('fs')
const probe = 'B1:[\w] B2:[\\w] B3:[/\\/] B4:[\\/] B5:[\\\w]'
fs.writeFileSync('.scratch/tmp/probe-bs.txt', probe)
console.log('written  :', JSON.stringify(probe))
console.log('readback :', JSON.stringify(fs.readFileSync('.scratch/tmp/probe-bs.txt', 'utf8')))
console.log('hex      :', Buffer.from(probe).toString('hex'))
console.log('file hex :', fs.readFileSync('.scratch/tmp/probe-bs.txt').toString('hex'))
