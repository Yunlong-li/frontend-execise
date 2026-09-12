const fs = require('fs')
const code = fs.readFileSync('.scratch/tmp/decoded-sim.js', 'utf8')
const lines = code.split('\n')

function compiles(text) {
  try {
    new Function('"use strict";\nreturn (async () => {\n' + text + '\n})();')
    return true
  } catch (e) {
    return e.message
  }
}

// 用「非空行数」做二分，报错必然出现在某个非空行附近
const idxs = lines.map((l, i) => i)
let lo = 0, hi = lines.length
while (lo < hi) {
  const mid = Math.ceil((lo + hi) / 2)
  if (compiles(lines.slice(0, mid).join('\n')) === true) lo = mid
  else hi = mid - 1
}
console.log('largest compiling prefix = ' + lo + ' lines')
const start = Math.max(0, lo - 3)
for (let i = start; i < Math.min(lines.length, lo + 6); i++) {
  console.log((i + 1) + ': ' + lines[i])
}
