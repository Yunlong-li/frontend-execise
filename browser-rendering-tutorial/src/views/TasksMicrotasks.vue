<template>
  <div>
    <h1 class="page-title">Task 与 Microtask</h1>
    <p class="page-subtitle">代码执行顺序的终极答案 —— 彻底搞懂"宏任务"和"微任务"</p>

    <!-- ===== 术语说明 ===== -->
    <div class="highlight-box">
      <strong>📖 术语更新：</strong>HTML 规范中，旧称<strong>"宏任务（Macrotask）"</strong>现在统一叫 <strong>Task（任务）</strong>；
      <strong>"微任务（Microtask）"</strong>保持不变。面试时两个名字都可能出现，本教程使用新术语并标注旧名。
    </div>

    <!-- ===== Task 是什么 ===== -->
    <h2 class="section-title">📦 Task（任务 / 旧称"宏任务"）</h2>
    <div class="section-content">
      <p><strong>Task</strong> 是事件循环中<strong>最大粒度</strong>的工作单元。浏览器从 Task 队列中<strong>每次只取一个 Task</strong>执行。</p>
      <p>一个 Task 可以理解为"一件事"——比如执行一段脚本、触发一个事件回调、执行一个定时器回调。</p>
    </div>

    <div class="card">
      <div class="card-title">哪些 API 会创建 Task？</div>
      <table class="data-table">
        <thead>
          <tr><th>API / 场景</th><th>说明</th></tr>
        </thead>
        <tbody>
          <tr><td><code>setTimeout(fn, ms)</code></td><td>延迟 ms 毫秒后将 fn 放入 Task 队列</td></tr>
          <tr><td><code>setInterval(fn, ms)</code></td><td>每隔 ms 毫秒将 fn 放入 Task 队列</td></tr>
          <tr><td><code>setImmediate(fn)</code></td><td>仅 Node.js，在 I/O 回调之后执行</td></tr>
          <tr><td>I/O 操作</td><td>网络请求、文件读写等的回调</td></tr>
          <tr><td>UI 渲染</td><td>浏览器渲染也是一个 Task</td></tr>
          <tr><td>事件监听</td><td>click、keydown、scroll 等事件回调</td></tr>
          <tr><td><code>MessageChannel.postMessage</code></td><td>消息通道回调</td></tr>
        </tbody>
      </table>
    </div>

    <div class="highlight-box">
      <strong>🔑 关键规则：</strong>每个事件循环迭代中，<strong>只处理一个 Task</strong>。执行完这个 Task 后，
      会先清空 Microtask 队列，然后可能渲染，之后才取下一个 Task。这就是为什么 setTimeout 的延迟时间
      <strong>不是精确的</strong>——它只保证在至少 ms 毫秒<strong>之后</strong>才执行，实际时间取决于前面的任务。
    </div>

    <!-- ===== Microtask 是什么 ===== -->
    <h2 class="section-title">🔬 Microtask（微任务）</h2>
    <div class="section-content">
      <p><strong>Microtask</strong> 是比 Task 更小粒度的工作单元。<strong>每个 Task 执行完毕后，事件循环会清空 Microtask 队列中的所有 Microtask（包括执行过程中新产生的）。</strong></p>
    </div>

    <div class="card">
      <div class="card-title">哪些 API 会创建 Microtask？</div>
      <table class="data-table">
        <thead>
          <tr><th>API</th><th>说明</th></tr>
        </thead>
        <tbody>
          <tr><td><code>Promise.then() / .catch() / .finally()</code></td><td>最常用的 Microtask 来源</td></tr>
          <tr><td><code>queueMicrotask(fn)</code></td><td>显式将 fn 加入 Microtask 队列（推荐）</td></tr>
          <tr><td><code>MutationObserver</code></td><td>DOM 变化观察器的回调</td></tr>
          <tr><td><code>async/await</code></td><td>await 后面的代码实际上是 Promise.then</td></tr>
          <tr><td><code>process.nextTick(fn)</code></td><td>仅 Node.js，比 Microtask 优先级还高</td></tr>
        </tbody>
      </table>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ Microtask 的"递归陷阱"：</strong>如果在 Microtask 中不断创建新的 Microtask（比如无限递归的 Promise.then），
      事件循环会<strong>永远</strong>停留在清空 Microtask 的阶段，<strong>永远取不到下一个 Task</strong>，页面渲染也被阻塞。
    </div>

    <!-- ===== 经典面试题 ===== -->
    <h2 class="section-title">🎯 经典面试题：执行顺序</h2>
    <div class="section-content">
      <p>这是面试中最常见的题型，<strong>你必须能完整说出每一步的执行顺序和原因</strong>。</p>
    </div>

    <CodeRunner :initial-code="classicInterview" />

    <div class="highlight-box">
      <strong>📝 解题方法（三步法）：</strong><br/>
      1. 先执行所有<strong>同步代码</strong>（调用栈中的代码）<br/>
      2. 同步代码执行完后，清空<strong>Microtask 队列</strong>（Promise.then / queueMicrotask）<br/>
      3. 取<strong>下一个 Task</strong>（setTimeout / setInterval / 事件回调）<br/>
      4. 每取一个 Task，执行完后回到步骤 2<br/>
      <br/>
      记住口诀：<strong>"一宏（Task）一清（Microtask），清了再看有没有新的"</strong>
    </div>

    <!-- ===== 更多面试题 ===== -->
    <h2 class="section-title">💪 更多面试题练习</h2>

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">题目 1：Promise + setTimeout</h3>
    <CodeRunner :initial-code="interview1" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">题目 2：async/await + 事件循环</h3>
    <CodeRunner :initial-code="interview2" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">题目 3：嵌套 Promise + Task</h3>
    <CodeRunner :initial-code="interview3" />

    <!-- ===== queueMicrotask ===== -->
    <h2 class="section-title">🆕 queueMicrotask — 显式创建 Microtask</h2>
    <div class="section-content">
      <p><code>queueMicrotask()</code> 是 <strong>ES2020</strong> 引入的标准 API，比 <code>Promise.resolve().then()</code> 更直观、更高效。</p>
    </div>

    <CodeRunner :initial-code="queueMicrotaskDemo" />

    <!-- ===== MutationObserver ===== -->
    <h2 class="section-title">👁️ MutationObserver — DOM 变化的 Microtask</h2>
    <div class="section-content">
      <p><code>MutationObserver</code> 用于监听 DOM 变化，其回调以 <strong>Microtask</strong> 方式执行。这是浏览器内部广泛使用的机制，比如 Vue 的 <code>nextTick</code> 就优先使用它。</p>
    </div>

    <CodeRunner :initial-code="mutationObserverDemo" />

    <!-- ===== 常见误区 ===== -->
    <h2 class="section-title">🚫 常见误区</h2>

    <div class="card">
      <div class="card-title">误区 1："setTimeout(fn, 0) 会立即执行"</div>
      <div class="section-content" style="margin-bottom: 0;">
        <p>❌ 错误。setTimeout 的最小延迟是 <strong>4ms</strong>（嵌套层级超过 5 层时），且 0 不代表立即。
        它只是把回调放入 Task 队列，必须等前面的 Task 和所有 Microtask 执行完。</p>
      </div>
    </div>

    <div class="card">
      <div class="card-title">误区 2："Promise 是异步的"</div>
      <div class="section-content" style="margin-bottom: 0;">
        <p>❌ 不完全对。<code>new Promise(executor)</code> 中的 <strong>executor 函数是同步执行的</strong>。
        只有 <code>.then()</code> / <code>.catch()</code> 的回调才是异步的（Microtask）。</p>
      </div>
    </div>

    <div class="card">
      <div class="card-title">误区 3："async 函数里的代码全是异步的"</div>
      <div class="section-content" style="margin-bottom: 0;">
        <p>❌ 错误。async 函数在遇到第一个 <code>await</code> <strong>之前</strong>的代码都是同步执行的。
        <code>await</code> 之后的代码才相当于 <code>Promise.then()</code> 的回调。</p>
      </div>
    </div>

    <CodeRunner :initial-code="commonMyths" />

    <!-- ===== 总结 ===== -->
    <h2 class="section-title">📋 Task vs Microtask 速查</h2>
    <table class="data-table">
      <thead>
        <tr><th>对比维度</th><th>Task（宏任务）</th><th>Microtask（微任务）</th></tr>
      </thead>
      <tbody>
        <tr><td>执行时机</td><td>每轮事件循环取一个</td><td>每个 Task 之后清空所有</td></tr>
        <tr><td>典型 API</td><td>setTimeout, setInterval, 事件回调</td><td>Promise.then, queueMicrotask, MutationObserver</td></tr>
        <tr><td>队列数量</td><td>可以有多个不同优先级的 Task 队列</td><td>只有一个 Microtask 队列</td></tr>
        <tr><td>能否创建新任务</td><td>新 Task 放入队列等待下轮</td><td>新 Microtask 在本轮立即执行</td></tr>
        <tr><td>渲染时机</td><td>可能在两个 Task 之间</td><td>Microtask 全部执行完才可能渲染</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 终极口诀：</strong><br/>
      "同步先跑完，微任务清空，宏任务一个一个来，中间可能渲染。"<br/>
      记不住就背三遍，面试必考！
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const classicInterview = `// 🎯 经典面试题：输出顺序是什么？
console.log('1')

setTimeout(() => {
  console.log('2')
  Promise.resolve().then(() => {
    console.log('3')
  })
}, 0)

new Promise((resolve) => {
  console.log('4')
  resolve()
}).then(() => {
  console.log('5')
})

setTimeout(() => {
  console.log('6')
}, 0)

console.log('7')

// 答案：1 → 4 → 7 → 5 → 2 → 3 → 6
//
// 📋 逐步分析：
// ① 同步代码：输出 1
// ② new Promise executor 是同步的：输出 4
// ③ resolve() 后 .then 回调放入 Microtask 队列
// ④ 同步代码继续：输出 7
// ⑤ 第一个 setTimeout 回调放入 Task 队列
// ⑥ 第二个 setTimeout 回调放入 Task 队列
// ⑦ 同步代码执行完毕
//
// ⑧ 清空 Microtask 队列：
//    → 执行 Promise.then → 输出 5
//
// ⑨ 取第一个 Task（setTimeout 1）：
//    → 输出 2，又产生一个 Microtask（Promise.then 输出 3）
//    → 该 Task 执行完毕，清空 Microtask → 输出 3
//
// ⑩ 取第二个 Task（setTimeout 2）：
//    → 输出 6`

