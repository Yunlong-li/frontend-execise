<template>
  <div>
    <h1 class="page-title">重排 重绘 合成</h1>
    <p class="page-subtitle">三种视觉更新的代价天差地别 —— 知道区别才能写出高性能页面</p>

    <!-- ===== 三种更新 ===== -->
    <h2 class="section-title">📐 三种视觉更新</h2>
    <div class="section-content">
      <p>当你用 JS 修改了页面元素的样式，浏览器需要更新画面。但<strong>不同的属性修改，触发的更新流程完全不同</strong>：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>类型</th><th>触发操作</th><th>受影响阶段</th><th>代价</th><th>典型属性</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>重排 Reflow</strong></td>
          <td>修改几何属性</td>
          <td>样式 → Layout → Paint → Composite</td>
          <td>🔴 极高</td>
          <td>width, height, margin, padding, top, left, font-size...</td>
        </tr>
        <tr>
          <td><strong>重绘 Repaint</strong></td>
          <td>修改视觉属性</td>
          <td>样式 → Paint → Composite</td>
          <td>🟡 中等</td>
          <td>color, background, border-color, box-shadow, visibility...</td>
        </tr>
        <tr>
          <td><strong>合成 Composite</strong></td>
          <td>修改合成属性</td>
          <td>只 Composite</td>
          <td>🟢 极低</td>
          <td>transform, opacity</td>
        </tr>
      </tbody>
    </table>

    <!-- ===== 三种更新示意图 ===== -->
    <div class="section-content" style="margin-top: 16px;">
      <p><strong>三种更新的流程对比：</strong></p>
    </div>

    <div class="card" style="margin-bottom: 12px;">
      <div class="card-title" style="color: #dc2626;">🔴 重排（Reflow）— 最贵，全流程重走</div>
      <div class="pipeline-flow">
        <div class="pipeline-step highlight">JS</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step highlight">Style</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step highlight" style="border-color: #dc2626; background: rgba(220,38,38,0.06); color: #dc2626;">Layout ⚠️</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step">Paint</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step">Composite</div>
      </div>
    </div>

    <div class="card" style="margin-bottom: 12px;">
      <div class="card-title" style="color: #d97706;">🟡 重绘（Repaint）— 不重新布局，只重画</div>
      <div class="pipeline-flow">
        <div class="pipeline-step highlight">JS</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step highlight">Style</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step" style="opacity: 0.3;">Layout ✓</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step highlight" style="border-color: #d97706; background: rgba(217,119,6,0.06); color: #d97706;">Paint ⚠️</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step">Composite</div>
      </div>
    </div>

    <div class="card" style="margin-bottom: 12px;">
      <div class="card-title" style="color: #16a34a;">🟢 合成（Composite）— 最便宜，GPU 搞定</div>
      <div class="pipeline-flow">
        <div class="pipeline-step highlight">JS</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step highlight">Style</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step" style="opacity: 0.3;">Layout ✓</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step" style="opacity: 0.3;">Paint ✓</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step highlight" style="border-color: #16a34a; background: rgba(22,163,74,0.06); color: #16a34a;">Composite ⚡</div>
      </div>
    </div>

    <!-- ===== 触发条件 ===== -->
    <h2 class="section-title">🔍 哪些操作会触发重排？</h2>
    <div class="section-content">
      <p>任何改变元素<strong>几何信息</strong>（位置、大小）的操作都会触发重排：</p>
    </div>

    <CodeRunner :initial-code="reflowDemo" />

    <div class="highlight-box warning">
      <strong>⚠️ 强制同步布局（Forced Synchronous Layout）：</strong>如果你在修改样式后<strong>立即读取布局属性</strong>，
      浏览器必须<strong>同步地</strong>执行一次重排才能返回正确的值。这在循环中做会严重影响性能！
    </div>

    <CodeRunner :initial-code="forcedLayout" />

    <!-- ===== 优化策略 ===== -->
    <h2 class="section-title">🚀 优化策略 —— 如何减少重排重绘</h2>

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">策略 1：批量修改样式</h3>
    <div class="section-content">
      <p>不要一个一个改，用 <code>classList</code> 或 <code>cssText</code> 一次性修改。</p>
    </div>

    <CodeRunner :initial-code="batchStrategy" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">策略 2：读写分离</h3>
    <div class="section-content">
      <p>先批量<strong>读</strong>（读取布局信息），再批量<strong>写</strong>（修改样式），避免在读写之间反复切换。</p>
    </div>

    <CodeRunner :initial-code="readWriteSeparation" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">策略 3：离线操作 DOM</h3>
    <div class="section-content">
      <p>使用 <code>DocumentFragment</code> 或<strong>先把元素从 DOM 中移除</strong>（display: none），修改完再放回去。</p>
    </div>

    <CodeRunner :initial-code="offlineDom" />

    <!-- ===== will-change & contain ===== -->
    <h2 class="section-title">🎨 will-change — 提示浏览器"我要变了"</h2>
    <div class="section-content">
      <p><code>will-change</code> 属性告诉浏览器某个元素即将发生变化，浏览器可以<strong>提前创建独立的合成层</strong>，减少后续变化时的开销。</p>
    </div>

    <CodeRunner :initial-code="willChangeDemo" />

    <div class="highlight-box warning">
      <strong>⚠️ 不要滥用 will-change：</strong>每个合成层都消耗 GPU 内存。应该在动画<strong>开始前</strong>添加，<strong>结束后移除</strong>。
      另外，合成层太多会导致<strong>"层爆炸"</strong>，合成线程反而会变慢。
    </div>

    <!-- ===== 总结 ===== -->
    <h2 class="section-title">📋 性能优化速查表</h2>
    <table class="data-table">
      <thead>
        <tr><th>避免的属性（触发重排）</th><th>推荐的替代</th></tr>
      </thead>
      <tbody>
        <tr><td>width / height 变化</td><td>transform: scale()</td></tr>
        <tr><td>top / left / right / bottom</td><td>transform: translate()</td></tr>
        <tr><td>visibility（配合动画）</td><td>opacity</td></tr>
        <tr><td>box-shadow 变化</td><td>尽量用 opacity 模拟</td></tr>
        <tr><td>多个元素独立变化</td><td>各自提升为独立合成层</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>动画三件套 — transform + opacity + will-change。width/height/top/left 是性能杀手。
      面试必问："哪些属性只触发合成？" 答：transform 和 opacity。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const reflowDemo = `// 🔴 触发重排（Reflow）的操作：
const reflowTriggers = [
  '修改 width / height',
  '修改 margin / padding',
  '修改 border 宽度',
  '修改 top / left / right / bottom',
  '修改 font-size',
  '修改 display（none ↔ block）',
  '修改 position',
  '读取 offsetWidth / offsetHeight / scrollTop',
  '读取 getComputedStyle()',
  '读取 getBoundingClientRect()',
  '改变窗口大小（resize）',
  '修改字体',
  '添加/删除 DOM 节点',
]

log('触发重排的常见操作（部分）：')
for (const t of reflowTriggers) {
  log('  • ' + t)
}

log('---')
log('📌 核心规则：')
log('任何修改或读取元素几何信息')
log('都可能触发重排！')`

