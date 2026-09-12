const fs = require('fs')
const f = '.scratch/tmp/page-css-selectors.cjs'
let s = fs.readFileSync(f, 'utf8')

const NEW = `// 把复合选择器切成 token：tag / #id / .class / [attr] / :pseudo(arg)
function tokenizeCompound(str) {
  var tokens = [], i = 0
  while (i < str.length) {
    var ch = str[i]
    if (/\\s/.test(ch)) { i++; continue }
    if (ch === '#' || ch === '.') {
      i++
      var j = i
      while (j < str.length && /[\\w-]/.test(str[j])) j++
      if (j === i) return { error: '空 ' + ch + ' 选择器' }
      tokens.push({ type: ch === '#' ? 'id' : 'class', name: str.slice(i, j) })
      i = j
    } else if (ch === '[') {
      var end = str.indexOf(']', i)
      if (end < 0) return { error: '属性选择器没有闭合的 ]' }
      tokens.push({ type: 'attr', raw: str.slice(i + 1, end) })
      i = end + 1
    } else if (ch === ':') {
      var p = i + 1
      if (str[p] === ':') p++
      var q = p
      while (q < str.length && /[\\w-]/.test(str[q])) q++
      var name = str.slice(p, q)
      if (!name) return { error: '伪类缺名字' }
      var arg = null
      if (str[q] === '(') {
        var depth = 1, r = q + 1
        while (r < str.length && depth > 0) {
          if (str[r] === '(') depth++
          else if (str[r] === ')') depth--
          r++
        }
        if (depth !== 0) return { error: '伪类括号没有闭合' }
        arg = str.slice(q + 1, r - 1)
        q = r
      }
      tokens.push({ type: 'pseudo', name: name, arg: arg })
      i = q
    } else {
      var t = i
      while (t < str.length && /[\\w-]/.test(str[t])) t++
      if (t === i) return { error: '看不懂的字符 "' + ch + '"' }
      tokens.push({ type: 'tag', name: str.slice(i, t) })
      i = t
    }
  }
  return { tokens: tokens }
}

// 解析一个简单选择器（可含多个 token，如 li.item.done）
function parseSimple(part) {
  var r = tokenizeCompound(part)
  if (r.error) return { ok: false, error: r.error }
  var out = { tag: null, id: null, classes: [], attrs: [], pseudos: [], ok: true }
  for (var i = 0; i < r.tokens.length; i++) {
    var t = r.tokens[i]
    if (t.type === 'tag') out.tag = t.name.toLowerCase()
    else if (t.type === 'id') out.id = t.name
    else if (t.type === 'class') out.classes.push(t.name)
    else if (t.type === 'attr') {
      var m = /^\\s*([\\w-]+)(?:\\s*([~|^$*]?)=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s\\]]+))\\s*)?$/.exec(t.raw)
      if (!m) return { ok: false, error: '属性选择器写错: [' + t.raw + ']' }
      out.attrs.push({
        name: m[1],
        op: m[2] === undefined || m[2] === '' ? null : m[2],
        value: m[3] !== undefined ? m[3] : m[4] !== undefined ? m[4] : m[5]
      })
    } else if (t.type === 'pseudo') out.pseudos.push({ name: t.name, arg: t.arg })
  }
  return out
}
`

const startMark = 'function parseSimple(part) {'
const endMark = 'function prevSibling(node) {'
const a = s.indexOf(startMark)
const b = s.indexOf(endMark)
if (a < 0 || b < 0) { console.error('anchor not found', a, b); process.exit(1) }
s = s.slice(0, a) + NEW + '\n' + s.slice(b)
fs.writeFileSync(f, s)
console.log('replaced parseSimple block')