const interview1 = `// 题目 1：Promise 构造函数中的代码
console.log('A')

const p = new Promise((resolve) => {
  console.log('B')       // Promise 构造函数同步执行！
  setTimeout(() => {
    console.log('C')
    resolve('D')
  }, 0)
})

p.then((val) => {
  console.log(val)      // then 回调是 Microtask
})

console.log('E')

// 输出：A → B → E → C → D
// 注意：resolve 在 setTimeout 的 Task 中调用
// 所以 .then 回调要在那个 Task 执行后才加入 Microtask 队列`

const interview2 = `// 题目 2：async/await
async function async1() {
  console.log('async1 start')
  await async2()
  console.log('async1 end')    // await 后面的 = Promise.then
}

async function async2() {
  console.log('async2')
}

console.log('script start')

setTimeout(() => {
  console.log('setTimeout')
}, 0)

async1()

new Promise((resolve) => {
  console.log('promise executor')
  resolve()
}).then(() => {
  console.log('promise then')
})

console.log('script end')

// 输出：
// script start → async1 start → async2
// → promise executor → script end
// → async1 end → promise then → setTimeout
//
// 📋 关键理解：
// await async2() 之前的代码：同步执行（async1 start, async2）
// await async2() 之后的代码：相当于 Promise.then（Microtask）
// 所以 'async1 end' 和 'promise then' 都在 Microtask 队列中
// 按 .then 注册顺序执行`

