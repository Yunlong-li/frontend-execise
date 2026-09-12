const fs = require('fs')
const OUT = __dirname + '/page-css-selectors.json'

const BODY = `    <!-- ===== 选择器是什么 ===== -->
    <h2 class="section-title">🎯 选择器：一条规则的"收件人"</h2>
    <div class="section-content">
      <p>CSS 规则的形状永远是 <code>选择器 { 声明 }</code>。选择器负责回答一个问题：
      <strong>这条规则要发给页面里的哪些元素？</strong>浏览器从上往下读 CSS，对每个元素收集所有"匹配上"的规则，
      再进入第 ③ 章的层叠裁决。</p>
      <p>所以选择器只有两个后果：<strong>匹配太多</strong>（误伤别的元素）或<strong>匹配不到</strong>（样式完全没反应）。
      先把"谁会被选中"这件事练到心里有数，后面所有章节都轻松。</p>
    </div>

    <!-- ===== 基础选择器 ===== -->
    <h2 class="section-title">🧱 基础选择器：五件套</h2>

    <table class="data-table">
      <thead>
        <tr><th>写法</th><th>名字</th><th>例子</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td><code>div</code></td><td>类型 / 标签</td><td><code>p</code>、<code>ul</code></td><td>选所有该标签的元素</td></tr>
        <tr><td><code>.btn</code></td><td>类</td><td><code>.card-title</code></td><td>最常见。一个元素可有多个类，一个类可被多元素共用</td></tr>
        <tr><td><code>#app</code></td><td>id</td><td><code>#main</code></td><td>全页面应唯一；优先级极高，<strong>慎用</strong></td></tr>
        <tr><td><code>*</code></td><td>通配</td><td><code>* { box-sizing: border-box }</code></td><td>选所有元素（性能影响通常可忽略，但别滥用）</td></tr>
        <tr><td><code>[type="text"]</code></td><td>属性</td><td><code>[disabled]</code>、<code>[href^="https"]</code></td><td>按属性是否存在 / 值来选，共 7 种匹配符</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ basicSelectors }}</pre>

    <div class="highlight-box">
      <strong>💡 为什么推荐用类选择器？</strong>因为类<strong>可复用、优先级低而可控</strong>。
      标签选择器太"广"（改了 <code>p</code> 会影响全站段落），id 选择器太"重"（想覆盖它只能加 <code>!important</code> 或再加 id）。
      类选择器恰好落在中间：<strong>你写什么就影响什么</strong>。
    </div>

    <!-- ===== 组合器 ===== -->
    <h2 class="section-title">🔗 组合器：描述元素之间的关系</h2>
    <div class="section-content">
      <p>单个选择器只能描述"这个元素是什么"，组合器用来描述"它在什么位置"。四个组合器，读法各不相同：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>组合器</th><th>写法</th><th>读作</th><th>匹配条件</th></tr>
      </thead>
      <tbody>
        <tr><td>后代</td><td><code>A B</code></td><td>A <strong>里面</strong>的 B</td><td>B 的<strong>任意层</strong>祖先里有 A</td></tr>
        <tr><td>子代</td><td><code>A &gt; B</code></td><td>A 的<strong>直接</strong>子元素 B</td><td>B 的<strong>父元素</strong>是 A</td></tr>
        <tr><td>相邻兄弟</td><td><code>A + B</code></td><td>紧跟在 A <strong>后面</strong>的 B</td><td>B 的前一个兄弟元素是 A</td></tr>
        <tr><td>通用兄弟</td><td><code>A ~ B</code></td><td>A 后面<strong>所有</strong>的 B</td><td>B 的前面有兄弟元素 A（不必相邻）</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ combinators }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 后代选择器最容易误伤：</strong><code>.card p</code> 会选中卡片里<strong>嵌套任意深度</strong>的段落，
      包括你新加的子组件里的 <code>p</code>。想限定"只选直接子元素"，用 <code>&gt;</code>；
      更好的做法是用类名直接标明（<code>.card-text</code>），别靠结构关系猜。
    </div>

    <!-- ===== 可运行：选择器实验室 ===== -->
    <h2 class="section-title">🧪 可运行：选择器实验室</h2>
    <div class="section-content">
      <p>下面这段代码实现了一个<strong>玩具版选择器匹配引擎</strong>（不用 DOM API，纯数据结构），
      支持类型 / 类 / id / 属性 / 通配，以及 <code>后代</code> <code>&gt;</code> <code>+</code> <code>~</code> 四种组合器和
      <code>:first-child</code> <code>:nth-child()</code> <code>:not()</code>。
      它会把一棵小 DOM 树对一组选择器逐个匹配，打印出每个选择器<strong>命中了谁</strong>。
      改改末尾的选择器数组，立刻能看到"谁被选中了"。</p>
    </div>

    <CodeRunner :initial-code="selectorLab" />

    <div class="highlight-box success">
      <strong>🔍 观察重点：</strong><code>.list li + li</code> 只命中后两个 <code>li</code>——
      这就是"列表项之间加分割线"的经典写法（第一个 <code>li</code> 前面没有兄弟，所以不中）。
      而 <code>li:not(.done)</code> 命中的是"没有 done 类"的项，注意 <code>:not()</code> <strong>不增加优先级</strong>。
    </div>

    <!-- ===== 伪类与伪元素 ===== -->
    <h2 class="section-title">🎭 伪类与伪元素：状态和虚拟盒子</h2>
    <div class="section-content">
      <p>这两者名字像、用途完全不同：</p>
      <p><strong>伪类（<code>:</code> 一个冒号）</strong>选的是<strong>已经存在的元素</strong>的某种<em>状态或位置</em>：
      鼠标悬停、获得焦点、是第几个孩子、有没有某个类。元素本身还是那个元素。</p>
      <p><strong>伪元素（<code>::</code> 两个冒号）</strong>会在页面上<strong>凭空造出一个"虚拟元素"</strong>：
      <code>::before</code> / <code>::after</code> 是元素内部的开头 / 结尾插入的匿名盒子（必须有 <code>content</code> 才会出现），
      <code>::placeholder</code> 是输入框占位文字，<code>::selection</code> 是选中文字的高亮区域。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>分类</th><th>常用写法</th><th>作用</th></tr>
      </thead>
      <tbody>
        <tr><td rowspan="4">用户交互<br/>（伪类）</td><td><code>:hover</code></td><td>鼠标悬停</td></tr>
        <tr><td><code>:focus</code> / <code>:focus-visible</code></td><td>获得焦点；后者只在"键盘导航"时生效，<strong>更推荐</strong></td></tr>
        <tr><td><code>:active</code></td><td>正在被按下</td></tr>
        <tr><td><code>:disabled</code> / <code>:checked</code></td><td>表单禁用 / 选中</td></tr>
        <tr><td rowspan="4">结构位置<br/>（伪类）</td><td><code>:first-child</code> / <code>:last-child</code></td><td>是父元素的第一个 / 最后一个子元素</td></tr>
        <tr><td><code>:nth-child(odd|even|2n+1)</code></td><td>按位置选，支持公式</td></tr>
        <tr><td><code>:not(选择器)</code></td><td>排除，可叠 <code>:not(.a):not(.b)</code></td></tr>
        <tr><td><code>:is()</code> / <code>:where()</code></td><td>或关系简写；<code>:where()</code> 的优先级为 <strong>0</strong></td></tr>
        <tr><td rowspan="3">虚拟元素<br/>（伪元素）</td><td><code>::before</code> / <code>::after</code></td><td>插入装饰性内容，需 <code>content</code>（可以是空串）</td></tr>
        <tr><td><code>::placeholder</code> / <code>::selection</code></td><td>占位符样式 / 选中高亮</td></tr>
        <tr><td><code>::marker</code> / <code>::file-selector-button</code></td><td>列表项符号 / 文件选择按钮</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 <code>:is()</code> 和 <code>:where()</code> 的实战价值：</strong>
      以前写"标题统一样式"要重复四遍：<code>h1, h2, h3, h4 { … }</code>；
      现在可以 <code>:where(h1, h2, h3, h4) { … }</code>——好处是<strong>整条规则的优先级还是 0</strong>，
      业务样式随便覆盖，不用再跟 <code>!important</code> 搏斗。
      这是现代 CSS 里"降低组件权重"最重要的手段。
    </div>

    <!-- ===== :where / :is 对比 ===== -->
    <h2 class="section-title">⚖️ <code>:is()</code> vs <code>:where()</code>：只差优先级</h2>
    <div class="section-content">
      <p>两者语法完全一样，唯一的区别是优先级：<code>:is()</code> 取<strong>参数里最高的那个</strong>，
      <code>:where()</code> 恒为 <strong>0</strong>。</p>
    </div>

    <pre class="code-block">{{ isWhere }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ <code>:is()</code> 的坑：</strong><code>:is(#a, .b)</code> 的优先级是 <code>(1,0,0)</code>——
      参数里只要有一个 id，整条规则就"变重"。所以库代码里做"基础样式"时优先用 <code>:where()</code>，
      把覆盖权交给使用方。
    </div>

    <!-- ===== 选择器性能 ===== -->
    <h2 class="section-title">🚀 选择器写法的性能与可维护性</h2>
    <div class="section-content">
      <p>先说结论：<strong>现代浏览器里选择器性能几乎不是瓶颈</strong>（真正的瓶颈是布局和绘制）。
      下面这些建议主要为了<strong>可维护性</strong>，顺带避免极端情况下的慢：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>建议</th><th>原因</th></tr>
      </thead>
      <tbody>
        <tr><td>✅ 优先用类选择器，保持扁平（1~2 层）</td><td>可读、可复用、优先级可控</td></tr>
        <tr><td>✅ 用 <code>:where()</code> 降低基础样式权重</td><td>别人覆盖你的组件时不需要 <code>!important</code></td></tr>
        <tr><td>⚠️ 少用 <code>#id</code> 写样式</td><td>优先级过高，后续覆盖成本极大</td></tr>
        <tr><td>⚠️ 避免 <code>div &gt; div &gt; ul &gt; li &gt; a</code> 这类长链</td><td>HTML 结构一改就全废，且可读性差</td></tr>
        <tr><td>❌ 别用 <code>*</code> 配合复杂后代选择器做全局搜索</td><td>如 <code>.a * .b *</code>，匹配成本随 DOM 规模上升</td></tr>
        <tr><td>❌ 别靠 <code>[class*="btn"]</code> 这类子串匹配当主要手段</td><td>容易误伤（<code>btn-group</code> 也被选中）</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>选择器要能用一句话说出"我选的是谁"。
      说不出，就说明它在靠结构关系"猜"——换成类名或加个 <code>:where()</code> 通常立刻清晰。
      下一章进入层叠：<strong>当多条规则都命中同一个元素，谁说了算。</strong>
    </div>`

