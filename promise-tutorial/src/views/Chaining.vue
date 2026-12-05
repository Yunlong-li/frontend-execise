<template>
  <div>
    <h1 class="page-title">链式调用</h1>
    <p class="page-subtitle">Promise 最强大的特性 —— 把异步操作像管道一样串联起来</p>

    <!-- ===== 核心概念 ===== -->
    <h2 class="section-title">🔗 为什么能链式调用？</h2>
    <div class="section-content">
      <p>因为 <strong>每次 .then() 都返回一个新的 Promise</strong>。这个新 Promise 的 resolve 值取决于 then 回调的返回值。</p>
      <p>这就形成了一个<strong>值传递管道</strong>：每一步的输出 → 自动成为下一步的输入。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 300"
        role="img"
        aria-label="链式调用管道：fetch 发起请求，then 处理用户，then 渲染订单，每一步的输出成为下一步的输入"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="300" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="chainY(0)"
          x2="52"
          :y2="chainY(chainSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in chainSteps" :key="step.num">
          <rect
            x="88"
            :y="chainY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="chainY(i) - 31" width="6" height="62" rx="3" fill="#6366f1" />
          <circle cx="52" :cy="chainY(i)" r="18" fill="#6366f1" />
          <text
            x="52"
            :y="chainY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="chainY(i) - 9"
            dominant-baseline="central"
            fill="#4338ca"
            font-family="'JetBrains Mono', 'Fira Code', monospace"
            font-size="15"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="chainY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <CodeRunner :initial-code="chainingBasic" />

    <!-- ===== 返回值详解 ===== -->
    <h2 class="section-title">🔄 链中的值传递规则（复习 + 深入）</h2>

    <CodeRunner :initial-code="valuePassing" />

    <!-- ===== 常见错误 ===== -->
    <h2 class="section-title">⚠️ 常见错误 & 陷阱</h2>

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">陷阱 1：忘记 return</h3>
    <CodeRunner :initial-code="trapNoReturn" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">陷阱 2：重复嵌套（又写出回调地狱）</h3>
    <CodeRunner :initial-code="trapNesting" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">陷阱 3：在 forEach 中使用 async/await 不起作用</h3>
    <CodeRunner :initial-code="trapForEach" />

    <!-- ===== 实战：解决回调地狱 ===== -->
    <h2 class="section-title">✅ 实战：用链式调用解决回调地狱</h2>
    <div class="section-content">
      <p>对比首页的回调地狱示例，用 Promise 链改写后：</p>
    </div>

    <CodeRunner :initial-code="solveCallbackHell" />
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 链式调用：纵向步骤轨道（值传递管道）
const chainSteps = [
  { num: '1', title: "fetch('/user')", desc: '发起请求，返回一个 Promise' },
  { num: '2', title: ".then(user ⇒ fetch('/orders/'+user.id))", desc: '拿到 user，再发订单请求，返回新 Promise' },
  { num: '3', title: '.then(orders ⇒ render(orders))', desc: '拿到 orders，交给 render 渲染页面' },
]

const chainY = (i: number) => 60 + i * 76

const chainingBasic = `// 链式调用：顺序执行异步任务
// 模拟步骤：准备食材 → 烹饪 → 装盘

function step(name, time) {
  return new Promise(resolve => {
    setTimeout(() => {
      log(\`  \${name}完成\`)
      resolve(name + '✓')
    }, time)
  })
}

log('开始做饭...')
step('洗菜', 800)
  .then(result => {
    log('上一步结果:', result)
    return step('切菜', 600)  // 返回 Promise → 等它完成
  })
  .then(result => {
    log('上一步结果:', result)
    return step('烹饪', 1000)
  })
  .then(result => {
    log('上一步结果:', result)
    return step('装盘', 400)
  })
  .then(() => {
    logSuccess('🍽️ 全部完成！')
  })`

const valuePassing = `// 值传递的 4 种情况
Promise.resolve('开始')
  .then(v => {
    log('1. 收到:', v)
    // ① 返回普通值 → 自动包装为 Promise.resolve(值)
    return 42
  })
  .then(v => {
    log('2. 收到:', v, '(上一步 return 42)')
    // ② 返回 Promise → 等它 settle 后取结果
    return new Promise(resolve => {
      setTimeout(() => resolve('异步结果'), 500)
    })
  })
  .then(v => {
    log('3. 收到:', v, '(上一步 return Promise)')
    // ③ 不返回 → 相当于 return undefined
  })
  .then(v => {
    log('4. 收到:', v, '(上一步没 return)')
    // ④ 抛出错误 → 跳到最近的 catch
    throw new Error('中断！')
  })
  .then(v => {
    log('5. 这条不会打印')
  })
  .catch(err => {
    logError('catch:', err.message)
    return '恢复'
  })
  .then(v => {
    logSuccess('6. 恢复:', v)
  })`

