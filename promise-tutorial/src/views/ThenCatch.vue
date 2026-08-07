<template>
  <div>
    <h1 class="page-title">then / catch / finally</h1>
    <p class="page-subtitle">Promise 的三个核心方法 —— 理解每个方法的参数、返回值和执行时机</p>

    <!-- ===== .then() ===== -->
    <h2 class="section-title">📌 .then(onFulfilled, onRejected?)</h2>
    <div class="section-content">
      <p><code>.then()</code> 是 Promise 最核心的方法。它接收最多两个回调：</p>
      <ul style="margin: 12px 0 12px 24px; line-height: 2;">
        <li>第一个参数：<strong>onFulfilled</strong> — Promise 成功时调用，接收 resolve 传来的值</li>
        <li>第二个参数：<strong>onRejected</strong>（可选）— Promise 失败时调用，接收 reject 传来的原因</li>
      </ul>
      <p><strong>关键：.then() 总是返回一个新的 Promise</strong>，这是链式调用的基础。</p>
    </div>

    <CodeRunner :initial-code="thenBasic" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">.then() 返回值的传递规则</h3>
    <div class="section-content">
      <p>then 的回调函数有 3 种返回值情况，每种决定了下个 then 拿到的值：</p>
    </div>

    <CodeRunner :initial-code="thenReturn" />

    <div class="highlight-box">
      <strong>记忆口诀：</strong>then 返回的值 → 自动被 Promise.resolve() 包装 → 传给下一个 then
    </div>

    <!-- ===== 多次订阅 ===== -->
    <h3 style="font-size: 1rem; margin: 24px 0 10px;">💡 一个 Promise，可以同时绑定多个 .then()</h3>
    <div class="section-content">
      <p>这是初学者最容易漏掉的知识点。<strong>同一个 Promise 对象可以被多次 .then() 订阅</strong>，每个回调独立触发，互不影响。</p>
      <p>Promise 本质是一个<strong>观察者模式</strong>——可以注册多个观察者，settle 后逐一通知。</p>
    </div>

    <CodeRunner :initial-code="multiSubscribe" />

    <div class="highlight-box success">
      <strong>🤯 这下理解了：</strong>同一个 Promise，<code>.then()</code> 可以接 N 个回调各干各的。Promise 本质是一个<strong>观察者模式</strong>，settle 之后会依次通知所有注册过的回调。这和事件监听有点像，只不过 Promise 只会 settle 一次。
    </div>

    <!-- ===== .catch() ===== -->
    <h2 class="section-title">🪝 .catch(onRejected)</h2>
    <div class="section-content">
      <p><code>.catch(fn)</code> 本质上就是 <code>.then(undefined, fn)</code> 的语法糖。</p>
      <p>它专门用于处理 Promise 链中<strong>任何位置</strong>抛出的错误（后续"错误处理"章节详讲）。</p>
    </div>

    <CodeRunner :initial-code="catchExample" />

    <!-- ===== .finally() ===== -->
    <h2 class="section-title">🏁 .finally(onFinally)</h2>
    <div class="section-content">
      <p><code>.finally()</code> 无论 Promise 成功还是失败都会执行，常用于<strong>清理工作</strong>（如关闭 loading、关闭连接）。</p>
      <p>和 then/catch 最大的不同：<strong>finally 的回调没有参数</strong>（不知道是成功还是失败），而且 finally 的返回值<strong>不影响 Promise 链的值传递</strong>。</p>
    </div>

    <CodeRunner :initial-code="finallyExample" />

    <!-- ===== 对比总结 ===== -->
    <h2 class="section-title">📊 三者对比</h2>
    <table class="data-table">
      <thead>
        <tr><th>方法</th><th>触发条件</th><th>回调参数</th><th>对链的影响</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>.then(fn)</code></td>
          <td>Promise fulfilled</td>
          <td>resolve 的值</td>
          <td>返回值传给下一个 then</td>
        </tr>
        <tr>
          <td><code>.catch(fn)</code></td>
          <td>Promise rejected</td>
          <td>reject 的原因</td>
          <td>返回值传给下一个 then（恢复正常）</td>
        </tr>
        <tr>
          <td><code>.finally(fn)</code></td>
          <td>fulfilled 或 rejected</td>
          <td>无</td>
          <td>不改变链的值，原样透传</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const thenBasic = `// .then() 基本用法
const p = new Promise((resolve, reject) => {
  setTimeout(() => {
    const random = Math.random()
    if (random > 0.3) {
      resolve('数据: ' + random.toFixed(2))
    } else {
      reject('网络错误')
    }
  }, 1000)
})

// 两种写法等价：

// 写法 1：then 的两个参数
p.then(
  value => logSuccess('✅ ' + value),
  err => logError('❌ ' + err)
)

// 写法 2：then + catch（推荐，更清晰）
// p
//   .then(value => logSuccess('✅ ' + value))
//   .catch(err => logError('❌ ' + err))`

