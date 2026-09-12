<template>
  <div>
    <h1 class="page-title">继承与计算值</h1>
    <p class="page-subtitle">为什么 p 能继承颜色、却不能继承宽度 —— 值是怎么一层层传下去的</p>

    <h1 class="page-title">继承与计算值</h1>
    <p class="page-subtitle">为什么 <code>&lt;p&gt;</code> 能继承颜色、却不能继承宽度 —— 值是怎么一层层传下去的</p>

    <div class="highlight-box">
      <strong>先建立模型：</strong>一个元素的每个属性，最终都要拿到一个"确定的值"。来源只有两条：
      <strong>① 自己被某条规则命中（层叠裁决）</strong>，或
      <strong>② 该属性可继承，于是从父元素拿</strong>。
      两条都没有，就用<strong>初始值（initial value）</strong>。理解了这三条，就再也不会问"这个值哪来的"。
    </div>

    <!-- ===== 可继承属性 ===== -->
    <h2 class="section-title">🧬 哪些属性会继承？</h2>
    <div class="section-content">
      <p>规律很简单：<strong>和"文字排版"有关的属性几乎都可继承</strong>（因为文字样式天然应该一层层传下去），
      <strong>和"盒子"有关的属性都不可继承</strong>（因为每个盒子的尺寸位置必须自己算）。</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">✅ 可继承（inherited）</div>
        <div class="section-content">
          <p><code>color</code><br/>
          <code>font-family</code> / <code>font-size</code> / <code>font-weight</code> / <code>font-style</code><br/>
          <code>line-height</code> / <code>letter-spacing</code> / <code>word-spacing</code><br/>
          <code>text-align</code> / <code>text-indent</code> / <code>text-transform</code><br/>
          <code>white-space</code> / <code>word-break</code><br/>
          <code>visibility</code>（注意：<code>display</code> 不可继承）<br/>
          <code>list-style</code> 相关 · <code>cursor</code> · <code>direction</code></p>
        </div>
      </div>
      <div class="card">
        <div class="card-title">❌ 不可继承（non-inherited）</div>
        <div class="section-content">
          <p><code>width</code> / <code>height</code> / <code>min-*</code> / <code>max-*</code><br/>
          <code>margin</code> / <code>padding</code> / <code>border</code><br/>
          <code>display</code> / <code>position</code> / <code>top/right/bottom/left</code><br/>
          <code>background</code> 系列<br/>
          <code>overflow</code> · <code>z-index</code> · <code>opacity</code> · <code>transform</code><br/>
          <code>flex</code> / <code>grid</code> 相关</p>
        </div>
      </div>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 反直觉点：<code>background</code> 不可继承，但视觉上"像继承了"。</strong>
      给父元素设背景色，子元素区域看起来也是那个颜色——其实是因为<strong>子元素自己没有背景，父元素的背景透过来</strong>。
      证据：给子元素加 <code>background: white</code>，它立刻变白，父元素颜色并不会"传"给它。
      同理，"文字居中看起来继承"是因为 <code>text-align</code> 真的可继承。
    </div>

    <!-- ===== 四个关键字 ===== -->
    <h2 class="section-title">🔑 四个万能关键字：<code>inherit</code> / <code>initial</code> / <code>unset</code> / <code>revert</code></h2>
    <div class="section-content">
      <p>任何属性都可以写这四个值之一，用它们显式控制"值从哪来"：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>关键字</th><th>含义</th><th>典型用法</th></tr>
      </thead>
      <tbody>
        <tr><td><code>inherit</code></td><td>强制取父元素的计算值（哪怕该属性本来不可继承）</td><td><code>button { font: inherit }</code> 让按钮不再用系统字体</td></tr>
        <tr><td><code>initial</code></td><td>回到该属性的<strong>初始值</strong>（规范定义的默认值，与父元素无关）</td><td><code>color: initial</code> 强制变回黑色</td></tr>
        <tr><td><code>unset</code></td><td>可继承属性 → 等同 <code>inherit</code>；不可继承 → 等同 <code>initial</code></td><td><code>all: unset</code> 清空一个元素的所有样式</td></tr>
        <tr><td><code>revert</code></td><td>回退到<strong>上一层来源</strong>的值（作者样式回退到用户/UA 样式）</td><td>把某个组件恢复成浏览器默认外观</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ keywordsDemo }}</pre>

    <div class="highlight-box">
      <strong>💡 <code>all: unset</code> 是个大杀器：</strong>它能一次性清空元素上的所有作者样式。
      常见场景是写"无样式基础组件"（headless component）——需要连 UA 样式一起抹掉时用 <code>all: revert</code>。
      <strong>但它也会清掉你可控的继承样式</strong>，慎用。
    </div>

    <!-- ===== em vs rem ===== -->
    <h2 class="section-title">📏 <code>em</code> vs <code>rem</code>：差一个字，差一个层级</h2>
    <div class="section-content">
      <p>这是初级前端最容易翻车的地方，因为 <code>em</code> 的参照物<strong>会随嵌套层级变化</strong>：</p>
      <p><strong><code>rem</code></strong> = 相对<strong>根元素（<code>html</code>）</strong>的 font-size，永远不变，可预测。<br/>
      <strong><code>em</code></strong> = 相对<strong>当前元素自己的 font-size</strong>（若用于 <code>font-size</code> 本身，则相对<strong>父元素</strong>的 font-size）。<br/>
      <strong><code>%</code></strong> = 参照物随属性而变，见下一节。</p>
    </div>

    <CodeRunner :initial-code="emRemSim" />

    <div class="highlight-box error">
      <strong>❌ 经典 bug：嵌套 <code>em</code> 会连乘。</strong>
      上面 <code>.a</code> 是 1.2em、<code>.b</code> 又是 1.2em，最终 <code>.c</code> 拿到的是
      <code>20 × 1.2 × 1.2 × 0.9</code>——你只写了三层相对值，却得到 4 层缩放的乘积。
      组件内要缩放请优先用 <code>rem</code>，或明确知道自己在做什么。
    </div>

    <!-- ===== 百分比参照谁 ===== -->
    <h2 class="section-title">📐 百分比：参照物到底是谁？</h2>
    <div class="section-content">
      <p>这也是"玄学"高发区。规则是：<strong>每个属性的百分比参照物由规范单独规定</strong>，不是统一的。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>属性</th><th>百分比参照</th><th>记忆点</th></tr>
      </thead>
      <tbody>
        <tr><td><code>width</code></td><td>父元素<strong>内容盒</strong>宽度</td><td>最常用，好理解</td></tr>
        <tr><td><code>height</code></td><td>父元素<strong>内容盒</strong>高度；<strong>父元素高度是 auto 时百分比无效</strong></td><td>"高度百分比不生效"就是这个原因</td></tr>
        <tr><td><code>margin</code> / <code>padding</code>（四个方向）</td><td><strong>父元素宽度</strong>（连 top/bottom 也参照宽度！）</td><td>用 <code>padding-top: 56.25%</code> 做 16:9 占位框就靠这条</td></tr>
        <tr><td><code>font-size</code></td><td>父元素 font-size</td><td>行为类似 <code>em</code></td></tr>
        <tr><td><code>line-height</code></td><td>自身 font-size</td><td>所以行高百分比容易算错，推荐无单位值</td></tr>
        <tr><td><code>top/left</code>（absolute）</td><td>包含块（最近的 positioned 祖先）的宽高</td><td>见第 ⑥ 章</td></tr>
        <tr><td><code>translate</code> 的百分比</td><td><strong>元素自身</strong>尺寸</td><td><code>translateX(-50%)</code> 居中就是这么来的</td></tr>
        <tr><td><code>background-size</code></td><td>元素自身的背景定位区</td><td>—</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ percentDemo }}</pre>

    <div class="highlight-box success">
      <strong>🧠 记忆技巧：</strong>水平方向的百分比都参照父<strong>宽</strong>；
      垂直方向要小心——<code>height</code> 参照父<strong>高</strong>（可能是 auto → 无效），
      <code>padding</code> 参照父<strong>宽</strong>（不是高）。
      <code>translate</code> 是唯一参照<strong>自身</strong>的，正好用来做"自我居中"。
    </div>

    <!-- ===== 无单位的 line-height ===== -->
    <h2 class="section-title">✨ 一个必须记住的最佳实践：<code>line-height</code> 不加单位</h2>
    <div class="section-content">
      <p><code>line-height</code> 有三种写法，行为完全不同：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>写法</th><th>含义</th><th>子元素继承到的是</th><th>评价</th></tr>
      </thead>
      <tbody>
        <tr><td><code>line-height: 1.5</code></td><td>无单位：自身 font-size 的 1.5 倍</td><td><strong>数值 1.5</strong>（子元素按自己的字号重新算）</td><td>✅ <strong>推荐</strong></td></tr>
        <tr><td><code>line-height: 24px</code></td><td>固定长度</td><td>24px（写死）</td><td>⚠️ 字号变了行高不变，会挤/会松</td></tr>
        <tr><td><code>line-height: 150%</code></td><td>自身 font-size 的 150%</td><td><strong>算好的像素值</strong>（如 24px）</td><td>❌ 大字号子元素行高不够</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 为什么 <code>150%</code> 是坑：</strong>百分比在父元素上<strong>立刻算成像素</strong>再继承。
      父元素 16px → 24px；子元素 <code>font-size: 32px</code> 时，继承到的行高还是 24px —— 文字重叠。
      而 <code>1.5</code> 作为<strong>数字</strong>被继承，子元素按 32 × 1.5 = 48px 重算。这就是"无单位更好"的原因。
    </div>

    <!-- ===== 可运行：继承计算器 ===== -->
    <h2 class="section-title">🧪 可运行：继承与计算值模拟</h2>
    <div class="section-content">
      <p>这段代码实现了一个"继承计算器"：给定一棵元素树和每个元素上的样式声明，
      它会按规范算出每个元素的<strong>最终计算值</strong>，并标注该值<strong>来自自己、来自继承、还是初始值</strong>。</p>
    </div>

    <CodeRunner :initial-code="inheritSim" />

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>属性的最终值只有三个来源——<strong>自己命中</strong>、<strong>继承父元素</strong>、
      <strong>初始值</strong>。可继承的是文字排版类，不可继承的是盒子类。
      单位上优先用 <code>rem</code>（可预测）和无单位 <code>line-height</code>（会重算）。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const keywordsDemo = `/* 让表单控件继承页面字体：最经典的 inherit 用法 */
input, button, textarea, select {
  font: inherit;          /* font 简写会把 font-size/family/weight 等都设为 inherit */
  color: inherit;
}

/* initial：强制回到属性初始值，与父元素无关 */
.reset-color { color: initial; }        /* 变回黑色（color 的初始值） */
button { border: initial; }             /* 回到 UA 默认边框行为 */

/* unset：可继承的继承，不可继承的用初始值 —— "智能关键字" */
.inherit-what-makes-sense {
  color: unset;        /* color 可继承 → 等同 inherit */
  border: unset;       /* border 不可继承 → 等同 initial */
}

/* 一键清空所有样式（写 headless 组件常用） */
.raw { all: unset; }

/* revert：退回上一层来源（作者 → 用户 → UA） */
.plain-link { all: revert; }   /* 链接恢复成浏览器默认蓝色下划线 */

/* 对比三个关键字在 <a> 上的效果：
   a { color: inherit } → 跟随父元素颜色
   a { color: initial } → 黑色（color 初始值就是黑，看起来和上一条像）
   a { all: revert }    → 浏览器默认的蓝色 + 下划线         */`

