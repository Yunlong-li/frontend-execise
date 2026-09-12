const gen = require('./page-css-selectors.cjs')
const eng = gen.LAB_ENGINE(() => {}, () => {}, () => {})

const firstLi = eng.dom.children[0]
console.log('first li attrs:', JSON.stringify(firstLi.attrs))
console.log('matchCompound(first li, "li"):', eng.matchCompound(firstLi, 'li'))
console.log('matchSimple(first li, parseSimple("li")):', eng.matchSimple(firstLi, eng.parseSimple('li')))
console.log('matchSimple(first li, parseSimple(":not(.done)")):', eng.matchSimple(firstLi, eng.parseSimple(':not(.done)')))
console.log('parseSimple(".done"):', JSON.stringify(eng.parseSimple('.done')))
console.log('matchSimple(first li, parseSimple(".done")):', eng.matchSimple(firstLi, eng.parseSimple('.done')))

const third = eng.dom.children[2]
console.log('\nthird li classes:', third.attrs.class, '| done?', eng.matchSimple(third, eng.parseSimple('.done')))
console.log('third matchSimple :not(.done):', eng.matchSimple(third, eng.parseSimple(':not(.done)')))

const aExt = third.children[0]
console.log('\naExt href:', aExt.attrs.href)
console.log('matchCompound(aExt, a[href^="https://"]):', eng.matchCompound(aExt, 'a[href^="https://"]'))
console.log('attr parsed:', JSON.stringify(eng.parseSimple('a[href^="https://"]')))
