<template>
  <div>
    <h1 class="page-title">理解 Promise</h1>
    <p class="page-subtitle">JavaScript 异步编程的核心 —— 从回调地狱到优雅的 Promise</p>

    <!-- ===== 为什么需要 Promise ===== -->
    <h2 class="section-title">🤔 为什么需要 Promise？</h2>
    <div class="section-content">
      <p>JavaScript 是<strong>单线程</strong>的。网络请求、文件读取、定时器这些耗时操作如果同步执行，页面会卡死。</p>
      <p>最早我们用<strong>回调函数 (callback)</strong> 处理异步：</p>
    </div>

    <CodeRunner
      :initial-code="callbackHellExample"
    />

    <div class="section-content" style="margin-top: 16px;">
      <p>这就是著名的 <strong>"回调地狱" (Callback Hell)</strong> —— 嵌套越来越深，代码向右倾斜，难以阅读和维护。</p>
      <p>Promise 的核心价值：<strong>把嵌套的回调变成链式调用</strong>，让异步代码像同步代码一样可读。</p>
    </div>

    <!-- ===== Promise 是什么 ===== -->
    <h2 class="section-title">📦 Promise 是什么？</h2>
    <div class="section-content">
      <p>Promise 是一个<strong>对象</strong>，代表一个<strong>未来才会完成</strong>的异步操作的结果。</p>
      <p>它有三种状态，且状态一旦改变就<strong>不可逆</strong>：</p>
    </div>

    <!-- 状态图 -->
    <div class="state-diagram">
      <div class="state-box pending">⏳ pending<br/><small>进行中</small></div>
      <div class="state-arrow">→</div>
      <div class="state-box fulfilled">✅ fulfilled<br/><small>已成功</small></div>
      <div style="display: flex; flex-direction: column; align-items: center; gap: 4px;">
        <div class="state-arrow" style="transform: rotate(90deg);">→</div>
        <span style="font-size: 0.7rem; color: var(--color-text-muted);">或</span>
        <div class="state-arrow" style="transform: rotate(90deg);">→</div>
      </div>
      <div class="state-box rejected">❌ rejected<br/><small>已失败</small></div>
    </div>

    <div class="grid-2">
      <div class="highlight-box">
        <strong>关键规则：</strong><br/>
        • 状态只能从 pending → fulfilled<br/>
        • 或从 pending → rejected<br/>
        • <strong>一旦 settled（敲定），永不改变</strong>
      </div>
      <div class="highlight-box success">
        <strong>记忆技巧：</strong><br/>
        Promise 就像你点外卖——<br/>
        pending = 商家接单中<br/>
        fulfilled = 外卖送达 ✅<br/>
        rejected = 订单取消 ❌
      </div>
    </div>

    <CodeRunner
      :initial-code="stateExample"
      style="margin-top: 20px;"
    />

    <!-- ===== 基本用法 ===== -->
    <h2 class="section-title">🛠️ 基本用法概览</h2>

    <table class="data-table">
      <thead>
        <tr>
          <th>API</th>
          <th>作用</th>
          <th>返回值</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><code>new Promise(executor)</code></td>
          <td>创建一个 Promise</td>
          <td>Promise</td>
        </tr>
        <tr>
          <td><code>.then(onFulfilled, onRejected)</code></td>
          <td>处理成功/失败</td>
          <td>新 Promise（用于链式调用）</td>
        </tr>
        <tr>
          <td><code>.catch(onRejected)</code></td>
          <td>捕获错误</td>
          <td>新 Promise</td>
        </tr>
        <tr>
          <td><code>.finally(onFinally)</code></td>
          <td>无论成败都执行</td>
          <td>新 Promise</td>
        </tr>
        <tr>
          <td><code>Promise.all([])</code></td>
          <td>等待全部完成</td>
          <td>新 Promise</td>
        </tr>
        <tr>
          <td><code>Promise.race([])</code></td>
          <td>返回第一个完成的</td>
          <td>新 Promise</td>
        </tr>
        <tr>
          <td><code>Promise.allSettled([])</code></td>
          <td>等全部 settled</td>
          <td>新 Promise</td>
        </tr>
        <tr>
          <td><code>Promise.any([])</code></td>
          <td>任意一个成功</td>
          <td>新 Promise</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 最重要的认知：</strong><code>.then()</code> 和 <code>.catch()</code> 都返回一个新的 Promise，
      这是链式调用的基础。后续章节会详细讲解。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const callbackHellExample = `// ❌ 回调地狱 —— 获取用户 → 获取订单 → 获取商品详情
getUser(function(user) {
  log('用户:', user.name)
  getOrders(user.id, function(orders) {
    log('订单数:', orders.length)
    getProduct(orders[0].productId, function(product) {
      log('商品:', product.name)
      // 还想再加一层？继续缩进吧...
    })
  })
})
log('这段代码会先打印！')

// =========================
// 模拟函数（不用关注实现）
// =========================
function getUser(cb) {
  setTimeout(() => cb({ id: 1, name: 'Alice' }), 600)
}
function getOrders(uid, cb) {
  setTimeout(() => cb([{ productId: 101 }, { productId: 102 }]), 400)
}
function getProduct(pid, cb) {
  setTimeout(() => cb({ name: '机械键盘' }), 300)
}`

const stateExample = `// Promise 的三种状态演示
// 创建一个 Promise，1.5 秒后随机成功或失败

log('创建 Promise...')

const promise = new Promise((resolve, reject) => {
  log('  executor 立即执行！')
  setTimeout(() => {
    if (Math.random() > 0.5) {
      resolve('🎉 成功了！')
    } else {
      reject('💥 失败了！')
    }
  }, 1500)
})

// 查看初始状态
log('  Promise 状态: pending（进行中）')

// 处理结果
promise
  .then(value => log('  then:', value))
  .catch(err => logError('  catch:', err))

log('  Promise 已创建，等待结果中...')`
</script>
