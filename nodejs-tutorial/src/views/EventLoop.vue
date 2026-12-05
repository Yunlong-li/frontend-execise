<template>
  <div>
    <h1 class="page-title">事件循环 Event Loop</h1>
    <p class="page-subtitle">理解 Node.js 异步的钥匙 —— 任务是怎么排队执行的</p>

    <!-- ===== 什么是事件循环 ===== -->
    <h2 class="section-title">📦 什么是事件循环？</h2>
    <div class="section-content">
      <p>Node.js 是<strong>单线程</strong>的，但能同时处理成千上万个异步操作，靠的就是<strong>事件循环</strong>。
      它像一个"调度中心"，不断地从<strong>任务队列</strong>里取出任务执行。</p>
    </div>

    <div class="highlight-box">
      <strong>🔑 一句话：</strong>事件循环 = <code>while (还有任务) { 取一个任务执行 }</code>。
      同步代码先跑完，然后按<strong>优先级</strong>执行异步任务：<strong>微任务 &gt; 宏任务</strong>。
    </div>

    <!-- ===== 微任务 vs 宏任务 ===== -->
    <h2 class="section-title">⚖️ 微任务 vs 宏任务</h2>
    <table class="data-table">
      <thead>
        <tr><th>类别</th><th>包含</th><th>优先级</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>微任务</strong>（microtask）</td><td><code>Promise.then</code>、<code>queueMicrotask</code>、<code>process.nextTick</code></td><td>⭐ 更高，宏任务之前全部执行完</td></tr>
        <tr><td><strong>宏任务</strong>（macrotask）</td><td><code>setTimeout</code>、<code>setInterval</code>、I/O、<code>setImmediate</code></td><td>较低，一轮循环执行一个</td></tr>
      </tbody>
    </table>

    <!-- ===== 经典顺序 ===== -->
    <h2 class="section-title">🎯 经典执行顺序</h2>
    <div class="section-content">
      <p>下面这段代码的输出顺序是面试高频题。点运行，看看和你想的是否一致：</p>
    </div>

    <CodeRunner :initial-code="executionOrder" />

    <div class="highlight-box">
      <strong>💡 规则：</strong>同步代码 → 所有微任务（Promise）→ 宏任务（setTimeout）。
      注意：<strong>每执行完一个宏任务，都会清空一次微任务队列</strong>。
    </div>

    <!-- ===== Node 特有：nextTick / setImmediate ===== -->
    <h2 class="section-title">🟢 Node.js 特有的两个 API</h2>
    <div class="section-content">
      <p>浏览器没有这两个：<code>process.nextTick</code> 和 <code>setImmediate</code>。</p>
    </div>

    <pre class="code-block">{{ nodeTimers }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>API</th><th>时机</th><th>优先级</th></tr>
      </thead>
      <tbody>
        <tr><td><code>process.nextTick</code></td><td>当前操作结束后立即执行</td><td>⭐ 最高，比 Promise 还早</td></tr>
        <tr><td><code>Promise.then</code></td><td>微任务队列</td><td>其次</td></tr>
        <tr><td><code>setTimeout(0)</code></td><td>定时器阶段</td><td>较晚</td></tr>
        <tr><td><code>setImmediate</code></td><td>检查阶段</td><td>最晚（poll 之后）</td></tr>
      </tbody>
    </table>

    <!-- ===== 事件循环阶段 ===== -->
    <h2 class="section-title">🔁 Node.js 事件循环的六大阶段</h2>
    <div class="section-content">
      <p>Node.js 的事件循环每一轮依次经过这些阶段（libuv 实现）：</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 450"
        role="img"
        aria-label="Node.js 事件循环的五个阶段：timers、pending callbacks、poll、check、close callbacks"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="450" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="loopY(0)"
          x2="52"
          :y2="loopY(loopStages.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(stage, i) in loopStages" :key="stage.num">
          <rect
            x="88"
            :y="loopY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="loopY(i) - 31" width="6" height="62" rx="3" fill="#339933" />
          <circle cx="52" :cy="loopY(i)" r="18" fill="#339933" />
          <text
            x="52"
            :y="loopY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ stage.num }}</text>
          <text
            x="112"
            :y="loopY(i) - 9"
            dominant-baseline="central"
            fill="#166534"
            font-size="16"
            font-weight="700"
          >{{ stage.title }}</text>
          <text
            x="112"
            :y="loopY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ stage.desc }}</text>
        </g>
      </svg>
    </div>

    <!-- ===== 面试题 ===== -->
    <h2 class="section-title">🎓 经典面试题</h2>

    <CodeRunner :initial-code="interviewQuestion" />

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>先同步，后异步；异步里<strong>微任务先于宏任务</strong>；
      微任务队列<strong>一轮清空</strong>，宏任务<strong>一轮一个</strong>。
      Node 里 <code>nextTick &gt; Promise &gt; setTimeout &gt; setImmediate</code>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 事件循环阶段：纵向步骤轨道
const loopStages = [
  { num: '1', title: 'timers', desc: '执行到期的 setTimeout / setInterval 回调' },
  { num: '2', title: 'pending callbacks', desc: '处理上一轮延迟到本轮的 I/O 回调' },
  { num: '3', title: 'poll', desc: '等待并执行 I/O 事件，大多数业务回调在这里' },
  { num: '4', title: 'check', desc: '执行 setImmediate 回调' },
  { num: '5', title: 'close callbacks', desc: '处理 socket 关闭等 close 事件' },
]

const loopY = (i: number) => 60 + i * 76

const executionOrder = `// 猜猜输出顺序？
log('1. 同步代码')

setTimeout(() => {
  log('2. setTimeout 宏任务')
}, 0)

Promise.resolve().then(() => {
  log('3. Promise 微任务')
})

log('4. 同步代码（继续）')

// 输出顺序：1 → 4 → 3 → 2
// 原因：同步先跑完，然后微任务（Promise），最后宏任务（setTimeout）`

const nodeTimers = `// Node.js 里这几个的先后顺序
const fs = require('fs')

fs.readFile(__filename, () => {
  setTimeout(() => console.log('timeout'), 0)
  setImmediate(() => console.log('immediate'))
  process.nextTick(() => console.log('nextTick'))
  Promise.resolve().then(() => console.log('promise'))
})

// 顺序：nextTick → promise → (timeout/immediate 取决于阶段)
// 在 I/O 回调里，immediate 先于 timeout`

const interviewQuestion = `// 面试高频题：输出顺序是什么？
log('A: 开始')

setTimeout(() => log('B: timeout 宏任务'), 0)

Promise.resolve().then(() => log('C: promise 微任务 1'))
Promise.resolve().then(() => log('D: promise 微任务 2'))
queueMicrotask(() => log('E: microtask 微任务 3'))

log('F: 结束')

// 答案：A → F → C → D → E → B
// 拆解：
// 1. 同步代码 A、F 先执行
// 2. 清空微任务队列：C、D、E（按入队顺序 FIFO）
// 3. 最后执行宏任务：B（setTimeout）`
</script>
