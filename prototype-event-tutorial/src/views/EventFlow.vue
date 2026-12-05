<template>
  <div>
    <h1 class="page-title">事件冒泡与捕获</h1>
    <p class="page-subtitle">理解 DOM 事件的三阶段模型：捕获 → 目标 → 冒泡，以及 <code>target</code> / <code>currentTarget</code> / <code>stopPropagation</code> 的区别</p>

    <h2 class="section-title">📦 事件三阶段模型</h2>
    <div class="section-content">
      <p>当一个 DOM 事件触发时，它会经历<strong>三个阶段</strong>：</p>
    </div>
    <div class="state-diagram">
      <svg
        viewBox="0 0 960 300"
        role="img"
        aria-label="事件三阶段模型：捕获阶段从 window 到 target，目标阶段事件到达目标元素，冒泡阶段从 target 回到 window"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="300" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="phaseY(0)"
          x2="52"
          :y2="phaseY(phaseSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in phaseSteps" :key="step.num">
          <rect
            x="88"
            :y="phaseY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="phaseY(i) - 31" width="6" height="62" rx="3" fill="#6366f1" />
          <circle cx="52" :cy="phaseY(i)" r="18" fill="#6366f1" />
          <text
            x="52"
            :y="phaseY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="phaseY(i) - 9"
            dominant-baseline="central"
            fill="#4338ca"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="phaseY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>
    <CodeRunner :initial-code="threePhases" />

    <h2 class="section-title">🛠️ <code>addEventListener</code> 的第三个参数</h2>
    <div class="section-content">
      <p>第三个参数可以是布尔值 <code>useCapture</code>，也可以是一个 <code>options</code> 对象：</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>选项</th><th>类型</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td><code>capture</code></td><td>boolean</td><td>是否在捕获阶段触发（默认 false，即冒泡阶段触发）</td></tr>
        <tr><td><code>once</code></td><td>boolean</td><td>触发一次后自动移除监听器</td></tr>
        <tr><td><code>passive</code></td><td>boolean</td><td>永远不会调用 preventDefault()（用于滚动性能优化）</td></tr>
        <tr><td><code>signal</code></td><td>AbortSignal</td><td>通过 AbortController 移除监听器</td></tr>
      </tbody>
    </table>
    <CodeRunner :initial-code="addEventListenerOptions" />

    <h2 class="section-title">🎯 <code>event.target</code> vs <code>event.currentTarget</code></h2>
    <div class="section-content">
      <p>这是事件机制中<strong>最核心的区分</strong>，面试必考：</p>
    </div>
    <div class="grid-2">
      <div class="highlight-box warning">
        <strong>event.target</strong><br />
        触发事件的<strong>源头元素</strong>（用户实际点击的那个）<br />
        在整个事件流中<strong>始终不变</strong>
      </div>
      <div class="highlight-box">
        <strong>event.currentTarget</strong><br />
        当前事件处理器<strong>绑定的元素</strong><br />
        在事件流中<strong>等于 this</strong><br />
        随事件传播而变化
      </div>
    </div>
    <CodeRunner :initial-code="targetVsCurrentTarget" />

    <h2 class="section-title">🛑 阻止事件传播</h2>
    <div class="section-content">
      <p>三个容易混淆的方法：</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>方法</th><th>作用</th><th>冒泡</th><th>当前元素其他监听器</th></tr>
      </thead>
      <tbody>
        <tr><td><code>stopPropagation()</code></td><td>阻止事件继续传播</td><td>❌ 阻止</td><td>✅ 仍会触发</td></tr>
        <tr><td><code>stopImmediatePropagation()</code></td><td>阻止传播 + 阻止同级监听器</td><td>❌ 阻止</td><td>❌ 阻止</td></tr>
        <tr><td><code>preventDefault()</code></td><td>阻止默认行为</td><td>✅ 不阻止</td><td>✅ 不阻止</td></tr>
      </tbody>
    </table>
    <CodeRunner :initial-code="stopPropagation" />

    <h2 class="section-title">⚠️ <code>preventDefault</code> vs <code>stopPropagation</code></h2>
    <div class="section-content">
      <p>这两个经常被混淆，但它们<strong>完全独立</strong>：</p>
    </div>
    <div class="grid-2">
      <div class="highlight-box error">
        <strong>preventDefault()</strong><br />
        阻止浏览器的<strong>默认行为</strong><br />
        如：链接跳转、表单提交、复选框勾选<br />
        <strong>不影响事件传播</strong>
      </div>
      <div class="highlight-box warning">
        <strong>stopPropagation()</strong><br />
        阻止事件<strong>继续传播</strong><br />
        不影响默认行为<br />
        <strong>不影响当前元素的其他监听器</strong>
      </div>
    </div>
    <CodeRunner :initial-code="preventDefaultVsStop" />

    <h2 class="section-title">📋 小结</h2>
    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong><br />
      事件传播三阶段，捕获目标后冒泡；<br />
      target 是源头永不变，currentTarget 当前绑定找；<br />
      stop 阻断传播链，prevent 只挡默认跑。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 事件三阶段 SVG：纵向步骤轨道
