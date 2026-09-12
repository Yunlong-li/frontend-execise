const fs = require('fs')
const f = '.scratch/tmp/page-css-selectors.cjs'
let s = fs.readFileSync(f, 'utf8')

// 1) 去掉之前插入的调试行
s = s.replace(/\n  if \(typeof log === 'function'\) log\('DBG split[\s\S]*?\n/, '\n')
s = s.replace(/\nlog\('DBG chain\("li:not[\s\S]*?log\(''\)\n/, '\n')

// 2) 用「按顶层切分」的实现替换 matchCompound
const startMark = 'function matchCompound(node, compound) {'
const endMark = '// ---------- 3. 组合器'
const a = s.indexOf(startMark)
const b = s.indexOf(endMark)
if (a < 0 || b < 0) { console.error('anchor not found', a, b); process.exit(1) }

const NEW = `function matchCompound(node, compound) {
  // 在「顶层」按 . # [ : 切分，跳过 [] 与 () 内部，
  // 否则 a[href^="https://"] 会在 :// 处被切断。
  var parts = [], buf = '', depth = 0
  for (var i = 0; i < compound.length; i++) {
    var ch = compound[i]
    if (ch === '(' || ch === '[') depth++
    else if (ch === ')' || ch === ']') depth--
    if (depth === 0 && i > 0 && (ch === '.' || ch === '#' || ch === '[' || ch === ':')) {
      if (buf) parts.push(buf)
      buf = ''
    }
    buf += ch
  }
  if (buf) parts.push(buf)
  return parts.every(function (p) { return matchSimple(node, parseSimple(p)) })
}

`
s = s.slice(0, a) + NEW + s.slice(b)
fs.writeFileSync(f, s)
console.log('matchCompound replaced')