const forcedLayout = `// ⚠️ 强制同步布局 — 性能反模式！

// ❌ 坏写法：在循环中读-写-读-写
function badResize(elements) {
  for (const el of elements) {
    const w = el.offsetWidth  // 读（强制布局）
    el.style.width = w + 10 + 'px'  // 写（使布局失效）
    // 下一次循环读到的是刚触发的重排后的值！
    // 每次循环都在触发重排！💀
  }
}

// ✅ 好写法：先全部读，再全部写
function goodResize(elements) {
  // 第一阶段：批量读取
  const widths = elements.map(el => el.offsetWidth)

  // 第二阶段：批量写入
  elements.forEach((el, i) => {
    el.style.width = widths[i] + 10 + 'px'
  })
  // 只触发一次重排！
}

log('💡 读写分离 = 快读 + 快写')
log('FastDOM 库就是基于这个原理：')
log('把所有读操作放到一帧，写操作放到下一帧')
log('每秒 60 帧，用户感知不到延迟')`

const batchStrategy = `// ✅ 策略 1：批量修改样式

// ❌ 坏写法：逐个修改（触发多次重排）
// element.style.width = '100px'
// element.style.height = '100px'
// element.style.margin = '10px'

// ✅ 好写法 1：用 cssText
// element.style.cssText = 'width:100px; height:100px; margin:10px'

// ✅ 好写法 2：用 class
// element.className = 'new-style'

// ✅ 好写法 3：用 classList
// element.classList.add('active')

log('三种批量修改方式：')
log('1. element.style.cssText = "..."')
log('2. element.className = "new-class"')
log('3. element.classList.add("new-class")')
log('')
log('💡 原理：浏览器的渲染是异步批处理的')
log('在同一个 task 中修改多个样式，')
log('浏览器会在下一次渲染时一次性处理')`

