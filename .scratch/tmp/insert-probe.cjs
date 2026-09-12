const fs = require('fs')
const f = '.scratch/tmp/page-css-selectors.cjs'
let s = fs.readFileSync(f, 'utf8')

const oldBlock = `selectors.forEach(function (sel) {
  var hits = queryAll(dom, sel)
  log(sel.padEnd(34) + ' → ' + hits.length + ' 个: ' + hits.map(label).join(' , '))
})`
const newBlock = `selectors.forEach(function (sel) {
  var hits = queryAll(dom, sel)
  log(sel.padEnd(34) + ' → ' + hits.length + ' 个: ' + hits.map(label).join(' , '))
})`
if (s.indexOf(oldBlock) < 0) { console.error('loop not found'); process.exit(1) }

// 在循环前插入调试输出（临时）
const probe = `log('DBG chain("li:not(.done)") = ' + JSON.stringify(parseSelector('li:not(.done)')))
log('DBG parseSimple(":not(.done)") = ' + JSON.stringify(parseSimple(':not(.done)')))
log('DBG matchCompound(第一个 li, "li:not(.done)") = ' + matchCompound(dom.children[0], 'li:not(.done)'))
log('DBG matchSimple(第一个 li, parseSimple(":not(.done)")) = ' + matchSimple(dom.children[0], parseSimple(':not(.done)')))
log('DBG tokenize(".done") = ' + JSON.stringify(tokenizeCompound('.done')))
log('DBG ATTR_OPS["^"]("https://x.com","https://") = ' + ATTR_OPS['^']('https://x.com', 'https://'))
log('DBG matchCompound(外链 a, a[href^="https://"]) = ' + matchCompound(dom.children[2].children[0], 'a[href^="https://"]'))
log('')`
s = s.replace(oldBlock, probe + '\n' + oldBlock)
fs.writeFileSync(f, s)
console.log('probe inserted')
