<template>
  <div>
    <h1 class="page-title">requestAnimationFrame</h1>
    <p class="page-subtitle">在浏览器下一次重绘之前执行代码 —— 动画性能优化的利器</p>

    <!-- ===== rAF 是什么 ===== -->
    <h2 class="section-title">🎬 requestAnimationFrame 是什么？</h2>
    <div class="section-content">
      <p><code>requestAnimationFrame(callback)</code>（简称 rAF）告诉浏览器：<strong>"在下一次重绘之前，执行这个回调"</strong>。</p>
      <p>它与 <code>setTimeout</code> 最大的区别是：<strong>rAF 与浏览器的刷新率同步</strong>。如果屏幕是 60Hz，rAF 每秒执行约 60 次；如果是 120Hz 屏幕，就每秒约 120 次。</p>
    </div>

    <div class="card">
      <div class="card-title">rAF vs setTimeout 做动画</div>
      <table class="data-table">
        <thead>
          <tr><th>对比维度</th><th>setTimeout / setInterval</th><th>requestAnimationFrame</th></tr>
        </thead>
        <tbody>
          <tr><td>执行频率</td><td>固定间隔（如 16.7ms）</td><td>与屏幕刷新率同步</td></tr>
          <tr><td>后台标签页</td><td>仍然执行（降频）</td><td><strong>自动暂停</strong>（省电）</td></tr>
          <tr><td>帧丢失</td><td>可能掉帧或重复帧</td><td><strong>精确对齐</strong>每帧</td></tr>
          <tr><td>性能</td><td>可能在一帧内执行多次，浪费</td><td>每帧最多一次，最优</td></tr>
          <tr><td>适用场景</td><td>定时任务、轮询</td><td><strong>动画、视觉更新</strong></td></tr>
        </tbody>
      </table>
    </div>

    <!-- ===== rAF 位置 ===== -->
    <h2 class="section-title">📍 rAF 在事件循环中的位置</h2>
    <div class="section-content">
      <p>rAF 回调在事件循环中的执行时机非常特殊：</p>
    </div>

    <div class="card">
      <pre style="font-size: 0.82rem; line-height: 2;">事件循环的一次迭代：

1. 从 Task 队列取<strong>一个 Task</strong>执行
2. 清空<strong>所有 Microtask</strong>
3. 执行<strong>rAF 回调</strong>（所有通过 rAF 注册的回调）
4. 判断是否需要渲染
   如果需要 → 执行渲染流水线（Style → Layout → Paint → Composite）