const phaseSteps = [
  { num: '1', title: '捕获阶段', desc: 'window → ... → target：事件从祖先向下传递' },
  { num: '2', title: '目标阶段', desc: '事件到达 target，触发绑定在目标上的监听器' },
  { num: '3', title: '冒泡阶段', desc: 'target → ... → window：事件逐层向上传播' },
]

const phaseY = (i: number) => 60 + i * 76

const threePhases = `// 📦 事件三阶段模型演示
// DOM 结构：outer > middle > inner
// 我们用代码模拟三层嵌套结构的监听

// 创建三层嵌套的模拟结构
const outer = { name: 'outer (祖先)' }
const middle = { name: 'middle (父)' }
const inner = { name: 'inner (目标)' }

// 模拟事件传播路径
function simulateEvent(target) {
  const path = [target, middle, outer]
  log('=== 捕获阶段（从外到内）===')
  // 实际是从 window 一层层向下，这里简化为反向遍历
  for (let i = path.length - 1; i >= 0; i--) {
    log('  捕获 @ ' + path[i].name)
  }

  log('=== 目标阶段 ===')
  log('  到达目标 @ ' + target.name)

  log('=== 冒泡阶段（从内到外）===')
  for (let i = 0; i < path.length; i++) {
    log('  冒泡 @ ' + path[i].name)
  }
}

simulateEvent(inner)

// 📌 默认情况下，addEventListener 在冒泡阶段触发
// element.addEventListener('click', handler)        // 默认冒泡阶段
// element.addEventListener('click', handler, true)   // 捕获阶段
// element.addEventListener('click', handler, { capture: true }) // 捕获阶段
`

const addEventListenerOptions = `// 🛠️ addEventListener 第三个参数的各种用法

// 1. once: true — 触发一次后自动移除
let count1 = 0
const emitter1 = {
  _listeners: [],
  addEventListener(_, fn, opts) { this._listeners.push({ fn, opts }) },
  emit() {
    this._listeners = this._listeners.filter(l => {
      l.fn()
      return !l.opts?.once  // once: true 的会被移除
    })
  }
}

emitter1.addEventListener('click', () => { count1++; log('第' + count1 + '次点击') }, { once: true })
emitter1.addEventListener('click', () => { log('这个没有 once，每次都会触发') })

log('第1次 emit:')
emitter1.emit()
log('第2次 emit (once 的不会再触发):')
emitter1.emit()

// 2. passive: true — 表示不会调用 preventDefault()
// 用于滚动事件优化，浏览器可以立即滚动而不用等 JS 执行完
log('---')
log('passive: true 常用于 scroll / touchstart / wheel 事件')
log('让浏览器可以立即开始滚动，不用等待 JS 执行')
`

