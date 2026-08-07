<template>
  <div>
    <h1 class="page-title">async / await</h1>
    <p class="page-subtitle">Promise 的语法糖 —— 让异步代码看起来像同步代码</p>

    <!-- ===== 基本概念 ===== -->
    <h2 class="section-title">🧠 核心概念</h2>
    <div class="section-content">
      <p><strong>async/await 只是 Promise 的语法糖</strong>，底层仍然是 Promise。</p>
      <ul style="margin: 12px 0 12px 24px; line-height: 2;">
        <li><code>async</code> 关键字：声明一个函数是异步的，<strong>返回值自动包装为 Promise</strong></li>
        <li><code>await</code> 关键字：<strong>等待一个 Promise settle</strong>，然后取出它的值（或抛出错误）</li>
        <li><code>await</code> 只能在 <code>async</code> 函数内部使用</li>
      </ul>
    </div>

    <CodeRunner :initial-code="basicAsyncAwait" />

    <!-- ===== 错误处理 ===== -->
    <h2 class="section-title">🛡️ async/await 的错误处理</h2>
    <div class="section-content">
      <p>用 <code>try/catch</code> 来处理 await 的错误，完全等价于 Promise 的 <code>.catch()</code>。</p>
    </div>

    <CodeRunner :initial-code="asyncErrorHandling" />

    <!-- ===== 对比 ===== -->
    <h2 class="section-title">⚖️ then/catch vs async/await</h2>

    <CodeRunner :initial-code="comparison" />

    <div class="grid-2">
      <div class="highlight-box">
        <strong>✅ async/await 优势</strong><br/>
        • 可读性更好，像同步代码<br/>
        • 错误处理用 try/catch 更自然<br/>
        • 调试更友好（断点、堆栈）<br/>
        • 条件、循环逻辑更简单
      </div>
      <div class="highlight-box warning">
        <strong>⚠️ async/await 注意</strong><br/>
        • 不要滥用 await（串行化）<br/>
        • 顶层 await 需要模块支持<br/>
        • 不要在 forEach 中用 await<br/>
        • 别忘了 try/catch 包裹
      </div>
    </div>

    <!-- ===== 常见陷阱 ===== -->
    <h2 class="section-title">⚠️ async/await 常见陷阱</h2>

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">陷阱 1：不必要的串行</h3>
    <CodeRunner :initial-code="trapSerial" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">陷阱 2：async 函数的返回值</h3>
    <CodeRunner :initial-code="trapReturn" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">陷阱 3：forEach 不能用 await —— 为什么？</h3>
    <div class="section-content">
      <p><strong>核心原因：<code>await</code> 只能暂停它自己所在的函数。</strong></p>
      <p><code>for...of</code> 的循环体和 <code>await</code> 在<strong>同一个函数</strong>里，所以能暂停。但 <code>forEach</code> 接收一个回调函数，<code>await</code> 在<strong>回调函数内部</strong>，只能暂停那个回调，影响不到 forEach 自己的循环。</p>
    </div>
    <CodeRunner :initial-code="trapForEachAsync" />

    <div class="highlight-box warning">
      <strong>🔑 一句话：</strong>forEach 的实现大概是这样的：<br/>
      <code style="font-size:0.8rem;">for (let i = 0; i &lt; arr.length; i++) callback(arr[i])</code><br/>
      没有 <code>await</code>。就算 <code>callback</code> 是 async 函数，<code>forEach</code> 也不会等它——返回值直接丢弃了。<br/>
      如果想"可等待的 forEach"，本质就是自己写一个 <code>for...of + await</code>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const basicAsyncAwait = `// async/await 基本用法

function fetchUser(id) {
  return new Promise(resolve => {
    setTimeout(() => resolve({ id, name: 'User' + id }), 500)
  })
}

function fetchOrders(userId) {
  return new Promise(resolve => {
    setTimeout(() => resolve([{ id: 1, total: 99 }]), 300)
  })
}

// ✅ async/await 写法 —— 像同步代码一样读！
async function loadUserData() {
  log('开始加载...')

  const user = await fetchUser(1)       // 等待 user
  log('用户:', user.name)

  const orders = await fetchOrders(user.id)  // 等待 orders
  log('订单数:', orders.length)

  logSuccess('加载完成！')
}

loadUserData()

// 对比 Promise 链写法（等价的）：
// fetchUser(1)
//   .then(user => {
//     log('用户:', user.name)
//     return fetchOrders(user.id)
//   })
//   .then(orders => log('订单数:', orders.length))`