const interview3 = `// 题目 3：嵌套关系
console.log('start')

setTimeout(() => {
  console.log('timeout1')
  Promise.resolve().then(() => {
    console.log('microtask in timeout1')
  })
}, 0)

Promise.resolve().then(() => {
  console.log('microtask1')
  setTimeout(() => {
    console.log('timeout in microtask')
  }, 0)
}).then(() => {
  console.log('microtask2')
})

console.log('end')

// 输出：
// start → end → microtask1 → microtask2
// → timeout1 → microtask in timeout1
// → timeout in microtask
//
// 📋 关键理解：
// 1. 'microtask2' 在 'microtask1' 之后立即执行
//    （同属微任务清空阶段，因为 .then 链产生了新的 Microtask）
// 2. 'timeout in microtask' 最后执行
//    （setTimeout 中的回调是一个新的 Task，要排队）
// 3. 'microtask in timeout1' 在 timeout1 的 Task 执行后立即执行
//    （因为 Task 执行完毕要清空 Microtask）`

const queueMicrotaskDemo = `// 🆕 queueMicrotask 的用途

// 场景：你需要在当前 Task 结束后、下一个 Task 之前
// 尽快做一些事情，但又不想阻塞当前 Task

// 旧写法（不推荐）：
Promise.resolve().then(() => {
  log('旧写法：通过 Promise.then 创建 Microtask')
})

// 新写法（推荐）：
queueMicrotask(() => {
  log('新写法：通过 queueMicrotask 创建 Microtask')
})

// 两者效果相同，但 queueMicrotask：
// 1. 语义更清晰（一看就知道在干嘛）
// 2. 不创建 Promise 对象（性能更好）
// 3. 错误不会被 Promise 吞掉

log('--- 执行顺序验证 ---')

log('1. 同步')

queueMicrotask(() => {
  log('2. queueMicrotask（Microtask 队列）')
})

Promise.resolve().then(() => {
  log('3. Promise.then（也是 Microtask）')
})

setTimeout(() => {
  log('4. setTimeout（Task 队列）')
}, 0)

log('5. 同步结束')

// 输出：1 → 5 → 2 → 3 → 4
// 注意：2 和 3 的顺序取决于注册顺序（同是 Microtask）
// 在这个例子中，queueMicrotask 先注册，所以先执行`

