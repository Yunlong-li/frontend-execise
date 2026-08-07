<template>
  <div>
    <h1 class="page-title">渲染流水线</h1>
    <p class="page-subtitle">从 HTML 字符串到屏幕像素 —— 浏览器的"工业流水线"</p>

    <!-- ===== 流水线全貌 ===== -->
    <h2 class="section-title">🏭 流水线六大步骤</h2>

    <div class="pipeline-flow" style="flex-direction: column; gap: 8px; align-items: stretch;">
      <div style="display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap;">
        <div class="pipeline-step highlight">① 解析 HTML</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step">② 解析 CSS</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step">③ 样式计算</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step">④ 布局</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step">⑤ 绘制</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step highlight">⑥ 合成</div>
      </div>
      <div style="text-align: center; font-size: 0.78rem; color: #6b7280; padding: 8px 0;">
        输入：HTML + CSS + JS → 输出：屏幕上的像素 🖥️
      </div>
    </div>

    <!-- ===== 步骤1: HTML → DOM ===== -->
    <h2 class="section-title">① 解析 HTML → DOM 树</h2>
    <div class="section-content">
      <p>浏览器从网络拿到 HTML 字节流后，经过<strong>分词（Tokenization）→ 构建节点 → 构建树</strong>，最终生成 DOM（Document Object Model）树。</p>
      <p>DOM 树是<strong>一棵以 document 为根节点的树结构</strong>，每个 HTML 标签对应一个 DOM 节点。</p>
    </div>

    <CodeRunner :initial-code="domExample" />

    <div class="highlight-box">
      <strong>🔑 关键特性：</strong>HTML 解析是<strong>渐进式</strong>的 —— 浏览器一边下载 HTML，一边解析，不会等全部下载完才开始。
      遇到 <code>&lt;script&gt;</code> 标签时<strong>暂停解析</strong>（除非有 async/defer），先执行 JS。
    </div>

    <!-- ===== 步骤2: CSS → CSSOM ===== -->
    <h2 class="section-title">② 解析 CSS → CSSOM 树</h2>
    <div class="section-content">
      <p>浏览器解析 CSS（包括外部样式表、<code>&lt;style&gt;</code> 标签、内联样式），构建 CSSOM（CSS Object Model）树。</p>
      <p><strong>CSS 解析是阻塞渲染的</strong>——浏览器必须等 CSSOM 构建完成才能进入下一步，否则会出现"闪烁"（无样式内容闪现，FOUC）。</p>
    </div>

    <CodeRunner :initial-code="cssomConcept" />

    <div class="highlight-box warning">
      <strong>⚠️ CSS 是"渲染阻塞资源"：</strong>浏览器会等所有 CSS 加载并解析完毕后才开始渲染。
      这也是为什么要把关键 CSS 内联在 <code>&lt;head&gt;</code> 中，而非关键 CSS 异步加载。
    </div>

    <!-- ===== 步骤3: Render Tree ===== -->
    <h2 class="section-title">③ 样式计算 → 渲染树（Render Tree）</h2>
    <div class="section-content">
      <p>浏览器将 <strong>DOM 树 + CSSOM 树</strong> 结合起来，计算出每个可见节点的<strong>最终样式（Computed Style）</strong>，生成渲染树。</p>
      <p><strong>注意：</strong><code>display: none</code> 的元素<strong>不会</strong>出现在渲染树中，但 <code>visibility: hidden</code> 会（它占位置）。</p>
    </div>

    <CodeRunner :initial-code="renderTreeDemo" />

    <!-- ===== 步骤4: Layout ===== -->
    <h2 class="section-title">④ 布局（Layout / Reflow）</h2>
    <div class="section-content">
      <p>布局阶段计算每个节点在屏幕上的<strong>精确位置和大小</strong>（几何信息）。浏览器从渲染树的根节点开始遍历，计算每个元素的盒模型。</p>
      <p>布局的结果是一个<strong>"盒模型"</strong>——每个元素都有 width、height、x、y 坐标。</p>
    </div>

    <div class="highlight-box warning">
      <strong>🔥 性能关键：</strong>布局是<strong>最昂贵的操作之一</strong>。修改一个元素的几何属性（width/height/margin/padding/top/left 等）
      会触发<strong>重排（Reflow）</strong>，可能级联影响整个页面。
    </div>

    <!-- ===== 步骤5: Paint ===== -->
    <h2 class="section-title">⑤ 绘制（Paint）</h2>
    <div class="section-content">
      <p>绘制阶段将布局结果"画"出来。浏览器遍历渲染树，调用 GPU 将每个节点绘制成像素。</p>
      <p>绘制的结果是多个<strong>图层（Layer）</strong>——浏览器会把页面分成不同的层，以便后续合成。</p>
    </div>

    <CodeRunner :initial-code="layerDemo" />

    <!-- ===== 步骤6: Composite ===== -->
    <h2 class="section-title">⑥ 合成（Composite）</h2>
    <div class="section-content">
      <p>合成阶段将多个图层<strong>合并</strong>成最终的页面画面。这是<strong>GPU 最擅长的操作</strong>，代价最低。</p>
      <p><code>transform</code> 和 <code>opacity</code> 的动画只触发合成，<strong>不触发重排或重绘</strong>，所以性能最好！</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 最佳实践：</strong>做动画时优先使用 <code>transform</code> 和 <code>opacity</code>，
      搭配 <code>will-change</code> 提示浏览器创建独立图层。避免在动画中使用 width/height/top/left 等几何属性。
    </div>

    <!-- ===== 总结流程 ===== -->
    <h2 class="section-title">📋 流水线总结</h2>
    <table class="data-table">
      <thead>
        <tr><th>步骤</th><th>输入</th><th>输出</th><th>触发修改后是否重走</th></tr>
      </thead>
      <tbody>
        <tr><td>① 解析 HTML</td><td>HTML 字节</td><td>DOM 树</td><td>—</td></tr>
        <tr><td>② 解析 CSS</td><td>CSS 字节</td><td>CSSOM 树</td><td>—</td></tr>
        <tr><td>③ 样式计算</td><td>DOM + CSSOM</td><td>Render Tree</td><td>✅ 总是</td></tr>
        <tr><td>④ 布局 Layout</td><td>Render Tree</td><td>盒模型几何信息</td><td>几何属性变化时</td></tr>
        <tr><td>⑤ 绘制 Paint</td><td>几何信息</td><td>图层位图</td><td>非几何视觉属性变化时</td></tr>
        <tr><td>⑥ 合成 Composite</td><td>图层</td><td>屏幕像素</td><td>transform/opacity 变化时</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>🧠 记忆口诀：</strong>"冬（DOM）天（CSSOM）样（样式计算）不（布局）会（绘制）冷（合成）"。"不会冷"就是改变 transform/opacity 不需要重排重绘，直接走合成！
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const domExample = `// 模拟：HTML → DOM 树的结构
// 输入 HTML：
// <html>
//   <head><title>Hello</title></head>
//   <body>
//     <div id="app">
//       <h1>标题</h1>
//       <p>段落</p>
//     </div>
//   </body>
// </html>

// 浏览器解析后生成的 DOM 树结构：
const domTree = {
  tag: 'html',
  children: [
    {
      tag: 'head',
      children: [
        { tag: 'title', text: 'Hello' }
      ]
    },
    {
      tag: 'body',
      children: [
        {
          tag: 'div',
          attrs: { id: 'app' },
          children: [
            { tag: 'h1', text: '标题' },
            { tag: 'p', text: '段落' }
          ]
        }
      ]
    }
  ]
}

log('DOM 树根节点:', domTree.tag)
log('body 的子元素数量:', domTree.children[1].children.length)
log('div 的子元素:',
  domTree.children[1].children[0].children
    .map(c => '<' + c.tag + '>')
    .join(', '))`