const targetVsCurrentTarget = `// 🎯 event.target vs event.currentTarget
// DOM: #grandpa > #parent > #child
// 假设点击了最内层的 #child

const event = {
  type: 'click',
  target: { id: 'child' }, // 实际点击的元素 — 始终不变
  currentTarget: null,     // 当前处理函数绑定的元素 — 随传播变化
  eventPhase: 0
}

function handleClick(phase, boundTo) {
  event.currentTarget = boundTo
  event.eventPhase = phase
  log(phase + ' @ ' + boundTo.id +
      ' | target=' + event.target.id +
      ' | currentTarget=' + event.currentTarget.id)
}

// 模拟：监听器分别绑在 grandpa、parent、child 上
log('=== 捕获阶段（grandpa 和 parent 设置了 capture: true）===')
handleClick('捕获', { id: 'grandpa' })  // target=child, currentTarget=grandpa
handleClick('捕获', { id: 'parent' })   // target=child, currentTarget=parent

log('=== 目标阶段（child 上触发）===')
handleClick('目标', { id: 'child' })    // target=child, currentTarget=child ← 两者相同！

log('=== 冒泡阶段 ===')
handleClick('冒泡', { id: 'parent' })   // target=child, currentTarget=parent
handleClick('冒泡', { id: 'grandpa' })  // target=child, currentTarget=grandpa

log('---')
log('📌 关键：target 始终指向 child（源头），currentTarget 指向当前处理函数绑定的元素')
`

const stopPropagation = `// 🛑 stopPropagation vs stopImmediatePropagation
// 模拟事件传播系统
class MockEvent {
  constructor(type) {
    this.type = type
    this.propagationStopped = false
    this.immediateStopped = false
  }
  stopPropagation() {
    this.propagationStopped = true
    log('  ⛔ stopPropagation() 被调用 — 阻止继续传播')
  }
  stopImmediatePropagation() {
    this.immediateStopped = true
    this.propagationStopped = true
    log('  ⛔ stopImmediatePropagation() 被调用 — 阻止传播 + 同级监听器')
  }
}

// 模拟元素上的多个监听器
function runHandlers(elementName, shouldStopImmediate) {
  log('处理 ' + elementName + ' 上的监听器:')
  const evt = new MockEvent('click')

  const handlers = [
    { name: '监听器1', fn: (e) => log('  ✓ 监听器1 触发') },
    { name: '监听器2-阻断', fn: (e) => { log('  ✓ 监听器2 触发');
      shouldStopImmediate ? e.stopImmediatePropagation() : e.stopPropagation() } },
    { name: '监听器3', fn: (e) => log('  ✓ 监听器3 触发') }
  ]

  for (const h of handlers) {
    if (evt.immediateStopped) {
      log('  ✗ ' + h.name + ' 被 stopImmediatePropagation 跳过了')
      continue
    }
    h.fn(evt)
  }
  return evt
}

log('--- 场景1：stopPropagation ---')
const e1 = runHandlers('parent', false)
log('继续传播?', !e1.propagationStopped ? '✅ 是' : '❌ 否（被阻止）')
log('监听器3 触发了? ✅ 是（stopPropagation 不阻止同级）')

log('')
log('--- 场景2：stopImmediatePropagation ---')
const e2 = runHandlers('parent', true)
log('监听器3 触发了? ❌ 否（被 stopImmediatePropagation 跳过）')
`

const preventDefaultVsStop = `// ⚠️ preventDefault vs stopPropagation — 完全不同的职责
log('preventDefault(): 阻止浏览器默认行为')
log('  • <a> 链接跳转')
log('  • <form> 表单提交')
log('  • <input type="checkbox"> 勾选')
log('  • 鼠标拖拽选中文字')
log('  • 不影响事件传播！')
log('')
log('stopPropagation(): 阻止事件传播')
log('  • 阻止事件向上冒泡或向下捕获')
log('  • 不影响浏览器默认行为！')
log('  • 不影响当前元素的其他监听器！')
log('')
log('---')
log('📌 经典面试题：如何既阻止默认行为又阻止冒泡？')
log('  event.preventDefault()')
log('  event.stopPropagation()')
log('  两个都要调用，它们是独立的！')
log('')
log('📌 passive: true 的事件处理器中调用 preventDefault() 会被忽略')
log('  （这正是 passive 的用途 — 告诉浏览器"我不会阻止默认行为"）')
`
</script>