const trapNoReturn = `// ❌ 忘记 return —— 最常见的错误！

function fetchUser(id) {
  return new Promise(resolve => {
    setTimeout(() => resolve({ id, name: 'User' + id }), 500)
  })
}

// ❌ 错误写法：忘记 return
fetchUser(1)
  .then(user => {
    log('获取到:', user.name)
    fetchUser(2)  // ⚠️ 忘记 return！这个 Promise 不会被等待
  })
  .then(user => {
    // 这里拿到的是 undefined，不是 User2！
    // 因为上一步没有 return，相当于 return undefined
    log('期望是 User2，实际是:', user)
  })

// ✅ 正确写法：记得 return
// fetchUser(1)
//   .then(user => {
//     log('获取到:', user.name)
//     return fetchUser(2)  // ✅ 有 return
//   })
//   .then(user => {
//     log('正确拿到:', user?.name)
//   })`

const trapNesting = `// ❌ 在 then 里面继续 .then —— 又变回嵌套地狱

// ❌ 错误：嵌套 then
fetchUser(1)
  .then(user => {
    fetchOrders(user.id).then(orders => {  // 嵌套！
      processOrders(orders).then(result => { // 又嵌套！
        log('结果:', result)
      })
    })
  })

// ✅ 正确：扁平链式
fetchUser(1)
  .then(user => fetchOrders(user.id))  // 返回 Promise
  .then(orders => processOrders(orders)) // 继续返回
  .then(result => logSuccess('结果:', result))

// 模拟函数
function fetchUser(id) {
  return new Promise(r => setTimeout(() => r({ id, name:'Alice' }), 400))
}
function fetchOrders(uid) {
  return new Promise(r => setTimeout(() => r([{id:1},{id:2}]), 300))
}
function processOrders(orders) {
  return new Promise(r => setTimeout(() => r('处理了' + orders.length + '个订单'), 200))
}`

const trapForEach = `// ⚠️ forEach 不会等待 async 回调！
// 这是面试和工作中非常常见的坑

const items = [1, 2, 3]

// ❌ forEach + async 不会按顺序等待
log('=== forEach (不会等待) ===')
items.forEach(async (item) => {
  await delay(item * 200)
  log('处理:', item)
})
log('forEach 结束了（但这行会先打印！）')

// ✅ 用 for...of
// for (const item of items) {
//   await delay(item * 200)
//   log('处理:', item)
// }

// ✅ 或用 Promise.all 并发
// await Promise.all(items.map(async item => {
//   await delay(item * 200)
//   log('处理:', item)
// }))

function delay(ms) {
  return new Promise(r => setTimeout(r, ms))
}`

const solveCallbackHell = `// ✅ Promise 链式调用：优雅解决回调地狱
// 对比首页的 3 层嵌套回调

function getUser(id) {
  return new Promise(resolve => {
    setTimeout(() => resolve({ id, name: 'Alice' }), 600)
  })
}
function getOrders(uid) {
  return new Promise(resolve => {
    setTimeout(() => resolve([{ productId: 101 }]), 400)
  })
}
function getProduct(pid) {
  return new Promise(resolve => {
    setTimeout(() => resolve({ name: '机械键盘' }), 300)
  })
}

// 链式调用 —— 读起来像同步代码！
getUser(1)
  .then(user => {
    log('用户:', user.name)
    return getOrders(user.id)  // 返回 Promise
  })
  .then(orders => {
    log('订单数:', orders.length)
    return getProduct(orders[0].productId)  // 返回 Promise
  })
  .then(product => {
    logSuccess('商品:', product.name)
  })
  .catch(err => {
    logError('出错:', err.message)
  })

// 对比回调地狱：
// getUser(function(user) {
//   getOrders(user.id, function(orders) {
//     getProduct(orders[0].productId, function(product) {
//       ...
//     })
//   })
// })`
</script>
