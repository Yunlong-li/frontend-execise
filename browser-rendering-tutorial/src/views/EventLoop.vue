<template>
  <div>
    <h1 class="page-title">事件循环 Event Loop</h1>
    <p class="page-subtitle">JavaScript 是单线程的，但它能异步处理 —— 事件循环就是幕后的调度大师</p>

    <!-- ===== 为什么需要事件循环 ===== -->
    <h2 class="section-title">🤔 为什么 JS 是单线程的？</h2>
    <div class="section-content">
      <p>JavaScript 最初被设计为<strong>浏览器的脚本语言</strong>，主要用途是操作 DOM、响应用户交互。</p>
      <p>如果 JS 是多线程的，两个线程同时修改同一个 DOM 元素，浏览器该听谁的？为了避免<strong>竞态条件（Race Condition）</strong>带来的复杂性，JS 被设计成<strong>单线程</strong>。</p>
      <p>但单线程意味着<strong>一个任务卡住了，后面的所有任务都要等</strong>。所以浏览器提供了 Web API（setTimeout、fetch、DOM 事件等），这些 API 在<strong>其他线程</strong>中执行，通过<strong>事件循环</strong>将回调送回主线程。</p>
    </div>

    <div class="highlight-box">
      <strong>🔑 核心认知：</strong>JS 引擎本身（Call Stack）是单线程的，但<strong>浏览器是多线程的</strong>。
      定时器、网络请求、DOM 事件都在浏览器提供的其他线程中处理，
      处理完毕后将<strong>回调</strong>放入任务队列，等待主线程空闲时执行。
    </div>

    <!-- ===== 事件循环全景 ===== -->
    <h2 class="section-title">🔄 事件循环的三要素</h2>

    <div class="card">
      <div class="card-title">1. 调用栈（Call Stack）</div>
      <div class="section-content" style="margin-bottom: 0;">
        <p>JS 引擎执行代码的地方。函数调用会<strong>压栈</strong>，返回会<strong>出栈</strong>。栈为空时，事件循环才会从队列中取任务。</p>
      </div>
    </div>

    <div class="card">
      <div class="card-title">2. 任务队列（Task Queues）</div>
      <div class="section-content" style="margin-bottom: 0;">
        <p>存放<strong>等待执行的回调</strong>。分为多种队列（Task 队列、Microtask 队列、Animation Frame 队列），<strong>优先级不同</strong>。</p>
      </div>
    </div>

    <div class="card">
      <div class="card-title">3. 事件循环（Event Loop）</div>
      <div class="section-content" style="margin-bottom: 0;">
        <p>一个持续运行的循环，不断检查"栈空了吗？→ 取任务 → 执行 → 栈空了吗？→ 取下一个"。</p>
      </div>
    </div>

    <!-- ===== 事件循环执行流程 ===== -->
    <h2 class="section-title">📋 事件循环的一次完整迭代</h2>
    <div class="section-content">
      <p>浏览器渲染进程主线程的一次事件循环迭代（又称一次 <strong>tick</strong>）：</p>
    </div>

    <div class="card">
      <pre style="font-size: 0.82rem; line-height: 2;">1. 从 <strong>Task 队列</strong>中取出<strong>一个</strong> Task（最早进入的）
   ↓
2. 执行这个 Task（同步代码全部执行完）
   ↓
3. 执行<strong>所有</strong> Microtask（清空 Microtask 队列）
   包括执行过程中新产生的 Microtask（直到队列为空）
   ↓
4. 如果时机合适（一帧的时间到了），执行 rAF 回调
   ↓
5. 判断是否需要渲染（如果需要渲染 → 执行渲染流水线）
   ↓