const asyncErrorHandling = `// async/await 错误处理

function fetchData(shouldFail) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) reject(new Error('网络请求失败'))
      else resolve('数据')
    }, 500)
  })
}

async function loadData() {
  // ✅ try/catch —— 等价于 .catch()
  try {
    log('开始请求...')
    const data = await fetchData(false)
    logSuccess('成功:', data)

    // 尝试一个会失败的
    const data2 = await fetchData(true)
    log('这行不会执行')
  } catch (err) {
    logError('捕获到错误:', err.message)
    // 可以给默认值、重试、或向上抛
  } finally {
    log('finally: 无论成败都执行（清理工作）')
  }
}

loadData()

// 等价于 Promise 链：
// fetchData(false)
//   .then(data => ...)
//   .catch(err => ...)
//   .finally(() => ...)`

const comparison = `// 同一个需求，两种写法对比

function delay(ms) { return new Promise(r => setTimeout(r, ms)) }
function fetchData(name) {
  return new Promise(r => setTimeout(() => r(name), 300))
}

// ===== Promise 链写法 =====
function loadWithPromise() {
  return fetchData('user')
    .then(user => {
      log('Promise:', user)
      return fetchData('orders')
    })
    .then(orders => {
      log('Promise:', orders)
      return fetchData('products')
    })
    .then(products => {
      logSuccess('Promise:', products)
    })
}

// ===== async/await 写法（等价） =====
async function loadWithAsync() {
  const user = await fetchData('user')
  log('async:', user)
  const orders = await fetchData('orders')
  log('async:', orders)
  const products = await fetchData('products')
  logSuccess('async:', products)
}

loadWithPromise()
loadWithAsync()`

const trapSerial = `// ⚠️ 陷阱 1：不必要的串行（性能杀手！）

function fetchItem(id, time) {
  return new Promise(resolve => {
    setTimeout(() => resolve({ id }), time)
  })
}

// ❌ 慢：串行执行（总时间 = 500 + 600 + 400 = 1500ms）
async function serial() {
  const start = Date.now()
  const a = await fetchItem(1, 500)
  const b = await fetchItem(2, 600)  // 等 a 完成才开始
  const c = await fetchItem(3, 400)  // 等 b 完成才开始
  log('串行耗时:', Date.now() - start, 'ms')
}

// ✅ 快：并发执行（总时间 = max(500, 600, 400) = 600ms）
async function parallel() {
  const start = Date.now()
  const [a, b, c] = await Promise.all([
    fetchItem(1, 500),
    fetchItem(2, 600),
    fetchItem(3, 400),
  ])
  log('并发耗时:', Date.now() - start, 'ms')
}

serial()
parallel()`

const trapReturn = `// async 函数总是返回 Promise！

async function getData() {
  return '数据'  // 虽然 return 了普通值...
}

const result = getData()
log('返回值类型:', result)           // Promise 对象！
log('result instanceof Promise:', result instanceof Promise) // true

// 要获取实际值，必须 await 或 .then()
getData().then(v => log('实际值:', v))

// 这也就意味着：
// async function getData() { return '数据' }
// 等价于
// function getData() { return Promise.resolve('数据') }`

const trapForEachAsync = `// ⚠️ 为什么 forEach 不能用 await，for...of 可以？
// 🔑 核心：await 只能暂停它自己所在的函数！

const ids = [1, 2, 3]

function fetchName(id) {
  return new Promise(r => {
    setTimeout(() => r('Name-' + id), 300)
  })
}

// ❌ forEach：await 在回调函数里面，只能暂停回调，暂停不了 forEach
// forEach 的大致实现：
//   for (let i = 0; i < arr.length; i++) callback(arr[i])
//   没有 await！所以 callback 返回的 Promise 被丢弃了
async function badLoop() {
  log('=== forEach（不会等待）===')
  ids.forEach(async (id) => {
    const name = await fetchName(id)  // ⏸️ 暂停的是这个匿名函数，不是 badLoop
    log(id, ':', name)
  })
  log('这行会先打印！forEach 不等回调')
}

// ✅ for...of：await 和循环在同一个函数（badLoop2）里，能暂停整个循环
async function goodLoop() {
  log('=== for...of（按顺序等待）===')
  for (const id of ids) {
    const name = await fetchName(id)  // ⏸️ 暂停的是 goodLoop，包括整个 for 循环
    log(id, ':', name)
  }
  logSuccess('for...of 结束')
}

// badLoop()   // 先看错误效果
goodLoop()   // 再看正确效果`
</script>
