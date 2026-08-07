<template>
  <div>
    <h1 class="page-title">综合实战</h1>
    <p class="page-subtitle">融会贯通 —— 用几道综合面试题检验学习成果</p>

    <!-- ===== 综合题1 ===== -->
    <h2 class="section-title">🔥 综合题 1：经典终极版</h2>
    <div class="section-content">
      <p>这是面试中常见的"终极版"题目，涵盖了 Task、Microtask、async/await 和 Promise 的各种组合。</p>
    </div>

    <CodeRunner :initial-code="ultimateInterview" />

    <!-- ===== 综合题2 ===== -->
    <h2 class="section-title">🔥 综合题 2：async/await + 嵌套</h2>
    <CodeRunner :initial-code="interview2" />

    <!-- ===== 综合题3 ===== -->
    <h2 class="section-title">🔥 综合题 3：resolve(thenable)</h2>
    <div class="section-content">
      <p>Promise.resolve 传入一个 thenable 对象时，会多产生一次 Microtask。这个陷阱很少有人知道！</p>
    </div>

    <CodeRunner :initial-code="thenableTrap" />

    <!-- ===== 综合题4: 渲染相关 ===== -->
    <h2 class="section-title">🖼️ 综合题 4：重排触发时机</h2>
    <div class="section-content">
      <p>理解 JS 修改 DOM 后，重排不是在 JS 执行时立即发生的。</p>
    </div>

    <CodeRunner :initial-code="reflowTiming" />

    <!-- ===== 综合题5: 事件循环+渲染 ===== -->
    <h2 class="section-title">🔄 综合题 5：事件循环与渲染的关系</h2>
    <div class="section-content">
      <p>这是一道综合了事件循环与浏览器渲染的进阶题目。</p>
    </div>

    <CodeRunner :initial-code="eventLoopRender" />

    <!-- ===== 常见面试追问 ===== -->
    <h2 class="section-title">💬 面试常见追问（口答题）</h2>

    <div class="card">
      <div class="card-title">Q1: 为什么 Vue 的 DOM 更新是异步的？</div>
      <div class="section-content" style="margin-bottom: 0;">
        <p>Vue 会在同一个 Task 中收集所有数据变更，然后在下一个 Microtask（或 Task）中批量更新 DOM。这么做可以避免每次数据变化都触发重排，大幅提升性能。</p>
        <p><code>nextTick</code> 就是把回调放到 DOM 更新之后的 Microtask/Task 中执行。</p>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Q2: React 的 setState 是同步还是异步的？</div>
      <div class="section-content" style="margin-bottom: 0;">
        <p>在 React 18 之前：合成事件和生命周期中是<strong>异步批处理</strong>的，setTimeout/Promise/原生事件中是<strong>同步</strong>的。</p>
        <p>React 18 引入<strong>自动批处理（Automatic Batching）</strong>：所有场景下的多次 setState 都会合并为一次更新。</p>
        <p>React 内部使用自己的调度器（Scheduler），类似 requestIdleCallback 的机制来分配更新优先级。</p>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Q3: 为什么 setTimeout 有 4ms 的最小延迟？</div>
      <div class="section-content" style="margin-bottom: 0;">
        <p>HTML 规范规定：当 setTimeout 嵌套层级超过 5 层时，最小延迟为 <strong>4ms</strong>。这是为了防止嵌套 setTimeout 过度占用 CPU。</p>
        <p>注意：这个限制是针对<strong>嵌套调用</strong>的，不是所有 setTimeout(fn, 0) 都被限制为 4ms。</p>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Q4: 如何让浏览器在下一帧渲染之前执行代码？</div>
      <div class="section-content" style="margin-bottom: 0;">
        <p>使用 <strong>requestAnimationFrame</strong>。它在 Microtask 清空之后、渲染之前执行。任何需要在渲染前完成的 DOM 修改都应该放在 rAF 中。</p>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Q5: 什么是长任务（Long Task）？怎么优化？</div>
      <div class="section-content" style="margin-bottom: 0;">
        <p>超过 <strong>50ms</strong> 的 Task 被称为长任务。它会阻塞事件循环，导致页面无法及时响应用户交互和渲染。</p>
        <p>优化方案：<strong>时间切片</strong>（把长任务拆分成多个小任务）、<strong>Web Worker</strong>（把计算移到后台线程）、<strong>requestIdleCallback</strong>（在空闲时处理非紧急任务）。</p>
      </div>
    </div>

    <!-- ===== 学习总结 ===== -->
    <h2 class="section-title">🎓 教程总结</h2>

    <div class="section-content">
      <p>恭喜你完成了整个教程！让我们一起回顾一下学到的内容：</p>
    </div>

    <div class="card">
      <div class="card-title">📚 知识体系回顾</div>
      <table class="data-table">
        <thead>
          <tr><th>模块</th><th>核心收获</th></tr>
        </thead>
        <tbody>
          <tr><td>渲染流水线</td><td>知道浏览器怎么把 HTML/CSS 变成像素，理解 DOM → CSSOM → Render Tree → Layout → Paint → Composite</td></tr>
          <tr><td>关键渲染路径</td><td>理解 CSS 阻塞渲染、JS 阻塞解析、async vs defer、CRP 优化策略</td></tr>
          <tr><td>重排/重绘/合成</td><td>知道三种更新的代价天差地别，能用 transform/opacity 做高性能动画</td></tr>
          <tr><td>事件循环</td><td>理解 JS 单线程 + 浏览器多线程的异步模型，知道 Call Stack + Task Queue + Event Loop</td></tr>
          <tr><td>Task & Microtask</td><td>能分清 Task（一宏）和 Microtask（全清），能解任何执行顺序面试题</td></tr>
          <tr><td>rAF</td><td>知道动画要用 rAF 而不是 setTimeout，理解它在事件循环中的位置</td></tr>
        </tbody>
      </table>
    </div>

    <div class="highlight-box success" style="margin-top: 24px;">
      <strong>🏆 学完本教程，你应该能够：</strong><br/>
      ✅ 解释浏览器从输入 URL 到页面呈现的完整流程<br/>
      ✅ 分析任何 JS 代码的执行顺序（同步/微任务/宏任务）<br/>
      ✅ 写出高性能的动画和 DOM 操作代码<br/>
      ✅ 应对大厂面试中关于浏览器原理的各类题目<br/>
      ✅ 理解 Vue/React 等框架异步更新背后的原理<br/>
      <br/>
      <strong>🚀 继续精进建议：</strong><br/>
      • 阅读 <a href="https://html.spec.whatwg.org/multipage/webappapis.html#event-loops" style="color: var(--color-primary);">HTML 规范 - Event Loop</a><br/>
      • 用 Chrome DevTools Performance 面板分析真实页面的渲染过程<br/>
      • 阅读 Jake Archibald 的《In The Loop》演讲（JSConf.Asia）<br/>
      • 实践：用本教程的 CodeRunner 修改代码，验证你的理解
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const ultimateInterview = `// 🔥 综合终极面试题
async function async1() {
  console.log('async1 start')
  await async2()
  console.log('async1 end')
}

async function async2() {
  console.log('async2')
}

console.log('script start')

setTimeout(function() {
  console.log('setTimeout')
}, 0)

async1()

new Promise(function(resolve) {
  console.log('promise1')
  resolve()
}).then(function() {
  console.log('promise2')
})

console.log('script end')

// 答案：
// script start → async1 start → async2
// → promise1 → script end
// → async1 end → promise2
// → setTimeout
//
// 📋 逐步分析：
// 1. 同步：script start
// 2. async1() 调用 → async1 函数体开始执行（同步）
// 3. 输出 async1 start
// 4. 调用 async2() → 输出 async2
// 5. await async2() 后的代码（async1 end）
//    放入 Microtask 队列
// 6. new Promise executor 同步执行 → 输出 promise1
// 7. resolve() → .then 回调放入 Microtask 队列
// 8. 输出 script end
// 9. 同步代码结束，清空 Microtask：
//    → async1 end（先注册）
//    → promise2（后注册）
// 10. 取下一个 Task → setTimeout 回调
//     → 输出 setTimeout

log('')
log('💡 关键理解：')
log('await 后面的代码 = Promise.then 回调')
log('都属于 Microtask！')`

