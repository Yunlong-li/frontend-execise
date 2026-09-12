const gen = require('./page-css-selectors.cjs')
const eng = gen.LAB_ENGINE(() => {}, () => {}, () => {})

function show(sel) {
  console.log('\n=== ' + sel + ' ===')
  const chain = eng.parseSelector(sel)
  chain.forEach((c, i) => {
    const p = eng.parseSimple(c.compound)
    console.log('  part' + i + ' comb=' + JSON.stringify(c.combinator) + ' compound=' + JSON.stringify(c.compound))
    console.log('        parsed=' + JSON.stringify(p))
  })
  const hits = eng.queryAll(eng.dom, sel)
  console.log('  hits: ' + (hits.map(n => n.tag + (n.attrs.class ? '.' + n.attrs.class : '')).join(' , ') || '(none)'))
}

show('li')
show('li:not(.done)')
show('li:first-child')
show('a[href^="https://"]')
show('li:nth-child(2n+1)')
console.log('\nparseSimple(":not(.done)") =', JSON.stringify(eng.parseSimple(':not(.done)')))
console.log('parseSimple(".done") =', JSON.stringify(eng.parseSimple('.done')))
