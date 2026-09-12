const fs = require('fs')

// 极简复现：模板字面量里的 \w
const A = `[\\w]`
const B = `[\w]`
console.log('A runtime:', JSON.stringify(A), '| B runtime:', JSON.stringify(B))

// 完全照搬生成器结构：OUT + JSON.stringify
const OUT = __dirname + '/_probe-out.json'
const SIM = `  var re = /<([a-zA-Z][\\w-]*)/g`
const spec = [{ path: 'x', title: 't', subtitle: 's', body: 'b', consts: [{ name: 'sim', value: SIM }] }]
fs.writeFileSync(OUT, JSON.stringify(spec, null, 2))
const back = JSON.parse(fs.readFileSync(OUT, 'utf8'))
console.log('spec sim line:', JSON.stringify(back[0].consts[0].value))
