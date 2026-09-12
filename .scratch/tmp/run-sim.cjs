const fs = require('fs')
const code = fs.readFileSync('.scratch/tmp/decoded-sim.js', 'utf8')
const wrapped = '"use strict";\nreturn (async () => {\n' + code + '\n})();'
const fn = new Function('log', 'delay', 'logError', 'logSuccess', wrapped)
const lines = []
const sink = (...a) => lines.push(a.map(x => (typeof x === 'object' ? JSON.stringify(x) : String(x))).join(' '))
fn(sink, () => Promise.resolve(), (...a) => lines.push('ERR ' + a.join(' ')), (...a) => lines.push('OK ' + a.join(' ')))
  .then(() => { console.log(lines.join('\n')) })
