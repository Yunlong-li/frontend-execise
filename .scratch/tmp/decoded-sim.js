// ===== 用纯 JS 复刻浏览器的样式流水线 =====

// ---------- 1. 玩具 HTML 解析器：字符串 → DOM 树 ----------
function parseHTML(html) {
  var root = { tag: '#root', attrs: {}, children: [], parent: null }
  var stack = [root]
  var re = /<([a-zA-Z][w-]*)([^>]*)>|([^<]+)|</([a-zA-Z][w-]*)>/g
  var m
  while ((m = re.exec(html))) {
    if (m[1]) {
      var attrs = {}
      var ar = /([w-]+)="([^"]*)"/g, a
      while ((a = ar.exec(m[2] || ''))) attrs[a[1]] = a[2]
      var node = { tag: m[1].toLowerCase(), attrs: attrs, children: [], parent: stack[stack.length - 1] }
      stack[stack.length - 1].children.push(node)
      stack.push(node)
    } else if (m[4]) {
      if (stack.length > 1) stack.pop()
    } else if (m[3] && m[3].trim()) {
      var text = { tag: '#text', text: m[3].trim(), attrs: {}, children: [], parent: stack[stack.length - 1] }
      stack[stack.length - 1].children.push(text)
    }
  }
  return root
}

// ---------- 2. 选择器匹配（支持：标签 / .类 / #id / 后代 / 子代） ----------
function simpleMatch(node, part) {
  return part.split(/(?=[.#])/).every(function (tok) {
    if (!tok) return true
    if (tok[0] === '.') return (node.attrs['class'] || '').split(/s+/).indexOf(tok.slice(1)) >= 0
    if (tok[0] === '#') return node.attrs['id'] === tok.slice(1)
    return node.tag === tok.toLowerCase()
  })
}
function matchFrom(node, parts, i) {
  if (!node || node.tag === '#root' || node.tag === '#text') return false
  if (parts[i] === '>') return matchFrom(node.parent, parts, i - 1)
  if (!simpleMatch(node, parts[i])) return false
  if (i === 0) return true
  if (parts[i - 1] === '>') return matchFrom(node.parent, parts, i - 2)
  return matchFrom(node.parent, parts, i - 1)
}
function matches(node, sel) {
  if (node.tag === '#text') return false
  var parts = sel.trim().split(/s+/)
  return matchFrom(node, parts, parts.length - 1)
}

// ---------- 3. 优先级三元组 [id, class, type] ----------
function specificity(sel) {
  var s = sel.replace(/>/g, ' ')
  return [
    (s.match(/#[w-]+/g) || []).length,
    (s.match(/.[w-]+/g) || []).length,
    (s.match(/(^|s)[a-zA-Z][w-]*/g) || []).length
  ]
}
function cmp(a, b) {
  for (var i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i]
  return 0
}

// ---------- 4. CSS 解析：选择器 + 声明 ----------
function parseCSS(css) {
  var out = []
  css.replace(/([^{}]+){([^{}]*)}/g, function (_, sels, body) {
    sels.split(',').forEach(function (sel) {
      var decls = {}
      body.split(';').forEach(function (d) {
        var i = d.indexOf(':')
        if (i > 0) decls[d.slice(0, i).trim()] = d.slice(i + 1).trim()
      })
      out.push({ sel: sel.trim(), decls: decls, order: out.length })
    })
    return ''
  })
  return out
}

// ================= 输入 =================
var html = '<div id="app" class="page"><h1>标题</h1><p class="lead big">正文</p></div>'
var css = [
  'p { color: gray; font-size: 14px; }',
  '.page p { color: green; }',
  'p.lead { color: blue; }',
  '.page .lead { color: purple; font-weight: 700; }'
].join('
')

var dom = parseHTML(html)
var rules = parseCSS(css)

log('=== 1. DOM 树 ===')
;(function walk(n, d) {
  var cls = n.attrs && n.attrs['class'] ? '.' + n.attrs['class'].split(/s+/).join('.') : ''
  var id = n.attrs && n.attrs['id'] ? '#' + n.attrs['id'] : ''
  log('  '.repeat(d) + (n.tag === '#text' ? '"' + n.text + '"' : n.tag + id + cls))
  ;(n.children || []).forEach(function (c) { walk(c, d + 1) })
})(dom, 0)

log('')
log('=== 2. CSSOM（选择器 + 优先级） ===')
rules.forEach(function (r) {
  log('  ' + r.sel.padEnd(16) + ' (id,class,type) = (' + specificity(r.sel).join(',') + ')')
})

log('')
log('=== 3. 逐节点匹配 + 层叠裁决 ===')
function collect(node) {
  if (node.tag !== '#text') {
    var matched = rules.filter(function (r) { return matches(node, r.sel) })
    matched.sort(function (a, b) {
      var c = cmp(specificity(a.sel), specificity(b.sel))
      return c !== 0 ? c : a.order - b.order
    })
    var name = node.tag + (node.attrs['class'] ? '.' + node.attrs['class'].split(/s+/)[0] : '')
    var computed = {}
    matched.forEach(function (r) {
      Object.keys(r.decls).forEach(function (k) {
        computed[k] = { value: r.decls[k], from: r.sel }
      })
    })
    log('')
    if (matched.length === 0) {
      log('▶ <' + name + '> 没有任何作者规则匹配 → 只剩浏览器默认样式（UA 样式）')
    } else {
      log('▶ <' + name + '> 匹配到 ' + matched.length + ' 条规则: ' + matched.map(function (r) { return r.sel }).join(' , '))
      Object.keys(computed).forEach(function (k) {
        log('    ' + k.padEnd(12) + '= ' + computed[k].value.padEnd(8) + ' ← ' + computed[k].from)
      })
    }
  }
  ;(node.children || []).forEach(collect)
}
collect(dom)

log('')
logSuccess('结论：p.lead 的 color 由 .page .lead 胜出 —— 它权重 (0,2,0) 最高。')
log('      注意 ".page p" 和 "p.lead" 权重相同、都是 (0,1,1)，')
log('      这时才轮到"后写的赢"：p.lead 写在后面，所以它先赢过 .page p；')
log('      但两者最终都被权重更高的 .page .lead 覆盖。')
log('')
log('      另外注意 <h1> 一条规则都没匹配上 —— 它显示成粗体大字，')
log('      完全是浏览器自带的 UA 样式在起作用，和你的 CSS 无关。')