5. 取下一个 Task，回到步骤 1</pre>
    </div>

    <div class="highlight-box">
      <strong>🔑 关键点：</strong>rAF 在 <strong>Microtask 之后、渲染之前</strong>执行。这确保了你在 rAF 中对 DOM 的修改
      会在<strong>同一帧的渲染</strong>中得到反映，而不是延迟到下一帧。
    </div>

    <!-- ===== rAF 使用示例 ===== -->
    <h2 class="section-title">🎮 rAF 基本用法</h2>

    <CodeRunner :initial-code="rAFBasic" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">使用 rAF 做平滑动画</h3>
    <CodeRunner :initial-code="rAFAnimation" />

    <!-- ===== rAF 取消 ===== -->
    <h2 class="section-title">🛑 取消 rAF</h2>
    <div class="section-content">
      <p><code>requestAnimationFrame</code> 返回一个 ID，可以用 <code>cancelAnimationFrame(id)</code> 取消。和 setTimeout/clearTimeout 的模式一样。</p>
    </div>

    <CodeRunner :initial-code="cancelRAF" />

    <!-- ===== rAF 与事件循环的交互 ===== -->
    <h2 class="section-title">⚡ rAF + Task + Microtask 混合面试题</h2>
    <div class="section-content">
      <p>这是更进阶的面试题型，结合了 rAF 的执行时机。</p>
    </div>

    <CodeRunner :initial-code="rAFInterview" />

    <!-- ===== requestIdleCallback ===== -->
    <h2 class="section-title">💤 requestIdleCallback — 浏览器空闲时执行</h2>
    <div class="section-content">
      <p><code>requestIdleCallback(callback, options)</code> 在浏览器<strong>空闲</strong>时执行回调——即在一帧结束、下一帧开始之前的空闲时间内。</p>
    </div>

    <CodeRunner :initial-code="idleCallback" />

    <div class="highlight-box">
      <strong>📊 一帧的时间分配（~16.7ms @ 60fps）：</strong><br/>
      🟦 Task 执行 ~ 5-8ms<br/>
      🟩 Microtask ~ &lt;1ms<br/>
      🟨 rAF 回调 ~ 2-3ms<br/>
      🟥 渲染（Layout + Paint + Composite）~ 3-5ms<br/>
      ⬜ <strong>空闲时间 ~ 剩余 ms</strong> ← requestIdleCallback 在这里执行！
    </div>

    <!-- ===== 使用场景总结 ===== -->
    <h2 class="section-title">📋 使用场景速查</h2>
    <table class="data-table">
      <thead>
        <tr><th>需求</th><th>用什么</th><th>原因</th></tr>
      </thead>
      <tbody>
        <tr><td>做平滑动画</td><td><strong>rAF</strong></td><td>与屏幕刷新率同步，不掉帧</td></tr>
        <tr><td>监听 DOM 变化</td><td><strong>MutationObserver</strong></td><td>批量处理同次修改，Microtask 执行</td></tr>
        <tr><td>尽快异步执行</td><td><strong>queueMicrotask</strong> / <strong>Promise.then</strong></td><td>在当前 Task 结束后立即执行</td></tr>
        <tr><td>延迟执行（非紧急）</td><td><strong>setTimeout</strong></td><td>放入 Task 队列，等前面的任务执行完</td></tr>
        <tr><td>空闲时执行（非紧急）</td><td><strong>requestIdleCallback</strong></td><td>不在关键路径上，不阻塞交互</td></tr>
        <tr><td>轮询 / 定时任务</td><td><strong>setInterval</strong></td><td>固定间隔执行（注意可能累积）</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>"动画用 rAF，空闲用 rIC，DOM 变化 MO，紧急微任务，不急 setTimeout。"
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const rAFBasic = `// 🎬 requestAnimationFrame 基本用法

let frameCount = 0

function animate(timestamp) {
  frameCount++
  log('第 ' + frameCount + ' 帧, timestamp: ' + timestamp.toFixed(0) + 'ms')
  // highResTimeStamp 是 DOMHighResTimeStamp
  // 表示 callbacks 被触发时的时间（相对于页面加载）

  if (frameCount < 3) {
    // 注册下一帧的回调
    requestAnimationFrame(animate)
  } else {
    log('✅ 动画完成！（在实际浏览器中会持续运行）')
  }
}

log('开始动画循环...')
requestAnimationFrame(animate)
log('这行先于动画回调执行（rAF 是异步的）')
log('')

// 注意：
// 1. rAF 回调接收一个时间戳参数（DOMHighResTimeStamp）
// 2. 时间戳精确到微秒（5µs）
// 3. 多个 rAF 回调在同一个渲染帧中执行
//    它们收到的时间戳是相同的
// 4. timestamp 是相对于页面 navigationStart 的时间`

const rAFAnimation = `// 🎨 使用 rAF 做平滑动画（概念演示）

// 实际在浏览器中运行的代码模式：
log('// 动画模板代码：')

const animationCode = \`
let start = null
const duration = 1000  // 动画持续 1 秒

function step(timestamp) {
  if (!start) start = timestamp

  // 计算进度（0 → 1）
  const progress = (timestamp - start) / duration

  if (progress < 1) {
    // 更新动画
    // element.style.transform =
    //   'translateX(' + (progress * 200) + 'px)'
    requestAnimationFrame(step)
  } else {
    // 动画完成
    // element.style.transform = 'translateX(200px)'
  }
}

requestAnimationFrame(step)
\`

log(animationCode)
log('')
log('✅ 为什么用 rAF 而不是 setTimeout？')
log('1. rAF 与屏幕刷新同步（60Hz → 每16.7ms执行一次）')
log('2. setTimeout(min 4ms) 可能一帧执行多次或掉帧')
log('3. rAF 在后台标签页自动暂停（省电省CPU）')
log('4. 多个 rAF 回调合并到同一帧执行')`

