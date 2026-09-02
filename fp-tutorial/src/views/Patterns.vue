<template>
  <div>
    <h1 class="page-title">实战模式</h1>
    <p class="page-subtitle">闭包和高阶函数在日常开发中最常见的应用模式</p>

    <!-- ===== Debounce ===== -->
    <h2 class="section-title">① 防抖 Debounce</h2>
    <div class="section-content">
      <p><strong>防抖</strong>：在事件触发 n 秒后才执行，如果 n 秒内再次触发，则<strong>重新计时</strong>。</p>
      <p>典型场景：搜索框输入联想、窗口 resize、按钮防重复提交。</p>
    </div>

    <CodeRunner :initial-code="debounceCode" />

    <div class="highlight-box">
      <strong>🔑 原理：</strong>每次调用都清掉上一个 timer，重新开始计时。用<strong>闭包保存 timer 变量</strong>。
    </div>

    <!-- ===== Throttle ===== -->
    <h2 class="section-title">② 节流 Throttle</h2>
    <div class="section-content">
      <p><strong>节流</strong>：在 n 秒内最多执行一次，无论触发多少次。就像水龙头 — 阀门关小了，流量就固定了。</p>
      <p>典型场景：滚动事件、鼠标移动、游戏中的射击频率。</p>
    </div>

    <CodeRunner :initial-code="throttleCode" />

    <div class="highlight-box warning">
      <strong>⚠️ Debounce vs Throttle：</strong><br/>
      • <strong>防抖</strong>："等你停下来再做" → 搜索框输入<br/>
      • <strong>节流</strong>："每隔一段时间做一次" → 滚动监听<br/>
      一个关注<strong>最后一次</strong>，一个关注<strong>频率控制</strong>。
    </div>

    <!-- ===== Memoization ===== -->
    <h2 class="section-title">③ 记忆化 Memoization</h2>
    <div class="section-content">
      <p><strong>记忆化</strong>：把函数的<strong>计算结果缓存</strong>起来，同样的参数再次传入时直接返回缓存结果，避免重复计算。</p>
    </div>

    <CodeRunner :initial-code="memoCode" />

    <div class="highlight-box success">
      <strong>💡 应用场景：</strong>递归（如斐波那契）、复杂计算、重复 API 调用。
      React 的 <code>useMemo</code> 和 <code>useCallback</code> 本质也是记忆化。
    </div>

    <div class="highlight-box warning">
      <strong>③-A 进阶：支持 <code>this</code> 的 memoize</strong><br/>
      上面是给<strong>纯函数</strong>用的（不关心 <code>this</code>，所以直接 <code>fn(...args)</code>）。
      如果被缓存的函数是<strong>对象方法</strong>、内部依赖 <code>this</code>，就得把 <code>this</code> 一起拼进缓存 key，并用 <code>apply</code> / <code>bind</code> 透传 <code>this</code>。👇
    </div>

    <CodeRunner :initial-code="memoThisCode" />

    <!-- ===== Once ===== -->
    <h2 class="section-title">④ Once — 只执行一次</h2>
    <div class="section-content">
      <p>确保函数<strong>只执行一次</strong>，后续调用直接返回第一次的结果。常用于初始化、单例模式。</p>
    </div>

    <CodeRunner :initial-code="onceCode" />

    <!-- ===== 实战组合 ===== -->
    <h2 class="section-title">⑤ 综合实战：把所有技法组合起来</h2>
    <div class="section-content">
      <p>下面演示如何用闭包、高阶函数、柯里化、pipe 等组合解决一个实际场景。</p>
    </div>

    <CodeRunner :initial-code="comprehensive" />

    <!-- ===== 总结 ===== -->
    <h2 class="section-title">📋 四大模式速查</h2>
    <table class="data-table">
      <thead>
        <tr><th>模式</th><th>一句话</th><th>面试关键词</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>防抖 debounce</strong></td><td>等你停下来再做</td><td>搜索框、clearTimeout 重设</td></tr>
        <tr><td><strong>节流 throttle</strong></td><td>每 n 秒最多做一次</td><td>滚动、时间戳/定时器</td></tr>
        <tr><td><strong>记忆化 memoize</strong></td><td>算过的就记住</td><td>缓存对象、JSON.stringify key</td></tr>
        <tr><td><strong>once</strong></td><td>只做一次</td><td>标志位 + 闭包</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🎉 恭喜学完！</strong>回顾一下你掌握的知识：<br/>
      闭包 → 高阶函数 → 柯里化 → 偏函数 & 组合 → 实战模式<br/>
      这些都是<strong>同一个核心思想</strong>的不同表现：<strong>函数是可以被操作、组合、复用的值</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const debounceCode = `// 🔥 手写防抖（debounce）
function debounce(fn, delay) {
  let timer = null  // 闭包保存 timer
  return function(...args) {
    clearTimeout(timer)  // 清掉上一个
    timer = setTimeout(() => {
      fn.apply(this, args)  // 延迟执行
    }, delay)
  }
}

// 模拟搜索框输入
function search(keyword) {
  log('🔍 搜索:', keyword)
}

const debouncedSearch = debounce(search, 500)

log('模拟快速输入...')
debouncedSearch('闭')    // 被取消
debouncedSearch('闭包')  // 被取消
debouncedSearch('闭包实') // 被取消
// 500ms 后只执行最后一次
setTimeout(() => {
  log('（只有最后一次真正执行了）')
}, 600)

// 实际使用：input.addEventListener('input',
//   debounce(e => fetch('/search?q=' + e.target.value), 300)
// )`

