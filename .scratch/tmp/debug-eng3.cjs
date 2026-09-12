const gen = require('./page-css-selectors.cjs')
const eng = gen.LAB_ENGINE(() => {}, () => {}, () => {})
const aExt = eng.dom.children[2].children[0]
const parsed = eng.parseSimple('a[href^="https://"]')
console.log('parsed:', JSON.stringify(parsed))
console.log('matchSimple:', eng.matchSimple(aExt, parsed))

// 手工逐条复算
const cls = (aExt.attrs['class'] || '').split(/\s+/).filter(Boolean)
console.log('tag ok:', !parsed.tag || aExt.tag === parsed.tag)
console.log('id ok :', !parsed.id || aExt.attrs['id'] === parsed.id)
console.log('cls ok:', parsed.classes.every(c => cls.indexOf(c) >= 0))
for (const a of parsed.attrs) {
  console.log('attr', a.name, 'in attrs?', a.name in aExt.attrs)
  if (a.op !== null) {
    const v = aExt.attrs[a.name]
    const w = a.value === undefined ? '' : a.value
    console.log('  op=' + JSON.stringify(a.op) + ' v=' + v + ' w=' + w)
    console.log('  typeof ATTR_OPS[op]:', typeof eng.ATTR_OPS[a.op])
    console.log('  result:', eng.ATTR_OPS[a.op](v, w))
  }
}