const readWriteSeparation = `// ✅ 策略 2：读写分离

// ❌ 坏写法：读-写混合
function badLayout() {
  const h1 = div1.offsetHeight  // 读
  div1.style.height = h1 + 10 + 'px'  // 写

  const h2 = div2.offsetHeight  // 读（触发了重排！）
  div2.style.height = h2 + 10 + 'px'  // 写

  // 触发了 2 次重排
}

// ✅ 好写法：先全读，再全写
function goodLayout() {
  // 全部读取
  const h1 = div1.offsetHeight
  const h2 = div2.offsetHeight

  // 全部写入
  div1.style.height = h1 + 10 + 'px'
  div2.style.height = h2 + 10 + 'px'

  // 只触发了 1 次重排！
}

log('📏 读写分离原则：')
log('读 → 读 → 读 → ... → 写 → 写 → 写')
log('不要：读 → 写 → 读 → 写 → 读 → 写')

log('')
log('📌 requestAnimationFrame 天然帮你做读写分离：')
log('rAF 回调中读取 → 计算 → 写入')
log('浏览器收集所有变更，在下一帧统一渲染')`

const offlineDom = `// ✅ 策略 3：离线操作 DOM

// 方法 1：用 DocumentFragment
function buildList(items) {
  const fragment = document.createDocumentFragment()
  for (const item of items) {
    const li = document.createElement('li')
    li.textContent = item
    fragment.appendChild(li)  // 不会触发重排！
  }
  document.getElementById('list').appendChild(fragment)
  // 一次性插入，只触发 1 次重排
}

// 方法 2：display:none 离线
function batchUpdate(el) {
  el.style.display = 'none'   // 移出渲染树
  // 现在随便改，都不会触发重排
  el.style.width = '200px'
  el.style.height = '100px'
  el.style.margin = '20px'
  // ... 做 100 次修改
  el.style.display = 'block'  // 恢复，只触发 1 次重排
}

// 方法 3：克隆节点
function cloneUpdate(el) {
  const clone = el.cloneNode(true)
  // 修改 clone（不在 DOM 中，不触发重排）
  clone.style.width = '200px'
  // ...
  el.parentNode.replaceChild(clone, el)
}

log('三种离线 DOM 技巧：')
log('1. DocumentFragment')
log('2. display:none → 修改 → display:block')
log('3. cloneNode → 修改 → replaceChild')`

const willChangeDemo = `// will-change 的正确用法

// ✅ 动画开始前设置
function startAnimation(el) {
  el.style.willChange = 'transform'
  // 浏览器为 el 创建独立的合成层
  el.classList.add('animate')

  // 动画结束后移除
  el.addEventListener('transitionend', () => {
    el.style.willChange = 'auto'
    // 释放 GPU 内存
  }, { once: true })
}

log('will-change 最佳实践：')
log('1. 不要给所有元素都加 will-change')
log('2. 在变化之前添加，结束之后移除')
log('3. 每个合成层占用 GPU 内存（有限！）')
log('4. 层太多会导致"层爆炸"')

log('')
log('📌 创建合成层的常用方式：')
log('• will-change: transform')
log('• transform: translateZ(0)（Hack）')
log('• will-change: opacity')
log('• will-change: filter')
log('• 3D transform（如 rotate3d）')
log('• <video> / <canvas> 元素')

log('')
log('🔍 在 DevTools 中查看合成层：')
log('DevTools → 更多工具 → Layers')
log('可以看到每个层的内存占用')
log('也可以看到"层爆炸"的问题')
log('→ Layers 面板：chrome://inspect/#layers')`
</script>