const throttleCode = `// 🔥 手写节流（throttle）— 时间戳版
function throttle(fn, interval) {
  let lastTime = 0  // 闭包保存上次执行时间
  return function(...args) {
    const now = Date.now()
    if (now - lastTime >= interval) {
      lastTime = now
      fn.apply(this, args)
    }
  }
}

// 模拟滚动事件（间隔 200ms 才执行一次）
let count = 0
function onScroll() {
  log('📜 滚动事件触发 #' + (++count))
}

const throttledScroll = throttle(onScroll, 200)

log('模拟快速触发 5 次（间隔 50ms）...')
throttledScroll()  // ✅ 执行
setTimeout(() => throttledScroll(), 50)   // ❌ 跳过
setTimeout(() => throttledScroll(), 100)  // ❌ 跳过
setTimeout(() => throttledScroll(), 150)  // ❌ 跳过
setTimeout(() => throttledScroll(), 250)  // ✅ 执行（过了 200ms）

// 实际使用：
// window.addEventListener('scroll',
//   throttle(() => { /* 更新 UI */ }, 200)
// )`

const memoCode = `// 🔥 手写记忆化（memoize）
function memoize(fn) {
  const cache = new Map()  // 闭包保存缓存
  return function(...args) {
    const key = JSON.stringify(args)  // 参数序列化为 key
    if (cache.has(key)) {
      log('🎯 缓存命中！直接返回')
      return cache.get(key)
    }
    log('💻 计算中...')
    const result = fn(...args)
    cache.set(key, result)
    return result
  }
}

// 斐波那契：不用 memo 会重复计算很多次
let fibCount = 0
function fibonacci(n) {
  fibCount++
  if (n <= 1) return n
  return fib(n - 1) + fib(n - 2)
}

// 不记忆化 — 计算 fib(30) 需要 ~270万次调用
const fib = memoize(fibonacci)

log('fib(30) =', fib(30))
log('实际计算次数:', fibCount)

// 有 memoize 后，每个 n 只计算一次
// 大量重复计算被跳过！
// 面试时能讲清楚这个，印象分会很高`