const mutationObserverDemo = `// 👁️ MutationObserver — DOM 变化观察
// 在真实浏览器中，以下代码会演示 MutationObserver 的 Microtask 特性
// （在模拟环境中展示执行逻辑）

log('MutationObserver 的执行时机演示：')

// 伪代码展示逻辑：
log('')
log('1. 修改 DOM')
log('2. MutationObserver 回调放入 Microtask 队列')
log('3. 当前 Task 执行完毕')
log('4. 清空 Microtask 队列 → 执行 MutationObserver 回调')
log('')
log('这保证了：在同一个 Task 中多次修改 DOM')
log('MutationObserver 只会触发一次（批量处理）')

log('')
log('📌 Vue 的 nextTick 实现：')
log('Vue 的 DOM 更新是异步的，nextTick 优先使用：')
log('1. Promise.then()')
log('2. MutationObserver')
log('3. setImmediate (仅 IE/Node)')
log('4. setTimeout(fn, 0)  ← 最后的兜底方案')
log('')
log('这也是面试常考题！')`

const commonMyths = `// 🚫 常见误区验证

log('=== 误区 1：setTimeout(fn, 0) ===')
log('嵌套 setTimeout 的最小延迟会变 4ms')
log('而且 0ms 不代表立即执行，只是尽快')
log('')

log('=== 误区 2：Promise executor 是同步的 ===')
new Promise((resolve) => {
  log('→ executor 中的代码：同步执行 ✅')
  resolve('done')
}).then((val) => {
  log('→ .then 回调：异步 Microtask ✅')
  log('  值:', val)
})
log('→ 这行在 .then 回调之前执行')

log('')
log('=== 误区 3：async 函数 await 之前是同步的 ===')
async function demo() {
  log('  → await 之前：同步执行')
  await Promise.resolve()
  log('  → await 之后：Microtask 执行')
}
demo()
log('→ 这行在 await 回调之前执行')

// 输出顺序：
// → executor 中的代码：同步执行 ✅
// → 这行在 .then 回调之前执行
//   → await 之前：同步执行
// → 这行在 await 回调之前执行
// → .then 回调：异步 Microtask ✅  值: done
//   → await 之后：Microtask 执行`
</script>