const thenReturn = `// .then() 返回值的 3 种情况

Promise.resolve(1)
  .then(v => {
    log('第一个 then 收到:', v)
    // 情况 1：返回普通值 → 下一个 then 拿到这个值
    return v * 2
  })
  .then(v => {
    log('第二个 then 收到:', v)
    // 情况 2：返回 Promise → 等这个 Promise 完成，下个 then 拿到它的结果
    return new Promise(resolve => {
      setTimeout(() => resolve(v * 3), 800)
    })
  })
  .then(v => {
    log('第三个 then 收到:', v)
    // 情况 3：不 return（即返回 undefined）→ 下个 then 拿到 undefined
  })
  .then(v => {
    log('第四个 then 收到:', v)
    // 情况 4💥：抛出异常 → 跳到 catch
    throw new Error('出错了！')
  })
  .catch(err => {
    logError('catch 捕获:', err.message)
    // catch 返回普通值 → 链可以恢复正常
    return '已恢复'
  })
  .then(v => {
    logSuccess('最后的 then:', v)
  })`

const multiSubscribe = `// 🔑 一个 Promise 可以绑多个 .then()！
// 这不是"链式调用"，而是"广播订阅"

const p = new Promise(resolve => {
  setTimeout(() => {
    log('Promise 完成了，通知所有订阅者...')
    resolve('数据')
  }, 800)
})

// 三个 .then() 绑在同一个 p 上，互不干扰
p.then(v => log('订阅者 1（更新 UI）:', v))
p.then(v => log('订阅者 2（写缓存）:', v))
p.then(v => log('订阅者 3（打埋点）:', v))

// 输出：
// Promise 完成了，通知所有订阅者...
// 订阅者 1（更新 UI）: 数据
// 订阅者 2（写缓存）: 数据
// 订阅者 3（打埋点）: 数据
// （顺序？按注册顺序执行）`

const catchExample = `// .catch() — 专门处理错误

// 这两种写法等价：
// p.then(onFulfilled).catch(onRejected)
// p.then(onFulfilled, onRejected)

// 但推荐前者！因为 .then(fn).catch(fn) 还能捕获 then 中的异常

const failingPromise = Promise.reject('初始失败')

// ✅ 推荐写法：catch 能捕获 then 中的错误
failingPromise
  .then(v => {
    // 这个 then 不会执行（因为前面已经 rejected）
    log('不会打印')
    return JSON.parse('这不是合法 JSON!') // 即使这里抛错，catch 也能捕获
  })
  .catch(err => {
    logError('catch 捕获:', err) // 捕获到 reject 的原因
    return '给个默认值'
  })
  .then(v => logSuccess('恢复后:', v))`

const finallyExample = `// .finally() — 无论成败都执行
// 典型用途：隐藏 loading spinner、关闭数据库连接

let loading = true
log('1. loading:', loading)

function fetchData(shouldFail) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) reject('请求失败')
      else resolve('数据来了')
    }, 1000)
  })
}

// 成功的情况
fetchData(false)
  .then(data => {
    logSuccess('2. 成功:', data)
  })
  .catch(err => {
    logError('2. 失败:', err)
  })
  .finally(() => {
    loading = false
    log('3. finally 执行! loading:', loading)
    // 注意：finally 没有参数，不知道是成功还是失败
    // 它的唯一职责是"清理"
  })

// 失败的情况
fetchData(true)
  .then(data => logSuccess('不会执行'))
  .catch(err => logError('失败:', err))
  .finally(() => log('finally 在失败时也会执行！'))

// ✅ 核心：finally 的返回值不影响链的值透传
Promise.resolve('原始值')
  .finally(() => '这个值被忽略')
  .then(v => log('then 仍然收到:', v)) // 仍然是 "原始值"！`
</script>