const BASIC_SELECTORS = String.raw`/* ① 类型（标签）选择器：影响全站所有该标签 */
p { line-height: 1.7; }

/* ② 类选择器：最常用。一个元素可带多个类 */
.btn { padding: 8px 16px; }
.btn.primary { background: #2563eb; }        /* 同时有 btn 和 primary */

/* ③ id 选择器：全页唯一，优先级极高 */
#app { min-height: 100vh; }

/* ④ 通配选择器：选所有元素 */
*, *::before, *::after { box-sizing: border-box; }

/* ⑤ 属性选择器：7 种匹配符 */
[disabled]              { opacity: 0.5; }        /* 存在该属性 */
[type="text"]           { border: 1px solid; }   /* 值完全相等 */
[href^="https://"]      { color: green; }        /* 以…开头 */
[href$=".pdf"]          { color: red; }          /* 以…结尾 */
[class~="active"]       { font-weight: 700; }    /* 空格分隔的单词之一 */
[lang|="zh"]            { font-family: serif; }  /* 等于 zh 或 zh- 开头 */
[title*="help"]         { cursor: help; }        /* 包含子串 */

/* 属性选择器默认区分大小写，加 i 忽略大小写 */
[data-state="OPEN" i] { color: blue; }`

const COMBINATORS = String.raw`<!-- 结构： -->
<nav class="nav">
  <a class="logo">Logo</a>
  <ul class="menu">
    <li class="item"><a class="link">首页</a></li>
    <li class="item"><a class="link">文档</a></li>
  </ul>
</nav>

/* 后代：.nav 里任意深度的 a 都中（两个 .link + .logo 都中） */
.nav a { color: #333; }

/* 子代：只有 .nav 的直接子元素 a 中（只有 .logo） */
.nav > a { font-weight: 700; }

/* 相邻兄弟：紧跟 .logo 后面的第一个元素（ul.menu） */
.logo + ul { margin-left: auto; }

/* 通用兄弟：.logo 后面所有同级 ul（这里只有一个） */
.logo ~ ul { display: flex; }

/* ⚠️ 后代选择器会"穿透"到嵌套的子组件：
   .nav a 同样会命中第三方组件里渲染出来的 <a>
   想避免就用 > 限定层级，或者直接给类名 */`