const percentDemo = `/* ① height 百分比：父元素高度 auto → 失效 */
.parent { height: auto; }
.child  { height: 50%; }        /* ← 无效！退化回 auto */

/* 修法 A：给父元素一个确定高度 */
.parent { height: 400px; }
.child  { height: 50%; }        /* 200px ✅ */

/* 修法 B：让父元素撑满视口（现代写法） */
.parent { height: 100dvh; }     /* dvh 会跟随移动端地址栏收起而变化 */
.child  { height: 50%; }        /* ✅ */

/* ② aspect-ratio：现在做固定比例框不用再 hack padding 了 */
.cover {
  aspect-ratio: 16 / 9;         /* 现代首选：一行搞定 */
  width: 100%;
}

/* ③ padding 百分比的经典 hack（兼容老浏览器时才需要） */
.cover-legacy {
  position: relative;
  padding-top: 56.25%;          /* 9/16 = 56.25%，参照的是"父元素宽度"！ */
  height: 0;
}
.cover-legacy > img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* ④ translate 的百分比参照"自身" */
.center {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);   /* 各自减掉自身宽高的一半 → 真居中 */
}`

const emRemSim = `// ===== em / rem / % 的参照物到底是谁 =====
var ROOT = 16   // 假设 html { font-size: 16px }

// 用嵌套结构模拟 DOM，并记录每个元素"自己声明的" font-size
var tree = {
  tag: 'html',
  decl: { 'font-size': '16px' },
  children: [
    {
      tag: 'div.a',
      decl: { 'font-size': '1.25rem', padding: '1em' },
      children: [
        {
          tag: 'div.b',
          decl: { 'font-size': '1.2em', padding: '1em' },
          children: [
            { tag: 'p.c', decl: { 'font-size': '0.9em', padding: '2em' }, children: [] }
          ]
        }
      ]
    }
  ]
}

// 解析带单位的长度。base = 参照的 font-size（px）
function resolve(value, base) {
  var m = /^(-?[\\d.]+)([a-z%]*)$/.exec(String(value).trim())
  if (!m) return { num: NaN, unit: '' }
  return { num: parseFloat(m[1]), unit: m[2] }
}
function toPx(value, base, self) {
  var r = resolve(value)
  if (r.unit === 'px') return r.num
  if (r.unit === 'rem') return r.num * ROOT
  if (r.unit === 'em') return r.num * base
  if (r.unit === '%') return r.num / 100 * (self === 'font-size' ? base : base)
  return NaN
}

function walk(node, parentFont, depth) {
  var decl = node.decl || {}
  var indent = '  '.repeat(depth)

  // ① font-size：em/% 参照【父】的 font-size；rem 参照根
  var font = decl['font-size'] !== undefined
    ? toPx(decl['font-size'], parentFont, 'font-size')
    : parentFont

  // ② padding：em 参照【自己】的 font-size（这就是 em 的坑）
  var pad = decl.padding !== undefined ? toPx(decl.padding, font, 'padding') : null
  // ③ 用 rem 写 padding 就永远参照根，可控
  var padRem = decl['padding-rem'] !== undefined ? toPx(decl['padding-rem'], font, 'padding') : null

  log(indent + '<' + node.tag + '>' +
      '  font-size = ' + font.toFixed(2) + 'px' +
      (decl['font-size'] ? '   (声明 ' + decl['font-size'] + ')' : '   (继承自父级)') +
      (pad !== null ? '\\n' + indent + '   padding  = ' + pad.toFixed(2) + 'px   (em 参照自身 font-size)' : '') +
      (padRem !== null ? '\\n' + indent + '   padding  = ' + padRem.toFixed(2) + 'px   (rem 参照根 16px)' : ''))

  ;(node.children || []).forEach(function (c) { walk(c, font, depth + 1) })
}

log('=== 用 em 层层嵌套：注意 padding 怎么被"放大" ===')
walk(tree, ROOT, 0)
log('')
log('计算过程：')
log('  html      16px         (根)')
log('  div.a     1.25rem  = 1.25 × 16 = 20px        padding 1em  = 1 × 20  = 20px')
log('  div.b     1.2em    = 1.2  × 20 = 24px        padding 1em  = 1 × 24  = 24px')
log('  p.c       0.9em    = 0.9  × 24 = 21.6px      padding 2em  = 2 × 21.6 = 43.2px')
log('')
log('💡 p.c 的 padding 是 43.2px —— 你只写了 2em，却受三层 font-size 影响。')
log('   如果把 padding 改成 1.5rem，无论嵌套多深都是 24px，可预测得多。')

log('')
log('=== 同一棵树，padding 换用 rem ===')
var tree2 = JSON.parse(JSON.stringify(tree))
tree2.children[0].decl = { 'font-size': '1.25rem', 'padding-rem': '1rem' }
tree2.children[0].children[0].decl = { 'font-size': '1.2em', 'padding-rem': '1rem' }
tree2.children[0].children[0].children[0].decl = { 'font-size': '0.9em', 'padding-rem': '1.5rem' }
walk(tree2, ROOT, 0)
log('')
logSuccess('结论：font-size 用 rem 可预测；em 只在你"明确想按当前字号缩放"时才用（如按钮内边距）。')`

