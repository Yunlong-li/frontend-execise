const gen = require('./page-css-selectors.cjs')
const eng = gen.LAB_ENGINE(() => {}, () => {}, () => {})
const ops = eng.ATTR_OPS
console.log('ATTR_OPS keys:', ops ? Object.keys(ops) : '(not exported)')
if (ops) {
  console.log('typeof ops["^"]:', typeof ops['^'])
  console.log('typeof ops["$"]:', typeof ops['$'])
  console.log('typeof ops["*"]:', typeof ops['*'])
  console.log('typeof ops[""]:', typeof ops[''])
  console.log('ops["^"]("https://x.com", "https://"):', ops['^'] && ops['^']('https://x.com', 'https://'))
}