const interview2 = `// 🔥 综合题 2：更复杂的嵌套
console.log('1')

setTimeout(() => {
  console.log('2')
  new Promise(resolve => {
    console.log('3')
    resolve()
  }).then(() => {
    console.log('4')
  })
})

new Promise(resolve => {
  console.log('5')
  resolve()
}).then(() => {
  console.log('6')
  setTimeout(() => {
    console.log('7')
    Promise.resolve().then(() => {
      console.log('8')
    })
  })
})

console.log('9')

// 答案：1 → 5 → 9 → 6 → 2 → 3 → 4 → 7 → 8
//
// 📋 逐步分析：
// ① 同步代码：1, 5, 9
// ② Microtask 清空：6（.then 回调）
//    在 6 的微任务中注册了一个 setTimeout → Task 队列
// ③ 取下一个 Task：setTimeout 回调（输出 2）
//    同步输出 3，.then 放入 Microtask
// ④ Task 执行完，清空 Microtask：输出 4
// ⑤ 取下一个 Task：第二个 setTimeout（输出 7）
//    Promise.then → Microtask 队列
// ⑥ Task 执行完，清空 Microtask：输出 8`

const thenableTrap = `// 🔥 综合题 3：resolve(thenable) 陷阱
// 这是一个极少人知道的细节！

// 什么是 thenable？
// 有 .then 方法的对象就是 thenable

const thenable = {
  then(resolve, reject) {
    console.log('thenable.then called')
    resolve('thenable done')
  }
}

// Promise.resolve(thenable) 的行为
// 和 Promise.resolve('普通值') 完全不同！

console.log('start')

Promise.resolve().then(() => {
  console.log('1: normal microtask')
})

Promise.resolve(thenable).then((val) => {
  console.log('2:', val)
})

console.log('end')

// 答案（关键！）：
// start → end → thenable.then called → 1: normal microtask → 2: thenable done
//
// 📋 分析：
// Promise.resolve(thenable) 会调用 thenable.then()
// 但 thenable.then 的回调 resolve('thenable done')
// 会产生一个额外的 Microtask！
// 所以 'thenable.then called' 比 '1: normal microtask' 先输出
// 但 '2: thenable done' 要等额外的 Microtask 才输出`

