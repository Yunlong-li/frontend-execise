const fs = require('fs')
const f = '.scratch/tmp/page-css-home.cjs'
let s = fs.readFileSync(f, 'utf8')
s = s.replace(/const OUT = __dirname \+ '[^']*'/, "const OUT = __dirname + '/page-css-home.json'")
fs.writeFileSync(f, s)
console.log(s.split('\n')[1])
