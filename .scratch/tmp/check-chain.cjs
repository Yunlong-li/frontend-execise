const fs = require('fs')

function extract(file, name) {
  const src = fs.readFileSync(file, 'utf8')
  const a = src.indexOf('<script setup lang="ts">')
  const script = src.slice(a, src.indexOf('</script>', a))
  const m = new RegExp('const\\s+' + name + '\\s*=\\s*', 'g').exec(script)
  let i = m.index + m[0].length
  const start = i
  i++
  while (i < script.length) {
    if (script[i] === '\\') { i += 2; continue }
    if (script[i] === '`') break
    i++
  }
  return script.slice(start, i + 1)
}

// 1) .vue 里的字面量源码（含转义）那一行
const lit = extract('css-tutorial/src/views/Selectors.vue', 'selectorLab')
const srcLine = lit.split('\n').find(l => l.includes('while (j <'))
console.log('1) 源码行:', JSON.stringify(srcLine))
console.log('   hex   :', Buffer.from(srcLine).toString('hex'))

// 2) 求值后的运行时字符串
const code = new Function('return ' + lit)()
const runLine = code.split('\n').find(l => l.includes('while (j <'))
console.log('2) 运行行:', JSON.stringify(runLine))
console.log('   hex   :', Buffer.from(runLine).toString('hex'))
console.log('   含反斜杠:', runLine.includes('\\w'))