6. 回到第 1 步，取下一个 Task</pre>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 关键区别：</strong>每次只取<strong>一个</strong> Task，但会<strong>清空所有</strong> Microtask。
      这是理解执行顺序的核心！
    </div>

    <!-- ===== 可视化演示 ===== -->
    <h2 class="section-title">🎮 可视化解构事件循环</h2>

    <CodeRunner :initial-code="eventLoopDemo" />

    <!-- ===== 调用栈 ===== -->
    <h2 class="section-title">📚 调用栈（Call Stack）详解</h2>
    <div class="section-content">
      <p>JS 引擎通过调用栈来追踪函数执行。每当调用一个函数，就把它压入栈顶；函数返回时把它弹出。</p>
    </div>

    <CodeRunner :initial-code="callStackDemo" />

    <div class="highlight-box warning">
      <strong>💀 栈溢出（Stack Overflow）：</strong>递归调用没有终止条件时，调用栈会不断增长直到超过浏览器限制（通常 ~10000 帧），抛出 "Maximum call stack size exceeded" 错误。
    </div>

    <!-- ===== 异步的执行模型 ===== -->
    <h2 class="section-title">🧵 同步 vs 异步 — 完整流程</h2>

    <CodeRunner :initial-code="syncAsyncDemo" />

    <div class="highlight-box">
      <strong>🎯 核心规则（必须记住）：</strong><br/>
      1. 同步代码直接进入调用栈，立即执行<br/>
      2. 遇到 setTimeout/fetch/事件监听等，交给浏览器 Web API 处理<br/>
      3. Web API 处理完毕后，将其<strong>回调</strong>放入相应的队列<br/>
      4. 调用栈为空时，事件循环从队列中取回调执行<br/>
      5. <strong>必须先清空 Microtask 队列，才能取下一个 Task</strong>
    </div>

    <!-- ===== 事件循环与渲染 ===== -->
    <h2 class="section-title">🖼️ 事件循环与页面渲染的关系</h2>
    <div class="section-content">
      <p>渲染（Layout → Paint → Composite）<strong>也在事件循环中发生</strong>，它本身是一个 Task。</p>
      <p>浏览器通常以<strong>60fps（每 ~16.7ms 一帧）</strong>的频率渲染。如果主线程的 Task 执行时间过长（长任务，Long Task &gt; 50ms），就会<strong>掉帧</strong>，用户感知到卡顿。</p>
    </div>

    <CodeRunner :initial-code="longTaskDemo" />

    <div class="highlight-box success">
      <strong>✅ 最佳实践：</strong>把长任务拆分成多个小任务（Time Slicing / 时间切片），
      使用 <code>requestIdleCallback</code> 在空闲时执行非紧急任务，或使用 <strong>Web Worker</strong> 把计算放到后台线程。
    </div>

    <!-- ===== 总结 ===== -->
    <h2 class="section-title">📋 事件循环速记</h2>
    <table class="data-table">
      <thead>
        <tr><th>概念</th><th>一句话</th></tr>
      </thead>
      <tbody>
        <tr><td>调用栈</td><td>JS 执行代码的地方，同步函数压栈出栈</td></tr>
        <tr><td>Web API</td><td>浏览器提供的异步能力（timer、fetch、DOM事件）</td></tr>
        <tr><td>Task 队列</td><td>存放 setTimeout/setInterval/事件回调等，一次取一个</td></tr>
        <tr><td>Microtask 队列</td><td>存放 Promise.then/queueMicrotask 等，一次全部清空</td></tr>
        <tr><td>事件循环</td><td>持续检查栈空 → 取 Microtask → 取 Task → 可能的渲染 → 循环</td></tr>
        <tr><td>渲染时机</td><td>在两次 Task 之间，如果一帧的时间到了</td></tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const eventLoopDemo = `// 🔄 事件循环的完整示例
console.log('1. 同步：script start')

setTimeout(() => {
  console.log('2. Task（宏任务）：setTimeout')
}, 0)

Promise.resolve().then(() => {
  console.log('3. Microtask（微任务）：Promise.then 1')
}).then(() => {
  console.log('4. Microtask（微任务）：Promise.then 2')
})

console.log('5. 同步：script end')

// 输出顺序：1 → 5 → 3 → 4 → 2
//
// 📋 执行过程详解：
// ① 整个 script 作为第一个 Task 开始执行
// ② 遇到 setTimeout → 交给 Web API 计时 → 0ms 后
//    回调放入 Task 队列
// ③ 遇到 Promise.then → 回调放入 Microtask 队列
// ④ 同步代码执行完毕（调用栈为空）
// ⑤ 检查 Microtask 队列 → 有回调！执行 → 输出 3
//    .then 链式调用又产生一个 Microtask → 继续执行 → 输出 4
// ⑥ Microtask 队列清空了
// ⑦ 从 Task 队列取下一个 Task → setTimeout 回调 → 输出 2`

