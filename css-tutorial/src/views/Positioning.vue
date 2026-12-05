<template>
  <div>
    <h1 class="page-title">定位与层叠上下文</h1>
    <p class="page-subtitle">"这个元素到底在哪儿？谁盖住谁？" —— 把 position 和 z-index 讲清楚</p>

    <h1 class="page-title">定位与层叠上下文</h1>
    <p class="page-subtitle">"这个元素到底在哪儿？谁盖住谁？" —— 把 <code>position</code> 和 <code>z-index</code> 讲清楚</p>

    <div class="highlight-box">
      <strong>定位要回答两个问题：</strong>
      <strong>① 在哪里</strong>——参照物（包含块）是谁、<code>top/left</code> 相对谁算；
      <strong>② 谁在上面</strong>——不只看 <code>z-index</code> 数字，还要看<strong>层叠上下文</strong>。
      第二个问题是"z-index 设了 9999 还是被盖住"的唯一原因。
    </div>

    <!-- ===== 五种 position ===== -->
    <h2 class="section-title">📍 五种 <code>position</code></h2>

    <table class="data-table">
      <thead>
        <tr><th>值</th><th>是否脱离文档流</th><th>参照物（包含块）</th><th>典型用途</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>static</code>（默认）</td>
          <td>否</td>
          <td>不适用（<code>top/left/z-index</code> 全部无效）</td>
          <td>普通文档流</td>
        </tr>
        <tr>
          <td><code>relative</code></td>
          <td><strong>否</strong>（原位置仍占位）</td>
          <td>自己原来的位置</td>
          <td>微调位置；<strong>作为绝对定位子元素的锚点</strong>（最常用）</td>
        </tr>
        <tr>
          <td><code>absolute</code></td>
          <td>✅ 是（原位置不再占位）</td>
          <td>最近的<strong>已定位</strong>祖先（<code>position</code> 非 static）的 padding 盒</td>
          <td>下拉菜单、Tooltip、角标、模态遮罩</td>
        </tr>
        <tr>
          <td><code>fixed</code></td>
          <td>✅ 是</td>
          <td><strong>视口</strong>（除非祖先有 <code>transform</code> / <code>filter</code> / <code>will-change</code>）</td>
          <td>固定导航栏、回到顶部按钮、全屏遮罩</td>
        </tr>
        <tr>
          <td><code>sticky</code></td>
          <td>否（在阈值前是普通流）</td>
          <td>最近的<strong>滚动祖先</strong></td>
          <td>吸顶表头、吸底操作栏、侧边目录</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 两个高频坑：</strong><br/>
      <strong>① <code>absolute</code> 找不到已定位祖先时，参照的是"初始包含块"（页面根）</strong>——
      所以你只想让浮层贴在按钮旁边，却必须给按钮的父元素加 <code>position: relative</code>。
      <br/>
      <strong>② 任何祖先有 <code>transform</code> / <code>filter</code> / <code>perspective</code> / <code>will-change</code>，<code>fixed</code> 就会"退化"成 absolute</strong>——
      参照那个祖先而不是视口。这是"用了动画库之后固定定位突然失效"的原因。
    </div>

    <pre class="code-block">{{ positionDemo }}</pre>

    <!-- ===== sticky ===== -->
    <h2 class="section-title">🧷 <code>sticky</code>：吸顶为什么常常"不生效"</h2>
    <div class="section-content">
      <p><code>position: sticky</code> 生效需要<strong>同时满足</strong>这些条件，缺一个就会退化成 <code>relative</code>：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>条件</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td>✅ 必须指定阈值</td><td>至少要写 <code>top</code> / <code>bottom</code> / <code>left</code> / <code>right</code> 之一，否则不知道该在哪儿"粘住"</td></tr>
        <tr><td>✅ 祖先链上不能有 <code>overflow: hidden/auto/scroll</code></td><td><strong>最常见的原因</strong>：某个祖先裁剪了滚动，sticky 只在那个滚动容器内生效（通常容器不滚，于是看起来"没效果"）</td></tr>
        <tr><td>✅ 父元素必须比它高</td><td>sticky 元素只能在自己的父元素范围内粘住；父元素和它一样高时没有可移动空间</td></tr>
        <tr><td>✅ 祖先不能是 <code>display: flex</code> 且让它拉伸到满高</td><td>flex 的 <code>align-items: stretch</code>（默认）会让子项高度撑满，没有滚动空间</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ stickyDemo }}</pre>

    <!-- ===== 包含块 ===== -->
    <h2 class="section-title">📐 包含块（containing block）：一切定位的参照物</h2>
    <div class="section-content">
      <p>定位的"相对"到底相对谁，规范叫<strong>包含块</strong>。规则不长，但必须记牢：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>元素的 position</th><th>包含块是</th></tr>
      </thead>
      <tbody>
        <tr><td><code>static</code> / <code>relative</code> / <code>sticky</code></td><td>最近的<strong>块级祖先</strong>的<strong>内容盒</strong>（也就是正常布局的流）</td></tr>
        <tr><td><code>absolute</code></td><td>最近的 <code>position ≠ static</code> 祖先的 <strong>padding 盒</strong>；没有则用初始包含块</td></tr>
        <tr><td><code>fixed</code></td><td>视口（除非祖先有 transform/filter/perspective/contain 等）</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 注意 absolute 参照的是 padding 盒，不是内容盒：</strong>
      所以父元素有 <code>padding: 20px</code> 时，子元素 <code>top: 0; left: 0</code>
      会落在<strong>padding 区域内侧</strong>（即 border 里面、内容区外面那一圈），
      而不是贴着 border。要贴边就把父元素的 padding 去掉。
    </div>

    <!-- ===== z-index 与层叠上下文 ===== -->
    <h2 class="section-title">🥞 z-index 与层叠上下文</h2>
    <div class="section-content">
      <p>先说三个必须记住的规则：</p>
      <p><strong>① <code>z-index</code> 只对"已定位元素"（<code>position ≠ static</code>）或 flex/grid 子项生效。</strong>
      给 <code>static</code> 元素写 <code>z-index: 9999</code> 完全无效——这是"设了不管用"的第一大原因。</p>
      <p><strong>② <code>z-index</code> 只在自己所在的层叠上下文里比较，不能跨上下文比大小。</strong>
      子元素的 <code>z-index: 9999</code> 永远超不出父元素所在的层。</p>
      <p><strong>③ 层叠上下文内部，元素按固定顺序堆叠</strong>（由低到高）：</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 500"
        role="img"
        aria-label="层叠上下文内部堆叠顺序（由低到高）：背景 / 边框 → 负 z-index → 块级盒子 → 浮动 → 行内 / z-index:auto → z-index ≥ 1"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="500" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line x1="52" :y1="stackY(0)" x2="52" :y2="stackY(stackSteps.length - 1)" stroke="#e2e8f0" stroke-width="3" />
        <g v-for="(step, i) in stackSteps" :key="step.num">
          <rect x="88" :y="stackY(i) - 31" width="832" height="62" rx="14" fill="#ffffff" stroke="#e2e8f0" stroke-width="1" />
          <rect x="88" :y="stackY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />
          <circle cx="52" :cy="stackY(i)" r="18" :fill="step.color" />
          <text x="52" :y="stackY(i)" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-size="13" font-weight="700">{{ step.num }}</text>
          <text x="112" :y="stackY(i) - 9" dominant-baseline="central" :fill="step.text" font-size="16" font-weight="700">{{ step.title }}</text>
          <text x="112" :y="stackY(i) + 14" dominant-baseline="central" fill="#475569" font-size="14">{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <h2 class="section-title">🏗️ 什么会创建层叠上下文？</h2>
    <div class="section-content">
      <p>记住这个清单，就能解释所有"z-index 失效"：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>触发条件</th><th>常见程度</th></tr>
      </thead>
      <tbody>
        <tr><td>根元素 <code>html</code></td><td>总是存在（页面的第一层）</td></tr>
        <tr><td><code>position</code> 非 static 且 <code>z-index</code> 不是 auto</td><td>⭐⭐⭐ 最常见</td></tr>
        <tr><td><code>opacity &lt; 1</code></td><td>⭐⭐⭐ 做淡入淡出动画时最容易误伤</td></tr>
        <tr><td><code>transform</code> / <code>filter</code> / <code>perspective</code> / <code>backdrop-filter</code> 非 none</td><td>⭐⭐⭐ 动画库、毛玻璃背景</td></tr>
        <tr><td><code>will-change</code> 指定了上述属性</td><td>⭐⭐ 性能优化留下的后遗症</td></tr>
        <tr><td><code>isolation: isolate</code></td><td>⭐ 专门用来手动创建（推荐！）</td></tr>
        <tr><td><code>mix-blend-mode</code> 非 normal · <code>contain: layout/paint</code> · <code>position: fixed/sticky</code></td><td>⭐</td></tr>
        <tr><td>Flex / Grid 子项且 <code>z-index</code> 不是 auto</td><td>⭐⭐</td></tr>
      </tbody>
    </table>

    <CodeRunner :initial-code="stackingSim" />

    <div class="highlight-box error">
      <strong>❌ 经典案例：模态框被"更高 z-index 的兄弟"盖住。</strong>
      你给 modal 写 <code>z-index: 9999</code>，却还是被 <code>z-index: 10</code> 的下拉菜单挡住——
      因为 modal 和那个菜单<strong>不在同一个层叠上下文里</strong>（比如 modal 在 <code>.main</code> 里，
      而 <code>.main</code> 有 <code>transform</code> 或更低层的 <code>z-index</code>）。
      <strong>模态框应该挂在 <code>body</code> 直属（用 Teleport），并且只和自己那一层比。</strong>
    </div>

    <div class="highlight-box success">
      <strong>✅ 工程实践：</strong>
      <strong>①</strong> 用一套固定的层级令牌（如 <code>--z-dropdown: 1000; --z-sticky: 1020; --z-modal: 1050; --z-toast: 1080</code>），别随手写 9999；
      <strong>②</strong> 浮层（模态/下拉/Tooltip）统一用 <code>&lt;Teleport to="body"&gt;</code> 挂到根，避免被祖先的层叠上下文困住；
      <strong>③</strong> 需要隔离时用 <code>isolation: isolate</code> 显式建上下文，而不是靠 <code>opacity</code> 之类的副作用。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 层叠顺序：纵向步骤轨道（由低到高）
const stackSteps = [
  { num: '1', title: '背景 / 边框', desc: '图层最底部', color: '#1a7fd4', text: '#125fa3' },
  { num: '2', title: '负 z-index', desc: 'z-index < 0', color: '#1a7fd4', text: '#125fa3' },
  { num: '3', title: '块级盒子', desc: '常规文档流', color: '#1a7fd4', text: '#125fa3' },
  { num: '4', title: '浮动', desc: 'float 元素', color: '#1a7fd4', text: '#125fa3' },
  { num: '5', title: '行内 / z-index: auto', desc: '行内内容与定位层', color: '#1a7fd4', text: '#125fa3' },
  { num: '6', title: 'z-index ≥ 1', desc: '最高层', color: '#1a7fd4', text: '#125fa3' },
]
const stackY = (i: number) => 60 + i * 76

const positionDemo = `<div class="card">
  <span class="badge">NEW</span>          <!-- absolute：贴到父元素右上角 -->
  <h3>产品卡片</h3>
</div>

<style>
  /* ✅ 锚点：想用 absolute 定位子元素，父元素必须是"已定位"的 */
  .card { position: relative; padding: 16px; }

  .badge {
    position: absolute;
    top: 0;
    right: 0;
    /* 参照 .card 的 padding 盒 → 正好贴右上角 */
  }
</style>

<!-- 固定导航：脱离文档流，参照视口 -->
<header class="topbar">
  <style>
    .topbar {
      position: fixed;
      inset: 0 0 auto 0;      /* top:0 right:0 bottom:auto left:0 的简写 */
      height: 56px;
      z-index: 100;
    }
    /* 因为 fixed 脱离了文档流，正文必须自己让开 */
    body { padding-top: 56px; }
  </style>
</header>

/* relative 只是"微调"：原位置仍然占着 */
.icon { position: relative; top: -2px; }        /* 视觉上抬 2px，不影响布局 */

/* 全屏遮罩：fixed + inset: 0 是最短写法 */
.overlay { position: fixed; inset: 0; background: rgb(0 0 0 / 50%); }

/* ⚠️ 陷阱：祖先有 transform，fixed 会退化成 absolute */
.animated-ancestor {
  transform: translateZ(0);      /* 或者 animation / filter / will-change */
}
.animated-ancestor .fixed-child {
  position: fixed;               /* ← 参照的不再是视口，而是 .animated-ancestor！ */
}

/* 修法：把 fixed 元素移出这个祖先（用 Teleport），或去掉祖先的 transform */`

const stickyDemo = `<!-- ✅ 吸顶表头：最经典的 sticky 用法 -->
<div class="table-wrap">
  <table>
    <thead><tr><th>姓名</th><th>分数</th></tr></thead>   <!-- sticky 加在 th 上 -->
    <tbody>…很多行…</tbody>
  </table>
</div>

<style>
  th {
    position: sticky;
    top: 0;                       /* ① 必须给阈值 */
    background: #fff;             /* ② sticky 元素默认透明，要自己加背景，否则文字会叠在一起 */
    z-index: 1;                   /* ③ 盖住下面的行 */
  }
</style>

/* ❌ 最常见的失败原因：祖先有 overflow，滚动被"截胡"了 */
.fail-1 { overflow: hidden; }      /* ← 祖先裁剪了溢出，sticky 只在它内部生效 */
.fail-2 { overflow: auto; }        /* ← 同上，若这个容器本身不滚动就完全没效果 */

/* ✅ 检查顺序：
   1. 写了 top / bottom 吗？
   2. 从 sticky 往上找，有没有祖先带 overflow: hidden/auto/scroll？
   3. 父元素是不是被 flex 的 align-items: stretch 拉满了高度？
   4. 父元素高度是不是等于 sticky 元素高度（没有可滚动空间）？ */

/* 侧边目录吸顶 */
.toc { position: sticky; top: 80px; align-self: flex-start; }
/* 注意 align-self: flex-start —— 不然在 flex 容器里会被拉伸到满高，没法粘 */`

const stackingSim = `// ===== 层叠上下文模拟：为什么 z-index: 9999 也会被盖住 =====

// 树节点：每个节点可以有 position / zIndex / opacity / transform
// inContext = 该节点是否创建了新的层叠上下文
function node(tag, style, children) {
  var n = { tag: tag, style: style || {}, children: children || [], parent: null }
  n.children.forEach(function (c) { c.parent = n })
  return n
}

function createsContext(style) {
  if (style.position && style.position !== 'static' && style.zIndex !== undefined && style.zIndex !== 'auto') return 'position+z-index'
  if (style.opacity !== undefined && style.opacity < 1) return 'opacity < 1'
  if (style.transform) return 'transform'
  if (style.filter) return 'filter'
  if (style.isolation === 'isolate') return 'isolation: isolate'
  if (style.position === 'fixed' || style.position === 'sticky') return 'position: ' + style.position
  return null
}

// 计算"根层叠上下文内的有效层号"：
// 一个元素如果创建了新上下文，它对【祖先上下文】而言只是一个整体，
// 其内部子元素的 z-index 再大也只在这个整体内部比较。
function analyze(root) {
  var results = []
  function walk(n, ctxId, depth) {
    var reason = createsContext(n.style)
    var isCtxRoot = ctxId === null || !!reason
    var myCtx = isCtxRoot ? (n.tag + '#' + results.length) : ctxId
    var z = n.style.zIndex === undefined ? 'auto' : n.style.zIndex
    var pos = n.style.position || 'static'
    results.push({
      tag: n.tag,
      position: pos,
      zIndex: z,
      depth: depth,
      contextOwner: myCtx,
      isContextRoot: !!reason,
      createdBy: reason,
      // 只有"已定位 + 有 z-index"才真正参与排序
      participates: pos !== 'static' && z !== 'auto'
    })
    n.children.forEach(function (c) { walk(c, myCtx, depth + 1) })
  }
  walk(root, null, 0)
  return results
}

// 构造一个真实项目里常见的结构：
// 页面根
//  ├─ header (z-index: 10)
//  ├─ main  (transform —— 于是它创建了层叠上下文，z-index: auto)
//  │    └─ modal (z-index: 9999)   ← 被困在 main 这个上下文里
//  └─ dropdown (z-index: 100)      ← 在根上下文里，因此盖住了整个 main
var dom = node('body', {}, [
  node('header', { position: 'fixed', top: 0, zIndex: 10 }, []),
  node('main', { transform: 'translateZ(0)' }, [
    node('section', {}, [
      node('.modal', { position: 'fixed', zIndex: 9999 }, [])
    ])
  ]),
  node('.dropdown', { position: 'absolute', zIndex: 100 }, [])
])

var rows = analyze(dom)

log('=== 树结构与层叠上下文 ===')
rows.forEach(function (r) {
  var indent = '  '.repeat(r.depth)
  log(indent + r.tag +
      (r.isContextRoot ? '   ★ 创建层叠上下文（' + r.createdBy + '）' : '') +
      '\\n' + indent + '    position=' + r.position +
      '  z-index=' + r.zIndex +
      (r.participates ? '' : '   (不参与 z-index 排序)'))
})

log('')
log('=== 在"根层叠上下文"里，真正能直接比较的只有这些 ===')
var topLevel = rows.filter(function (r) { return r.depth === 1 })
topLevel.forEach(function (r) {
  log('  ' + r.tag.padEnd(12) + ' z-index=' + String(r.zIndex).padEnd(6) +
      (r.isContextRoot ? '（它内部所有 z-index 都被"压扁"成一个整体）' : ''))
})

log('')
logSuccess('.modal 的 z-index 是 9999，但它被 main 的 transform 困在自己的上下文里，')
log('  所以在根这一层，main 整体的层级约等于 auto(0)，输给 .dropdown 的 100。')
log('  结论：z-index 只在【同一个层叠上下文】内比较，跨上下文比大小没有意义。')

log('')
log('=== 修法对比 ===')
log('  ① 把 .modal 用 Teleport 挂到 body 下 → 它就在根上下文里，9999 直接生效')
log('  ② 去掉 main 的 transform（如果只是为了性能，用 will-change 也要谨慎）')
log('  ③ 给 main 显式设一个够高的 z-index（但会连带影响它内部所有内容）')
log('  ④ 用 isolation: isolate 显式声明上下文，让"谁创建了上下文"变得可见、可维护')`
</script>
