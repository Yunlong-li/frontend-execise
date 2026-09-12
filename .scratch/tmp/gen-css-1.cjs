const fs = require('fs')
const OUT = __dirname + '\\spec-css-1.json'

const BODY = `    <h1 class="page-title">CSS 怎么生效</h1>
    <p class="page-subtitle">三行 CSS 从磁盘到屏幕要走完一条流水线 —— 任何一环断了，样式就是"没反应"</p>

    <!-- ===== 三种引入 ===== -->
    <h2 class="section-title">📥 三种把 CSS 交给浏览器的方式</h2>
    <div class="section-content">
      <p>写 CSS 的位置只有三种，它们的<strong>加载时机、优先级、可控性</strong>都不一样。生产项目里 99% 的样式应该是第一种。</p>
    </div>

    <pre class="code-block">{{ threeWays }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>方式</th><th>写法</th><th>加载时机</th><th>优先级</th><th>评价</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>外链</strong></td>
          <td><code>&lt;link rel="stylesheet" href="a.css"&gt;</code></td>
          <td>与 HTML 解析并行，可缓存、可 CDN</td>
          <td>作者样式（正常档）</td>
          <td>✅ <strong>首选</strong>：可缓存、可复用、可构建处理</td>
        </tr>
        <tr>
          <td><strong>内嵌</strong></td>
          <td><code>&lt;style&gt;…&lt;/style&gt;</code></td>
          <td>随 HTML 一起到达，省一次请求</td>
          <td>作者样式（同档，看顺序）</td>
          <td>⚠️ 仅适合<strong>首屏关键 CSS</strong>，多了没法缓存</td>
        </tr>
        <tr>
          <td><strong>行内</strong></td>
          <td><code>&lt;div style="color:red"&gt;</code></td>
          <td>解析到该元素时立刻生效</td>
          <td>作者样式里<strong>最高一档</strong>（1000）</td>
          <td>❌ 无法复用、无法被普通规则覆盖，只适合动态计算值</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 行内样式的"最高一档"有多硬：</strong>只有 <code>!important</code> 能压过它。
      所以用 JS 动态改样式时优先改 <code>class</code> 或 CSS 变量，而不是直接拼 <code>style</code> 字符串。
    </div>

    <!-- ===== 流水线 ===== -->
    <h2 class="section-title">🏭 浏览器的 CSS 流水线</h2>
    <div class="section-content">
      <p>浏览器不会"边读 CSS 边画"，而是先把两边都变成树，再合成。理解这条流水线，就能解释后面所有"玄学问题"。</p>
    </div>

    <div class="state-diagram">
      <div class="state-box pending">HTML 字节<br/><small>网络</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">分词 / 建树<br/><small>DOM</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">CSSOM<br/><small>样式规则树</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">渲染树<br/><small>带最终样式</small></div>
    </div>

    <pre class="code-block">{{ pipeline }}</pre>

    <div class="highlight-box">
      <strong>💡 关键理解：</strong>DOM 是「结构」，CSSOM 是「规则集合」，
      <strong>渲染树 = DOM 节点 + 该节点上最终胜出的所有属性</strong>。
      这个"最终胜出"就是第 ③ 章的层叠。所以"样式没生效"有两种截然不同的原因：
      规则<strong>没匹配上</strong>（第 ② 章），或匹配上了但<strong>没赢</strong>（第 ③ 章）。
    </div>

    <!-- ===== 阻塞 ===== -->
    <h2 class="section-title">🚧 阻塞渲染：为什么 link 要放 head</h2>
    <div class="section-content">
      <p><strong>CSS 会阻塞渲染，但不阻塞 HTML 解析。</strong>浏览器可以选择"等 CSS 好了再画第一帧"，
      因为如果不等，你会先看到一坨没有样式的黑字（FOUC，flash of unstyled content），然后瞬间跳变——比白屏更糟。
      这条规则带来两个必须记住的结论：</p>
      <p><strong>① <code>&lt;link&gt;</code> 放在 <code>&lt;head&gt;</code> 里</strong>，让浏览器尽早发现并<strong>并行</strong>下载它。
      如果把 link 塞到 <code>&lt;body&gt;</code> 末尾，HTML 都解析一半了浏览器才发现有样式表，首屏必然闪一下。</p>
      <p><strong>② 样式表会阻塞它后面的 <code>&lt;script&gt;</code> 执行。</strong>
      因为脚本可能读 <code>getComputedStyle</code>，必须等样式就绪，否则脚本会读到错的布局。
      这就是"CSS 慢 → JS 也慢"的原因。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>资源</th><th>阻塞 HTML 解析？</th><th>阻塞首次渲染？</th><th>怎么办</th></tr>
      </thead>
      <tbody>
        <tr><td>普通 <code>&lt;script src&gt;</code></td><td>✅ 阻塞</td><td>✅</td><td>加 <code>defer</code> / <code>async</code>，或放 body 末尾</td></tr>
        <tr><td><code>&lt;script defer&gt;</code></td><td>❌</td><td>❌（DOMContentLoaded 前按序执行）</td><td>现代项目默认用法</td></tr>
        <tr><td><code>&lt;link rel="stylesheet"&gt;</code></td><td>❌</td><td>✅ 阻塞</td><td>放 head；首屏关键 CSS 内嵌；其余异步加载</td></tr>
        <tr><td><code>&lt;img&gt;</code></td><td>❌</td><td>❌（不阻塞）</td><td>给宽高避免布局抖动（CLS）</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>📌 记忆：</strong>CSS <strong>阻塞渲染、不阻塞解析、阻塞其后的同步脚本</strong>。
      这一句话能解释 80% 的"白屏/闪屏/脚本读到旧样式"问题。
    </div>

    <!-- ===== 可运行：一条完整的流水线 ===== -->
    <h2 class="section-title">🧪 亲手跑一遍：从 HTML 字符串到最终样式</h2>
    <div class="section-content">
      <p>下面这段代码用纯 JS 复刻了浏览器的前半条流水线：<strong>解析 HTML 建 DOM → 解析 CSS 建 CSSOM → 逐节点匹配 → 按优先级裁决 → 得出每个节点的最终样式</strong>。
      不用任何 DOM API，所以你在任何环境都能跑。跑完你就能回答"这个元素的 color 到底听谁的"。</p>
    </div>

    <CodeRunner :initial-code="pipelineSim" />

    <div class="highlight-box">
      <strong>🔍 观察重点：</strong>输出里 <code>p.lead</code> 最终拿到的是 <code>(0,2,0)</code> 那条规则的颜色——
      它在源码里写在 <code>p</code> 后面，但即使写在前面也会赢，因为优先级更高。
      <strong>"后写的赢"只在权重相同时才成立。</strong>
    </div>

    <!-- ===== @import ===== -->
    <h2 class="section-title">🚫 <code>@import</code> 和 <code>&lt;link&gt;</code> 的区别</h2>
    <div class="section-content">
      <p>两者都能引入外部样式，但代价完全不同：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th></th><th><code>&lt;link&gt;</code></th><th><code>@import</code></th></tr>
      </thead>
      <tbody>
        <tr><td>发现时机</td><td>HTML 解析时<strong>并行</strong>发现</td><td>必须<strong>先下载并解析完父 CSS</strong> 才知道要引入</td></tr>
        <tr><td>请求方式</td><td>并行</td><td><strong>串行瀑布</strong>：A.css → B.css → C.css</td></tr>
        <tr><td>能否配合媒体查询</td><td>✅ <code>media</code> 属性不阻塞不匹配的设备</td><td>⚠️ 语法支持但同样要先下父文件</td></tr>
        <tr><td>能否被预加载扫描器发现</td><td>✅</td><td>❌</td></tr>
        <tr><td>结论</td><td colspan="2">现代项目<strong>用 link（或构建工具合并）</strong>，<code>@import</code> 只用于 <code>@import url(...) layer(x)</code> 这类特殊场景</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ importVsLink }}</pre>

    <!-- ===== 排查清单 ===== -->
    <h2 class="section-title">🔎 "我的样式没生效"排查清单</h2>
    <div class="section-content">
      <p>按顺序过一遍，绝大多数问题在前三步就能定位：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>#</th><th>检查</th><th>怎么查</th></tr>
      </thead>
      <tbody>
        <tr><td>1</td><td>文件真的加载了吗？</td><td>Network 面板看有没有 200（404 时样式是"全没了"，不是"某条没生效"）</td></tr>
        <tr><td>2</td><td>选择器匹配上了吗？</td><td>Elements 里选中元素，看 Styles 面板有没有这条规则；没有 → 匹配失败</td></tr>
        <tr><td>3</td><td>是"有但被划掉"吗？</td><td>Styles 面板里被<strong>删除线</strong>划掉的声明 = 匹配上了但没赢，鼠标悬停会显示赢家来源</td></tr>
        <tr><td>4</td><td>属性可以这么用吗？</td><td>值写错、属性名拼错、该属性不支持该元素（如 <code>float</code> 对 flex item 无效）→ 整条声明被丢弃</td></tr>
        <tr><td>5</td><td>写在 <code>@media</code> / <code>@layer</code> 里吗？</td><td>Computed 面板往上翻，看规则上方的条件标签</td></tr>
        <tr><td>6</td><td>被内联/打包器改过吗？</td><td>构建后 CSS 被压缩合并、scope 加后缀（CSS Modules），类名可能已不是你写的那串</td></tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>❌ 三个最常见的低级错误：</strong>
      ① <code>&lt;link&gt;</code> 的 <code>rel</code> 写成 <code>stylesheet </code> 之外的值（如漏写）——文件下了但<strong>不当样式表用</strong>；
      ② 路径写错导致 404，但页面"看起来还行"（因为部分样式来自别处），最难发现；
      ③ HTML 里类名是 <code>class="btn active"</code>，CSS 写成 <code>.btn-active</code>——差一个连字符，完全匹配不上。
    </div>

    <div class="highlight-box">
      <strong>✅ 小结：</strong>CSS 生效是一条流水线：<strong>发现 → 下载 → 解析 → 匹配 → 裁决 → 布局</strong>。
      本章解决了前两环，下一章解决"匹配"，第 ③ 章解决"裁决"。<strong>样式问题永远先定位到环，再动手改。</strong>
    </div>`