const inheritSim = `// ===== 继承计算器：算出每个元素每个属性的最终值 =====

// 规范里 color 可继承、font-size 可继承、border 不可继承、padding 不可继承
var INHERITED = {
  'color': true,
  'font-size': true,
  'font-family': true,
  'line-height': true,
  'text-align': true,
  'visibility': true,
  'border': false,
  'padding': false,
  'margin': false,
  'width': false,
  'background-color': false,
  'display': false
}
// 部分属性的初始值
var INITIAL = {
  'color': 'canvastext(黑)',
  'font-size': '16px (medium)',
  'font-family': '浏览器默认字体',
  'line-height': 'normal',
  'text-align': 'start',
  'visibility': 'visible',
  'border': 'none',
  'padding': '0',
  'margin': '0',
  'width': 'auto',
  'background-color': 'transparent',
  'display': 'inline'
}

// 元素树 + 每个元素自己的声明（未声明的属性走继承 / 初始值）
var dom = {
  tag: 'div.card',
  decl: { 'color': '#1f2937', 'font-size': '18px', 'padding': '16px', 'text-align': 'center' },
  children: [
    {
      tag: 'p.title',
      decl: { 'font-size': '1.2em', 'border': '1px solid #ccc' },
      children: [
        { tag: 'span.badge', decl: { 'background-color': '#fef3c7' }, children: [] }
      ]
    },
    {
      tag: 'button',
      decl: { 'color': '#ffffff', 'display': 'inline-block' },
      children: []
    }
  ]
}

var PROPS = ['color', 'font-size', 'font-family', 'line-height', 'text-align',
             'border', 'padding', 'margin', 'width', 'background-color', 'display']

// em / % / rem 长度换算（本演示里只用于 font-size，em 参照父级字号）
var ROOT_FONT = 16
function toPx(raw, parentFont) {
  var m = /^(-?[\\d.]+)\\s*(px|rem|em|%)?$/.exec(String(raw).trim())
  if (!m) return parentFont
  var n = parseFloat(m[1]), unit = m[2] || ''
  if (unit === 'px') return n
  if (unit === 'rem') return n * ROOT_FONT
  if (unit === '%') return n / 100 * parentFont
  return n * parentFont      // em 或裸数字
}

function compute(node, parentComputed, parentFont, depth) {
  var own = {}
  var out = {}
  var decl = node.decl || {}

  // ① font-size 先算：em / % 参照【父】的 font-size，rem 参照根
  var rawFont = decl['font-size']
  var fontPx, fontFrom
  if (rawFont === undefined) {
    fontPx = parentFont
    fontFrom = '继承自 ' + (node.parentTag || '父元素')
  } else {
    fontPx = toPx(rawFont, parentFont)
    fontFrom = '自己声明 (' + rawFont + ' → ' + fontPx.toFixed(1) + 'px)'
  }

  PROPS.forEach(function (prop) {
    if (decl[prop] !== undefined) {
      out[prop] = { value: decl[prop], from: '自己声明' }
    } else if (INHERITED[prop] && parentComputed[prop]) {
      out[prop] = { value: parentComputed[prop].value, from: '继承自 ' + (node.parentTag || '父元素') }
    } else {
      out[prop] = { value: INITIAL[prop], from: '初始值' }
    }
  })
  // font-size 用【计算后的像素值】覆盖，体现"继承的是计算值，不会二次换算"
  out['font-size'] = { value: fontPx.toFixed(1) + 'px', from: fontFrom }
  // line-height 继承的是"数字"或"计算后的长度"，这里按无单位数字演示
  if (decl['line-height'] !== undefined) {
    out['line-height'] = { value: decl['line-height'], from: '自己声明' }
  }

  var indent = '  '.repeat(depth)
  log('')
  log(indent + '▶ <' + node.tag + '>')
  PROPS.forEach(function (prop) {
    var v = out[prop]
    if (v.from === '初始值' && !INHERITED[prop]) return  // 省略不可继承的初始值，减噪
    var warn = (prop === 'font-size' && rawFont !== undefined && /em|%/.test(rawFont)) ? '  ⚠️ 参照父级字号换算' : ''
    log(indent + '   ' + prop.padEnd(16) + '= ' + String(v.value).padEnd(22) + ' ← ' + v.from + warn)
  })

  ;(node.children || []).forEach(function (c) {
    c.parentTag = '<' + node.tag + '>'
    compute(c, out, fontPx, depth + 1)
  })
}

log('=== 每个属性的最终值及来源 ===')
compute(dom, {}, 16, 0)

log('')
log('=== 结论 ===')
log('1) color 一路继承：.badge 没写 color，拿到的是 .card 的 #1f2937')
log('2) font-size 会"逐层换算"：.title 的 1.2em = 1.2 × 18 = 21.6px，')
log('   但 .badge 继承到的是【计算后的 21.6px】，不会再次 ×1.2')
log('3) border / padding / width 不继承：.badge 的 padding 是初始值 0')
log('4) 真实浏览器里表单控件（input / button / select）的 font-family 和 font-size')
log('   来自 UA 样式表，并不会自动跟随页面字体 ——')
log('   这正是为什么我们总要写 input, button, select { font: inherit }')
log('')
logSuccess('记住三来源：自己命中 → 继承 → 初始值。')`
</script>