const cssomConcept = `// CSSOM 解析概念：
// CSS 是层叠的（Cascading），浏览器需要计算最终样式

// 假设 CSS 规则：
// .box { width: 200px; padding: 10px }
// .box.active { width: 300px }

// 浏览器解析过程：
const cssRules = [
  { selector: '.box', props: { width: '200px', padding: '10px' } },
  { selector: '.box.active', props: { width: '300px' } }
]

// 最终样式计算（Computed Style）：
function computeStyle(element, cssRules) {
  const computed = {}
  for (const rule of cssRules) {
    // 简化：匹配选择器
    if (element.matchesSelector(rule.selector)) {
      Object.assign(computed, rule.props)
    }
  }
  return computed
}

// 浏览器实际做的是：对每个 DOM 节点，
// 遍历所有 CSS 规则，计算出该节点的最终样式
// 这个过程叫 "样式计算（Style Calculation）"
// Chrome DevTools → Elements → Computed 面板可以看到结果

log('CSS 解析是渲染阻塞的 ← 关键概念')
log('浏览器必须等 CSSOM 构建完成才能继续渲染')`

const renderTreeDemo = `// 渲染树 vs DOM 树的区别：
// 渲染树只包含"可见"节点

// DOM 节点示例
const domNodes = [
  { tag: 'div', style: { display: 'block' }, visible: true },
  { tag: 'span', style: { display: 'none' }, visible: false },
  { tag: 'p', style: { visibility: 'hidden' }, visible: true },
  { tag: 'head', visible: false },   // head 不渲染
  { tag: 'script', visible: false },  // script 不渲染
]

// 渲染树过滤：
const renderTree = domNodes.filter(n => n.visible)
log('DOM 节点数:', domNodes.length)
log('渲染树节点数:', renderTree.length)
log('---')
log('display:none → 不在渲染树（不占空间）')
log('visibility:hidden → 在渲染树（占空间，只是看不见）')
log('<head>/<script> → 不在渲染树')

// 这就是为什么 display:none 会触发重排
// 而 visibility:hidden 只触发重绘！`

const layerDemo = `// 浏览器的图层（Layer）概念
// 某些元素会被提升到独立的合成层

// ✅ 会创建独立图层的 CSS 属性：
log('创建合成层的常见方式：')
log('1. 3D transform: translateZ(0)')
log('2. will-change: transform')
log('3. video / canvas / iframe 元素')
log('4. position: fixed')
log('5. overflow: scroll（某些情况）')

log('---')
log('transform 和 opacity 的动画')
log('在合成线程上执行，不占用主线程')
log('→ 即使主线程卡死，CSS 动画照样流畅！')

log('---')
log('而 width/left/top 的动画在主线程执行，')
log('→ 如果主线程忙（JS 计算），动画就会掉帧')`
</script>