const THREE_WAYS = `<!-- ① 外链：最有价值的方式，可缓存、可并行下载、可被构建工具处理 -->
<link rel="stylesheet" href="/assets/main.css">

<!-- ② 内嵌：随 HTML 一起到达，适合首屏关键 CSS（critical CSS） -->
<style>
  .hero { min-height: 60vh; }
</style>

<!-- ③ 行内：直接写在元素上，优先级最高档，但无法复用 -->
<div style="color: #e11d48; font-weight: 700;">紧急提示</div>

<!-- 反面教材：不要这样写 -->
<style>
  @import url("theme.css");   /* 串行瀑布，首屏变慢 */
</style>`

const PIPELINE = `1. HTML 字节流  ──分词──▶  DOM 树（结构：谁是谁的子节点）
                              │
2. CSS 字节流   ──解析──▶  CSSOM（规则：选择器 + 声明块）
                              │
3. 样式计算（Recalculate Style）
   for 每个 DOM 节点：
     收集所有匹配的规则  →  层叠裁决  →  该节点的 Computed Style
                              │
4. 渲染树 Render Tree（只含可见节点：display:none 的不进树）
                              │
5. 布局 Layout（算位置尺寸）→ 绘制 Paint → 合成 Composite → 屏幕`

const IMPORT_VS_LINK = `<!-- ✅ 并行：浏览器解析 HTML 时就发现了两个文件 -->
<link rel="stylesheet" href="reset.css">
<link rel="stylesheet" href="main.css">
<!-- reset.css 与 main.css 同时开下 -->

/* ❌ 串行瀑布：必须先下完 theme.css，解析到 @import 才知道还要下 colors.css */
/* theme.css */
@import url("colors.css");
@import url("layout.css");

/* 时间线对比：
   link 方案：  |---reset---|
                |---main----|              首屏只用 max(两个) 的时间
   @import 方案：|---theme---|
                            |--colors--|
                                        |--layout--|   时间被累加 */

/* @import 唯一还有用的场景：给整包样式指定 layer（CSS 层叠层） */
@import url("vendor.css") layer(vendor);
@import url("reset.css") layer(reset);`

