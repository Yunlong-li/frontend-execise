const fs = require('fs')
// 从生成器源码里提取 LAB 模板字面量并求值（与 .vue 完全相同的语义）
const gen = fs.readFileSync('.scratch/tmp/page-css-selectors.cjs', 'utf8')
const j = gen.indexOf('const LAB = ')
const tick = gen.indexOf('`', j)
let k = tick + 1
while (k < gen.length) {
  if (gen[k] === '\\') { k += 2; continue }
  if (gen[k] === '`') break
  k++
}
const LAB = new Function('return ' + gen.slice(tick, k + 1))()
const eng = new Function(
  'log', 'logSuccess',
  '"use strict"; return (function () {\n' + LAB +
  '\nreturn { tokenizeCompound: tokenizeCompound, parseSimple: parseSimple, matchSimple: matchSimple, matchCompound: matchCompound, matchChain: matchChain, parseSelector: parseSelector, queryAll: queryAll, nthMatch: nthMatch, dom: dom, ATTR_OPS: ATTR_OPS } })()'
)(() => {}, () => {})

console.log('tokenizeCompound(".done"):', JSON.stringify(eng.tokenizeCompound('.done')))
console.log('parseSimple(":not(.done)"):', JSON.stringify(eng.parseSimple(':not(.done)')))
const firstLi = eng.dom.children[0]
console.log('first li attrs:', JSON.stringify(firstLi.attrs))
console.log('matchSimple(first, :not(.done)):', eng.matchSimple(firstLi, eng.parseSimple(':not(.done)')))
console.log('matchSimple(first, .done):', eng.matchSimple(firstLi, eng.parseSimple('.done')))
const aExt = eng.dom.children[2].children[0]
console.log('\naExt href:', aExt.attrs.href)
console.log('ATTR_OPS["^"]:', typeof eng.ATTR_OPS['^'], eng.ATTR_OPS['^'] && eng.ATTR_OPS['^']('https://x.com', 'https://'))
const parsedA = eng.parseSimple('a[href^="https://"]')
console.log('parsedA:', JSON.stringify(parsedA))
console.log('matchSimple(aExt, parsedA):', eng.matchSimple(aExt, parsedA))
console.log('matchCompound(aExt, ...):', eng.matchCompound(aExt, 'a[href^="https://"]'))