const reflowTiming = `// 🖼️ 重排时机面试题

// 伪代码 —— 浏览器行为分析
log('=== JS 修改 DOM，重排何时发生？ ===')

log('')
log('场景 1：在同一个 Task 中修改 DOM')
log('element.style.width = "100px"')
log('element.style.height = "100px"')
log('element.style.margin = "10px"')
log('→ 浏览器不会立即重排！')
log('→ JS 执行完后，浏览器在渲染阶段统一重排')
log('→ 所以你改了 3 次，只触发 1 次重排')

log('')
log('场景 2：修改后立即读取布局属性')
log('element.style.width = "200px"')
log('const w = element.offsetWidth  ← 强制同步布局！')
log('→ 浏览器必须立刻重排才能返回正确值')
log('→ 这就是 "强制同步布局（Forced Layout）"')

log('')
log('场景 3：在 rAF 中读取')
log('requestAnimationFrame(() => {')
log('  // 此时浏览器已经完成布局')
log('  const w = element.offsetWidth  ← 不会强制重排')
log('  // 修改下一帧的东西')
log('  element.style.transform = ...')
log('})')

log('')
log('📌 面试话术：')
log('"JS 对 DOM 的修改不是立即生效的，')
log('浏览器会在当前 Task 执行完毕后，')
log('在渲染阶段统一处理。')
log('但如果 JS 读取了布局属性（offsetWidth等），')
log('浏览器必须同步执行一次布局计算，')
log('这就叫强制同步布局（Forced Synchronous Layout），')
log('是性能优化的重点避免对象。"')`

const eventLoopRender = `// 🔄 事件循环与渲染的综合理解
log('=== 综合题：事件循环 + 渲染 ===')
log('')

// 模拟一场面试对话
log('面试官："我用 for 循环改了 100 个元素的')
log('         width，这段代码本身会触发 100 次')
log('         重排吗？"')

log('')
log('你："不会。JS 的修改是异步批处理的。')
log('   这 100 次修改都在同一个 Task 中完成。')
log('   浏览器会在 JS 执行完毕后，进入渲染阶段，')
log('   一次性完成 Layout + Paint。"')

log('')
log('面试官："那如果我在循环中读了')
log('         offsetWidth 呢？"')

log('')
log('你："那就是强制同步布局的反面教材。')
log('   每次读取 offsetWidth 都会强制浏览器')
log('   同步计算布局，如果循环 100 次，')
log('   就会触发 100 次重排！正解是先读再写。"')

log('')
log('面试官："不错。那 Promise.then 里的 DOM')
log('         修改什么时候渲染？"')

log('')
log('你："Promise.then 是 Microtask，')
log('   在当前 Task 之后、rAF 之前执行。')
log('   Microtask 中的 DOM 修改会在')
log('   同一帧的渲染阶段体现出来。')
log('   但如果在 Microtask 中又创建了新的')
log('   Microtask（无限递归），会导致浏览器')
log('   永远无法进入渲染阶段，页面卡死。"')

log('')
log('面试官："很好！那 requestAnimationFrame 呢？"')

log('')
log('你："rAF 在 Microtask 清空之后、渲染之前执行。')
log('   这是修改 DOM 的最佳时机——')
log('   因为修改会立即在同一帧渲染出来。')
log('   用 rAF 做动画比 setTimeout 好，')
log('   因为 rAF 保证每帧只执行一次，')
log('   且与屏幕刷新率同步。"')

log('')
log('面试官："完美！还有什么问题吗？"')
log('你："我想了解一下贵司的技术栈..." 😄')`
</script>