const SIM = `// ===== 用纯 JS 复刻浏览器的样式流水线 =====

// ---------- 1. 一个玩具 HTML 解析器：把字符串变成 DOM 树 ----------
function parseHTML(html) {
  var root = { tag: '#root', attrs: {}, children: [], parent: null }
  var stack = [root]
  var re = /<([a-zA-Z][\\w-]*)([^>]*)>|([^<]+)|<\\/([a-zA-Z][\\w-]*)>/g
  var m
  while ((m = re.exec(html))) {
    if (m[1]) {
      var attrs = {}
      var ar = /([\\w-]+)="([^"]*)"/g, a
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

// ---------- 2. 选择器匹配（只支持：标签、.类、#id、后代、子代） ----------
function matches(node, sel) {
  if (node.tag === '#text') return false
  // 从右往左匹配组合器
  var parts = sel.trim().split(/\\s+(?![^(]*\\))/)
  return matchFrom(node, parts, parts.length - 1)
}
function matchFrom(node, parts, i) {
  if (!node || node.tag === '#root' || node.tag === '#text') return false
  var part = parts[i]
  if (part === '>') return matchFrom(node.parent, parts, i - 1)
  if (!simpleMatch(node, part)) return false
  if (i === 0) return true
  if (parts[i - 1] === '>') return matchFrom(node.parent, parts, i - 2)
  return matchFrom(node.parent, parts, i - 1)
}
function simpleMatch(node, part) {
  return part.split(/(?=[.#])/).every(function (tok) {
    if (!tok) return true
    if (tok[0] === '.') return (node.attrs['class'] || '').split(/\\s+/).indexOf(tok.slice(1)) >= 0
    if (tok[0] === '#') return node.attrs['id'] === tok.slice(1)
    return node.tag === tok.toLowerCase()
  })
}

// ---------- 3. 一条规则的优先级 [id, class, type] ----------
function specificity(sel) {
  var s = sel.replace(/>/g, ' ')
  return [
    (s.match(/#[\\w-]+/g) || []).length,
    (s.match(/\\.[\\w-]+/g) || []).length,
    (s.match(/(^|\\s)[a-zA-Z][\\w-]*/g) || []).length
  ]
}
function cmp(a, b) {
  for (var i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i]
  return 0
}

// ---------- 4. CSS 解析：选择器 + 声明 ----------
function parseCSS(css) {
  var out = []
  // 按出现顺序记录 order，用于"同权重后写的赢"
  css.replace(/([^{}]+)\\{([^{}]*)\\}/g, function (_, sels, body) {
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

// ================= 待处理的输入 =================
var html = '<div id="app" class="page"><h1>标题</h1><p class="lead big">正文</p></div>'
var css = [
  'p { color: gray; font-size: 14px; }',                 // (0,0,1)
  '.page p { color: green; }',                           // (0,1,1)
  'p.lead { color: blue; }',                             // (0,1,1) 与上同权重
  '.page .lead { color: purple; font-weight: 700; }'      // (0,2,0) 最高
].join('\\n')

var dom = parseHTML(html)
var rules = parseCSS(css)

log('=== 1. DOM 树 ===')
;(function walk(n, d) {
  var cls = n.attrs && n.attrs['class'] ? '.' + n.attrs['class'].split(/\\s+/).join('.') : ''
  var id = n.attrs && n.attrs['id'] ? '#' + n.attrs['id'] : ''
  log('  '.repeat(d) + (n.tag === '#text' ? '"' + n.text + '"' : n.tag + id + cls))
  ;(n.children || []).forEach(function (c) { walk(c, d + 1) })
})(dom, 0)

log('')
log('=== 2. CSSOM（含优先级） ===')
rules.forEach(function (r) {
  log('  ' + r.sel.padEnd(16) + ' (id,class,type) = (' + specificity(r.sel).join(',') + ')')
})

log('')
log('=== 3. 逐节点匹配 + 层叠裁决 ===')
function collect(node) {
  if (node.tag !== '#text') {
    var matched = rules.filter(function (r) { return matches(node, r.sel) })
    // 排序：优先级升序 → 同优先级按源码顺序升序（后写的赢到最前）
    matched.sort(function (a, b) {
      var c = cmp(specificity(a.sel), specificity(b.sel))
      return c !== 0 ? c : a.order - b.order
    })
    var computed = {}
    matched.forEach(function (r) {
      Object.keys(r.decls).forEach(function (k) {
        computed[k] = { value: r.decls[k], from: r.sel }
      })
    })
    var name = node.tag + (node.attrs['class'] ? '.' + node.attrs['class'].split(/\\s+/)[0] : '')
    log('')
    log('▶ <' + name + '> 匹配到 ' + matched.length + ' 条规则: ' + matched.map(function (r) { return r.sel }).join(' , '))
    Object.keys(computed).forEach(function (k) {
      log('    ' + k.padEnd(12) + '= ' + computed[k].value.padEnd(8) + ' ← ' + computed[k].from)
    })
  }
  ;(node.children || []).forEach(collect)
}
collect(dom)

log('')
logSuccess('结论：p.lead 的 color 由 .page .lead 胜出 —— 它权重 (0,2,0) 最高。')
log('      注意 ".page p" 和 "p.lead" 权重相同都是 (0,1,1)，')
log('      这时才轮到"后写的赢"：p.lead 写在后面，所以它先赢过 .page p。')
log('      但两者最终都被权重更高的 .page .lead 覆盖。')`

const content = `<template>
  <div>
${BODY}
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const threeWays = \`___A___

const pipeline = \`___B___

const importVsLink = \`___C___

const pipelineSim = \`___D___
</script>
`
  .replace('___A___', function () { return THREE_WAYS })
  .replace('___B___', function () { return PIPELINE })
  .replace('___C___', function () { return IMPORT_VS_LINK })
  .replace('___D___', function () { return SIM })

fs.writeFileSync(OUT, JSON.stringify([{ path: 'css-tutorial/src/views/Basics.vue', content }], null, 2))
console.log('wrote spec-css-1.json')
