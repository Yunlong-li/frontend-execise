<template>
  <div>
    <h1 class="page-title">错误处理</h1>
    <p class="page-subtitle">Promise 中的错误冒泡、catch 的位置、unhandled rejection —— 面试必考</p>

    <!-- ===== 错误冒泡 ===== -->
    <h2 class="section-title">🫧 错误冒泡机制</h2>
    <div class="section-content">
      <p>Promise 链中任何一步抛出错误（或返回 rejected Promise），都会<strong>一直向下游冒泡</strong>，直到遇到最近的 <code>.catch()</code>。</p>
      <p>这就像同步代码中的 try/catch 一样。</p>
    </div>

    <CodeRunner :initial-code="errorBubbling" />

    <!-- ===== catch 位置 ===== -->
    <h2 class="section-title">📍 catch 放在哪很重要！</h2>
    <div class="section-content">
      <p>catch 放在链的不同位置，效果完全不同：</p>
      <ul style="margin: 12px 0 12px 24px; line-height: 2;">
        <li><strong>放在末尾：</strong>捕获前面所有步骤的错误（常用）</li>
        <li><strong>放在中间：</strong>只捕获之前的错误，catch 后的 then 继续执行</li>
      </ul>
    </div>

    <CodeRunner :initial-code="catchPosition" />

    <div class="grid-2">
      <div class="highlight-box">
        <strong>catch 在末尾</strong><br/>
        <code>.then().then().catch()</code><br/>
        任意 then 出错 → 跳到 catch<br/>
        catch 后的 then 不执行
      </div>
      <div class="highlight-box success">
        <strong>catch 在中间</strong><br/>
        <code>.then().catch().then()</code><br/>
        catch 前的 then 出错 → 进 catch<br/>
        catch <strong>之后的 then 照常执行</strong>
      </div>
    </div>

    <!-- ===== unhandled rejection ===== -->
    <h2 class="section-title">💥 Unhandled Promise Rejection</h2>
    <div class="section-content">
      <p>如果一个 Promise 被 reject 了，但没有 <code>.catch()</code> 或 <code>try/catch</code>（async/await）来处理它，就会触发 <strong>unhandled rejection</strong>。</p>
      <p>在浏览器中，这会在控制台输出警告；在 Node.js 中，可能导致进程崩溃。</p>
    </div>

    <CodeRunner :initial-code="unhandledRejection" />

    <div class="highlight-box error">
      <strong>⚠️ 面试常考：</strong>Promise 中 throw error 和 reject 有什么区别？<br/>
      答：在 Promise executor 中，<strong>两者等价</strong>。<code>throw new Error()</code> 会被自动转换为 <code>reject(error)</code>。<br/>
      但在 <code>.then()</code> 回调中，throw 也会被自动转换为 rejected Promise。
    </div>

    <CodeRunner :initial-code="throwVsReject" />

    <!-- ===== 最佳实践 ===== -->
    <h2 class="section-title">✅ 最佳实践</h2>
    <table class="data-table">
      <thead>
        <tr><th>场景</th><th>推荐做法</th><th>原因</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>链式调用</td>
          <td>在链末尾放一个 .catch()</td>
          <td>统一处理所有错误</td>
        </tr>
        <tr>
          <td>可恢复的错误</td>
          <td>catch 放中间，返回默认值</td>
          <td>错误后继续执行后续步骤</td>
        </tr>
        <tr>
          <td>async/await</td>
          <td>用 try/catch 包裹 await</td>
          <td>.catch() 的语法糖等价写法</td>
        </tr>
        <tr>
          <td>子组件/工具函数</td>
          <td>抛出错误，让上层处理</td>
          <td>错误应该由调用方决定如何处理</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const errorBubbling = `// 错误冒泡：错误会一直向下传递直到遇到 catch

Promise.resolve('start')
  .then(v => {
    log('步骤 1:', v)
    return 'step1-ok'
  })
  .then(v => {
    log('步骤 2:', v)
    throw new Error('步骤 2 出错了！')  // 💥
  })
  .then(v => {
    log('步骤 3: 这行不会执行')
  })
  .then(v => {
    log('步骤 4: 这行也不会执行')
  })
  .catch(err => {
    logError('catch 捕获:', err.message)
    // 错误在这里被"吃掉"了，链恢复为 fulfilled
  })
  .then(v => {
    log('catch 之后的 then 恢复正常:', v) // undefined（catch 没返回值）
  })

// 类比同步代码的 try/catch 错误冒泡：
// try {
//   step1()
//   step2() // 💥 出错
//   step3() // 不执行
//   step4() // 不执行
// } catch(e) {
//   handle(e)
// }
// step5() // 继续执行`

const catchPosition = `// catch 放在不同位置的区别

function fetchData(name) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (name === 'bad') reject('数据获取失败')
      else resolve(name + '的数据')
    }, 300)
  })
}

// ===== 场景 1：catch 在末尾 =====
// 任意一步失败 → 直接跳到尾部的 catch
fetchData('good')
  .then(data => {
    log('A1:', data)
    return fetchData('bad')  // 这个会失败
  })
  .then(data => {
    log('A2: 不会执行')
    return fetchData('good')
  })
  .then(data => {
    log('A3: 不会执行')
  })
  .catch(err => {
    logError('末尾 catch:', err)
    // A2 和 A3 都不会执行
  })

// ===== 场景 2：catch 在中间 =====
// catch 只捕获它之前的错误，之后继续
// fetchData('good')
//   .then(data => {
//     log('B1:', data)
//     return fetchData('bad')  // 这个会失败
//   })
//   .catch(err => {
//     logError('中间 catch:', err)
//     return '默认值'  // 返回默认值，链恢复！
//   })
//   .then(data => {
//     log('B2: 正常执行！拿到:', data) // 拿到"默认值"
//     return fetchData('good')
//   })
//   .then(data => {
//     log('B3:', data)
//   })`

const unhandledRejection = `// ❌ Unhandled Rejection（没有 catch 处理）
// 浏览器控制台会报：Uncaught (in promise)

// 错误示例 —— 没有 catch
// Promise.reject('未被处理的错误')
// 浏览器会警告：Uncaught (in promise) 未被处理的错误

// ✅ 正确处理
Promise.reject('被处理的错误')
  .catch(err => logError('已捕获:', err))

// ✅ async/await 中的 unhandled rejection
// 如果一个 async 函数内部 throw 且调用方没有 await/catch：
async function mightFail() {
  throw new Error('async 函数中的错误')
}
// mightFail()  // ❌ 无 await + 无 catch → unhandled
// 这个 Promise rejection 没有被处理！

// ✅ 正确处理：
// mightFail().catch(e => logError('处理了:', e.message))
log('程序继续运行...')`

const throwVsReject = `// throw vs reject：在 Promise 中它们等价吗？

// 1️⃣ 在 executor 中：等价
const p1 = new Promise((resolve, reject) => {
  throw new Error('throw 的错误')
})
p1.catch(e => log('p1 catch:', e.message))

const p2 = new Promise((resolve, reject) => {
  reject(new Error('reject 的错误'))
})
p2.catch(e => logError('p2 catch:', e.message))
// p1 和 p2 效果完全一样！

// 2️⃣ 在 then 回调中：等价
Promise.resolve()
  .then(() => {
    throw new Error('then 中 throw')
  })
  .catch(e => log('then throw:', e.message))

Promise.resolve()
  .then(() => {
    return Promise.reject('then 中 return reject')
  })
  .catch(e => logError('then reject:', e))

// ✅ 结论：在 executor 和 then 回调中，
// throw 都会自动被转换为 reject`
</script>