const cancelRAF = `// 🛑 取消 rAF 回调

log('启动动画...')

const id = requestAnimationFrame(function callback() {
  log('这一帧不会被执行')
})

log('取消动画（id:', id, '）')
cancelAnimationFrame(id)

log('动画已取消')
log('')
log('// 实际使用模式：')
const cancelPattern = \`
let rafId

function startAnimation() {
  function animate() {
    // 更新动画...
    rafId = requestAnimationFrame(animate)
  }
  rafId = requestAnimationFrame(animate)
}

function stopAnimation() {
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

// 页面隐藏时停止动画
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopAnimation()
  else startAnimation()
})
\`
log(cancelPattern)`

const rAFInterview = `// ⚡ rAF + Task + Microtask 面试题

log('=== 开始 ===')

setTimeout(() => {
  log('1. setTimeout（Task）')
}, 0)

Promise.resolve().then(() => {
  log('2. Promise.then（Microtask）')
})

requestAnimationFrame(() => {
  log('3. rAF 回调')
})

log('4. 同步代码结束')

// 在实际浏览器中的执行顺序：
// 4 → 2 → 3 → 1
//
// 📋 逐步分析：
// ① 同步代码：输出 4
// ② 清空 Microtask → 输出 2
// ③ 执行 rAF 回调 → 输出 3
// ④ （可能在此时渲染）
// ⑤ 取下一个 Task → 输出 1
//
// 💡 注意：rAF 在渲染之前执行！
// 这保证了你在 rAF 中做的 DOM 修改
// 会在同一次渲染中反映出来

log('')
log('📌 rAF 的精确位置：')
log('Microtask 清空 → rAF 回调 → 渲染 → 下一个 Task')
log('')
log('这就是为什么做动画要放在 rAF 中：')
log('1. 你在 Microtask 后、渲染前修改 DOM')
log('2. 浏览器在同一帧的渲染中应用你的修改')
log('3. 用户看到的是流畅的动画，而不是跳帧')`

const idleCallback = `// 💤 requestIdleCallback — 浏览器空闲时执行

log('requestIdleCallback 的概念演示：')

// 在真实浏览器中：
// requestIdleCallback((deadline) => {
//   // deadline.timeRemaining() 返回剩余空闲时间
//   // deadline.didTimeout 是否因为超时而执行
//
//   while (deadline.timeRemaining() > 0 && tasks.length > 0) {
//     const task = tasks.shift()
//     processTask(task)
//   }
//
//   // 如果还有任务，注册下一个空闲回调
//   if (tasks.length > 0) {
//     requestIdleCallback(processIdle)
//   }
// }, { timeout: 1000 }) // 最多等 1 秒必须执行

log('📌 requestIdleCallback 的使用场景：')
log('1. 数据上报 / 埋点分析')
log('2. 预加载非关键资源')
log('3. 预渲染隐藏的内容')
log('4. 日志处理、缓存清理')

log('')
log('📌 和 rAF 的区别：')
log('rAF:         每帧渲染前执行（高优先级）')
log('rIC:         每帧渲染后、有空闲才执行（低优先级）')
log('')
log('📌 React 的 Scheduler 调度器')
log('就使用了类似 requestIdleCallback 的机制')
log('来调度组件的更新优先级')
log('（但 React 有自己的实现，因为 rIC 有兼容性问题）')

log('')
log('💡 时间切片示例：')
const timeSliceCode = \`
function processLargeList(items) {
  let i = 0

  function processChunk(deadline) {
    // 在剩余空闲时间内尽可能多地处理
    while (i < items.length && deadline.timeRemaining() > 0) {
      processItem(items[i])
      i++
    }

    if (i < items.length) {
      // 还有剩余，等下一个空闲时段
      requestIdleCallback(processChunk)
    }
  }

  requestIdleCallback(processChunk)
}
\`
log(timeSliceCode)`
</script>