const IS_WHERE = String.raw`/* 传统写法：四行重复，优先级 (0,0,1) */
h1, h2, h3, h4 { font-weight: 700; }

/* :is() 简写：优先级取参数里最高的那个 —— 这里都是标签，仍是 (0,0,1) */
:is(h1, h2, h3, h4) { font-weight: 700; }

/* :where() 简写：语法一样，但优先级恒为 (0,0,0) */
:where(h1, h2, h3, h4) { font-weight: 700; }

/* 于是"组件默认样式"应该这样写： */
:where(.prose) :where(h1, h2, h3, h4) { margin-top: 1.5em; }
/* 使用方一句 .my-title { margin-top: 0 } 就能覆盖，不需要 !important */

/* 反例：:is() 里混进一个 id，整条规则就"变重"了 */
:is(#hero, .banner) p { padding: 24px; }   /* 优先级 (1,0,1) —— 比你预期重得多 */

/* 实战：不管顺序如何，:where() 版本永远可以被普通类名覆盖 */
/* 优先级：(0,0,1) > (0,0,0) */`

const LAB = String.raw`// ===== 玩具版选择器匹配引擎（纯数据，不用 DOM API） =====

// ---------- 1. 一棵小 DOM 树 ----------
function el(tag, attrs, children) {
  var node = { tag: tag, attrs: attrs || {}, children: [], parent: null }
  ;(children || []).forEach(function (c) { c.parent = node; node.children.push(c) })
  return node
}
function text(t) { return { tag: '#text', text: t, attrs: {}, children: [], parent: null } }

var dom = el('ul', { class: 'list' }, [
  el('li', { class: 'item' }, [el('a', { href: '/a', class: 'link' }, [text('首页')])]),
  el('li', { class: 'item done' }, [el('a', { href: '/b', class: 'link active' }, [text('文档')])]),
  el('li', { class: 'item' }, [el('a', { href: 'https://x.com', class: 'link ext' }, [text('外链')])])
])

// ---------- 2. 属性选择器：7 种 matcher ----------
var ATTR_OPS = {
  '':   function (v, w) { return v === w },              // [attr=v]  完全相等
  '~':  function (v, w) { return v.split(/\s+/).indexOf(w) >= 0 },  // 空白分隔单词之一
  '|':  function (v, w) { return v === w || v.indexOf(w + '-') === 0 },
  '^':  function (v, w) { return v.indexOf(w) === 0 },   // 前缀
  '$':  function (v, w) { return v.length >= w.length && v.slice(-w.length) === w },
  '*':  function (v, w) { return v.indexOf(w) >= 0 }     // 子串
}

// 把复合选择器切成 token：tag / #id / .class / [attr] / :pseudo(arg)
function tokenizeCompound(str) {
  var tokens = [], i = 0
  while (i < str.length) {
    var ch = str[i]
    if (/\s/.test(ch)) { i++; continue }
    if (ch === '#' || ch === '.') {
      i++
      var j = i
      while (j < str.length && /[\w-]/.test(str[j])) j++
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
      while (q < str.length && /[\w-]/.test(str[q])) q++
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
      while (t < str.length && /[\w-]/.test(str[t])) t++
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
      var m = /^\s*([\w-]+)(?:\s*([~|^$*]?)=\s*(?:"([^"]*)"|'([^']*)'|([^\s\]]+))\s*)?$/.exec(t.raw)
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

function prevSibling(node) {
  if (!node.parent) return null
  var sibs = node.parent.children.filter(function (c) { return c.tag !== '#text' })
  var i = sibs.indexOf(node)
  return i > 0 ? sibs[i - 1] : null
}
function prevSiblings(node) {
  if (!node.parent) return []
  var sibs = node.parent.children.filter(function (c) { return c.tag !== '#text' })
  return sibs.slice(0, sibs.indexOf(node))
}
function nthIndex(node) {
  if (!node.parent) return 1
  var sibs = node.parent.children.filter(function (c) { return c.tag !== '#text' })
  return sibs.indexOf(node) + 1
}
// 支持 odd / even / 3 / 2n+1 / -n+3
function nthMatch(index, expr) {
  expr = String(expr).trim().toLowerCase()
  if (expr === 'odd') return index % 2 === 1
  if (expr === 'even') return index % 2 === 0
  if (/^-?\d+$/.test(expr)) return index === Number(expr)
  var m = /^([+-]?\d*)n\s*([+-]\s*\d+)?$/.exec(expr.replace(/\s+/g, ''))
  if (!m) return false
  var a = m[1] === '' || m[1] === '+' ? 1 : (m[1] === '-' ? -1 : Number(m[1]))
  var b = m[2] ? Number(m[2].replace(/\s+/g, '')) : 0
  return a === 0 ? index === b : (index - b) % a === 0 && (index - b) / a >= 0
}

function matchSimple(node, part) {
  if (!part.ok) return false
  if (part.tag && node.tag !== part.tag) return false
  if (part.id && node.attrs['id'] !== part.id) return false
  var cls = (node.attrs['class'] || '').split(/\s+/).filter(Boolean)
  for (var i = 0; i < part.classes.length; i++) {
    if (cls.indexOf(part.classes[i]) < 0) return false
  }
  for (var j = 0; j < part.attrs.length; j++) {
    var a = part.attrs[j]
    if (!(a.name in node.attrs)) return false
    if (a.op !== null) {
      var v = node.attrs[a.name], w = a.value === undefined ? '' : a.value
      if (!ATTR_OPS[a.op](v, w)) return false
    }
  }
  for (var k = 0; k < part.pseudos.length; k++) {
    var p = part.pseudos[k]
    if (p.name === 'first-child') { if (nthIndex(node) !== 1) return false }
    else if (p.name === 'last-child') {
      var sibs = node.parent.children.filter(function (c) { return c.tag !== '#text' })
      if (sibs.indexOf(node) !== sibs.length - 1) return false
    }
    else if (p.name === 'nth-child') { if (!nthMatch(nthIndex(node), p.arg)) return false }
    else if (p.name === 'not') {
      var inner = parseSimple((p.arg || '').trim())
      if (matchSimple(node, inner)) return false       // 命中被排除的 → 不匹配
    } else return false
  }
  return true
}

function matchCompound(node, compound) {
  // 在「顶层」按 . # [ : 切分，跳过 [] 与 () 内部，
  // 否则 a[href^="https://"] 会在 :// 处被切断。
  var parts = [], buf = '', depth = 0
  for (var i = 0; i < compound.length; i++) {
    var ch = compound[i]
    if (ch === '(' || ch === '[') depth++
    else if (ch === ')' || ch === ']') depth--
    if (depth === 0 && i > 0 && (ch === '.' || ch === '#' || ch === '[' || ch === ':')) {
      if (buf) parts.push(buf)
      buf = ''
    }
    buf += ch
  }
  if (buf) parts.push(buf)
  return parts.every(function (p) { return matchSimple(node, parseSimple(p)) })
}

// ---------- 3. 组合器：从右往左匹配 ----------
function parseSelector(sel) {
  var tokens = sel.trim().split(/\s+/), chain = []
  for (var i = 0; i < tokens.length; i++) {
    if (['>', '+', '~'].indexOf(tokens[i]) >= 0) {
      chain.push({ combinator: tokens[i], compound: tokens[++i] })
    } else {
      chain.push({ combinator: chain.length === 0 ? null : ' ', compound: tokens[i] })
    }
  }
  return chain
}
function matchChain(node, chain, i) {
  if (!node || node.tag === '#text') return false
  if (!matchCompound(node, chain[i].compound)) return false
  if (i === 0) return true
  var comb = chain[i].combinator, rest = i - 1
  if (comb === '>') return matchChain(node.parent, chain, rest)
  if (comb === '+') return matchChain(prevSibling(node), chain, rest)
  if (comb === '~') {
    return prevSiblings(node).some(function (s) { return matchChain(s, chain, rest) })
  }
  // 后代：任一祖先匹配剩余部分
  var p = node.parent
  while (p) {
    if (matchChain(p, chain, rest)) return true
    p = p.parent
  }
  return false
}
function queryAll(root, sel) {
  var chain = parseSelector(sel), hits = []
  ;(function walk(n) {
    if (n.tag !== '#text' && matchChain(n, chain, chain.length - 1)) hits.push(n)
    n.children.forEach(walk)
  })(root)
  return hits
}

// ---------- 4. 跑一组选择器，看谁被选中 ----------
function label(n) {
  var cls = n.attrs['class'] ? '.' + n.attrs['class'].split(/\s+/).join('.') : ''
  var href = n.attrs['href'] ? ' href=' + n.attrs['href'] : ''
  return n.tag + cls + href
}

var selectors = [
  'li',
  'li.item',
  'ul.list > li',
  '.list a.link',
  'li + li',
  'li ~ li',
  'a[href^="https://"]',
  'li:first-child',
  'li:nth-child(2n+1)',
  'li:not(.done)',
  '.list > li:nth-child(2) > a.active'
]

selectors.forEach(function (sel) {
  var hits = queryAll(dom, sel)
  log(sel.padEnd(34) + ' → ' + hits.length + ' 个: ' + hits.map(label).join(' , '))
})

log('')
logSuccess('注：真实浏览器的选择器引擎是 C++ 高度优化的，')
log('    这里只为看清"谁被选中"的规则：从右往左匹配 + 组合器描述位置关系。')`

const spec = [{
  path: 'css-tutorial/src/views/Selectors.vue',
  title: 'CSS 选择器',
  subtitle: '一条规则要发给谁？—— 从"能选中"到"只选中我要的"',
  body: BODY,
  consts: [
    { name: 'basicSelectors', value: BASIC_SELECTORS },
    { name: 'combinators', value: COMBINATORS },
    { name: 'isWhere', value: IS_WHERE },
    { name: 'selectorLab', value: LAB },
  ],
}]

fs.writeFileSync(OUT, JSON.stringify(spec, null, 2))
console.log('wrote page-css-selectors.json')