const memoThisCode = `// 🔥 进阶：支持 this 的 memoize —— 把 this 也拼进缓存 key
// 适用场景：被缓存的函数是「对象方法」，内部依赖 this

function memoizeThis(fn) {
  const cache = new Map()
  return function(...args) {
    // 关键①：key 同时包含「this 是谁」和「参数是什么」
    const key = JSON.stringify([this, args])
    if (cache.has(key)) {
      log('🎯 缓存命中！直接返回')
      return cache.get(key)
    }
    log('💻 计算中...')
    // 关键②：调用原函数时，把 this 透传进去
    // 两种等价写法，任选其一：
    //   fn.apply(this, args)      —— 直接调用（最常用）
    //   fn.bind(this, ...args)()  —— 先绑定 this 和参数，再调用
    // ⚠️ bind 的 args 必须展开成 ...args，否则整个数组会被当成「单个参数」传进去！
    const result = fn.apply(this, args)
    cache.set(key, result)
    return result
  }
}

// ---- 测试：两个对象，参数相同但 this 不同 ----
const objA = {
  base: 1,
  calc: memoizeThis(function (x) { return this.base + x })
}
const objB = {
  base: 100,
  calc: memoizeThis(function (x) { return this.base + x })
}

log('A.calc(1) =', objA.calc(1))  // 💻 计算中... → 1 + 1 = 2
log('A.calc(1) =', objA.calc(1))  // 🎯 缓存命中 → 2

log('B.calc(1) =', objB.calc(1))  // 💻 计算中... → 100 + 1 = 101（this 不同，不撞 A 的缓存）
log('B.calc(1) =', objB.calc(1))  // 🎯 缓存命中 → 101

// 对比：如果 key 只拼 args（不拼 this），
// 上面 B.calc(1) 会错误命中 A 的缓存，返回 2 而不是 101！`

const onceCode = `// 🔥 手写 once — 函数只执行一次
function once(fn) {
  let called = false      // 闭包标志位
  let result = undefined  // 闭包缓存结果
  return function(...args) {
    if (!called) {
      called = true
      result = fn.apply(this, args)
    }
    return result  // 后续调用直接返回第一次的结果
  }
}

// 测试：初始化函数（如创建数据库连接）
let initCount = 0
function initialize() {
  initCount++
  log('✅ 初始化完成！调用次数:', initCount)
  return { db: 'connected' }
}

const init = once(initialize)

log(init())  // ✅ 初始化完成！调用次数: 1
log(init())  // 不执行，返回缓存结果
log(init())  // 不执行，返回缓存结果

// 另一种用法：once 确保事件处理只绑一次
// button.addEventListener('click', once(() => {
//   log('这个按钮只能点一次')
// }))`

const comprehensive = `// 🧩 综合：搜索 + 防抖 + 管道处理 + 缓存
// 场景：用户输入 → 防抖 → 格式化 → 搜索 → 缓存结果

// 工具函数（参考前几章）
const pipe = (...fns) => x => fns.reduce((v, f) => f(v), x)
const debounce = (fn, delay) => {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}
const memoize = (fn) => {
  const cache = new Map()
  return (...args) => {
    const key = JSON.stringify(args)
    if (cache.has(key)) { log('  🎯 缓存命中'); return cache.get(key) }
    log('  💻 实际搜索')
    const r = fn(...args)
    cache.set(key, r)
    return r
  }
}

// 处理步骤（每个都是纯函数）
const trim = s => s.trim().toLowerCase()
const addWildcard = s => '*' + s + '*'
const search = memoize(q => ({ q, results: ['结果1', '结果2'] }))

// 组合成搜索管道
const searchPipeline = pipe(trim, addWildcard, search)

// 加上防抖
const debouncedSearch = debounce(q => {
  log('🔍 搜索:', q)
  log(searchPipeline(q))
}, 300)

log('模拟用户快速输入:')
debouncedSearch(' Clo')
debouncedSearch(' Clos')
debouncedSearch(' Closure')
// 只有最后一次生效！

setTimeout(() => debouncedSearch(' Closure'), 500)
// Closure 会被缓存，第二次直接命中缓存

// 这就是实际项目中前端搜索的实现原理！
// 闭包 + 高阶函数 + pipe/memoize/debounce 组合`
</script>