const callStackDemo = `// 📚 调用栈演示
function multiply(a, b) {
  log('  → 进入 multiply(' + a + ', ' + b + ')')
  return a * b
}

function square(n) {
  log(' → 进入 square(' + n + ')')
  const result = multiply(n, n)  // ← multiply 被压入栈
  log(' ← 回到 square')
  return result
}

function main() {
  log('→ 进入 main')
  const result = square(5)  // ← square 被压入栈
  log('← 回到 main, 结果:', result)
}

main()

// 调用栈的变化过程：
// 1. [main]
// 2. [main, square]
// 3. [main, square, multiply]
// 4. [main, square]        ← multiply 返回，出栈
// 5. [main]                ← square 返回，出栈
// 6. []                    ← main 返回，出栈（栈空！）
// 栈空 → 事件循环可以取下一个任务了

log('')
log('🔍 栈溢出演示（不要运行！）：')
log('function recurse() { recurse() }')
log('recurse()')
log('→ RangeError: Maximum call stack size exceeded')`

const syncAsyncDemo = `// 🧵 同步 vs 异步的完整执行过程
log('=== 开始 ===')

// 同步代码：立即执行
function syncFn() {
  log('🔵 同步函数执行')
}
syncFn()

// 异步代码：通过 Web API + 任务队列
log('--- 注册异步任务 ---')

setTimeout(function callbackA() {
  log('🟡 setTimeout 100ms 回调')
}, 100)

setTimeout(function callbackB() {
  log('🟠 setTimeout 0ms 回调')
}, 0)

Promise.resolve().then(function callbackC() {
  log('🟢 Promise.then 回调')
})

log('=== 同步代码结束 ===')

// 执行过程（时间线）：
//
// [当前 Task: 整个 script]
//   syncFn()          → 立即输出 "🔵"
//   setTimeout(100ms) → 注册到 Web API
//   setTimeout(0ms)   → 注册到 Web API
//   Promise.then      → callbackC 放入 Microtask 队列
//   log("=== 结束 ===")
//
// [同步代码执行完，调用栈为空]
//   → 检查 Microtask 队列：有 callbackC
//   → 执行 callbackC → 输出 "🟢"
//   → Microtask 队列清空
//
// [取下一个 Task]
//   → setTimeout(0ms) 的 callbackB 已在 Task 队列中
//   → 执行 callbackB → 输出 "🟠"
//
// [取下一个 Task]
//   → setTimeout(100ms) 的 callbackA
//   → 执行 callbackA → 输出 "🟡"`

const longTaskDemo = `// 💀 长任务（Long Task）导致页面卡顿

// 模拟一个耗时 200ms 的任务
function expensiveTask() {
  const start = Date.now()
  log('开始耗时计算...')

  // 阻塞主线程 200ms
  while (Date.now() - start < 200) {
    // 忙等待
  }

  log('计算结束（阻塞了 200ms）')
}

log('任务开始')
expensiveTask()
log('任务结束')

// 在这 200ms 内：
// ❌ 用户点击按钮 → 没有响应
// ❌ 页面滚动 → 不动
// ❌ 动画 → 卡住
// ❌ 输入框打字 → 延迟出现
//
// 因为事件循环被阻塞了！
// 所有的点击/滚动事件都放在 Task 队列中
// 但主线程正在执行这个长任务，
// 无法去取下一个 Task

log('')
log('💡 解决方案：时间切片')
log('把 200ms 的任务拆成多个 5ms 的小任务')
log('每个小任务之间留出空隙给浏览器：')
log('渲染、处理用户输入、执行其他回调')
log('')
log('// 时间切片示例：')
log('function processInChunks(items, chunkSize) {')
log('  let i = 0')
log('  function nextChunk() {')
log('    const end = Math.min(i + chunkSize, items.length)')
log('    for (; i < end; i++) process(items[i])')
log('    if (i < items.length) setTimeout(nextChunk, 0)')
log('  }')
log('  nextChunk()')
log('}')`
</script>
