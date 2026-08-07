<template>
  <div>
    <h1 class="page-title">闭包 Closures</h1>
    <p class="page-subtitle">JavaScript 最强大的特性之一 —— 函数"记住"了它的出生地</p>

    <!-- ===== 什么是闭包 ===== -->
    <h2 class="section-title">📦 什么是闭包？</h2>
    <div class="section-content">
      <p><strong>闭包 = 函数 + 函数能访问的外部变量（词法环境）</strong></p>
      <p>一个函数在它被定义时的作用域之外被调用，仍然能"记住"并访问它定义时所在作用域的变量。这就是闭包。</p>
    </div>

    <CodeRunner :initial-code="basicClosure" />

    <div class="highlight-box">
      <strong>🔑 关键点：</strong>JavaScript 的函数作用域是<strong>静态的（词法作用域）</strong>——
      函数能访问哪些变量，取决于它<strong>写在哪里</strong>，而不是<strong>在哪里被调用</strong>。
    </div>

    <!-- ===== 词法作用域 ===== -->
    <h2 class="section-title">🔬 词法作用域（Lexical Scope）</h2>
    <div class="section-content">
      <p>JS 引擎通过<strong>作用域链</strong>查找变量：先在当前函数作用域找 → 再到外层找 → 一直到全局。</p>
    </div>

    <CodeRunner :initial-code="scopeChain" />

    <div class="highlight-box warning">
      <strong>⚠️ 常见误区：</strong>闭包保存的是<strong>变量的引用</strong>，而不是值的快照。
      这就是经典的 for 循环 + setTimeout 陷阱的原因。
    </div>

    <!-- ===== 经典面试题 ===== -->
    <h2 class="section-title">🎯 经典面试题：for 循环 + setTimeout</h2>

    <CodeRunner :initial-code="loopTrap" />

    <div class="section-content" style="margin-top: 12px;">
      <p>上面的代码输出了 <code>3 3 3</code> 而不是 <code>0 1 2</code>，因为 <code>var</code> 没有块级作用域，所有回调共享同一个 <code>i</code>。</p>
      <p><strong>三种修复方法：</strong></p>
    </div>

    <CodeRunner :initial-code="loopFix" />

    <!-- ===== 实际应用 ===== -->
    <h2 class="section-title">🛠️ 闭包的实际应用</h2>

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">应用 1：私有变量 / 模块模式</h3>
    <div class="section-content">
      <p>在没有 class 的年代，闭包是实现私有变量的唯一方式。至今仍然非常有用。</p>
    </div>

    <CodeRunner :initial-code="privateVar" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">应用 2：函数缓存（Memoization 前身）</h3>
    <CodeRunner :initial-code="cacheClosure" />

    <!-- ===== 总结表格 ===== -->
    <h2 class="section-title">📋 闭包核心要点</h2>
    <table class="data-table">
      <thead>
        <tr><th>要点</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td>产生条件</td><td>函数内部定义了函数，且内部函数引用了外部函数的变量</td></tr>
        <tr><td>本质</td><td>函数 + 其词法环境的引用</td></tr>
        <tr><td>保存的是什么</td><td>变量的<strong>引用</strong>，不是值的快照</td></tr>
        <tr><td>内存影响</td><td>闭包会让外部变量无法被 GC 回收，需注意内存泄漏</td></tr>
        <tr><td>最常见场景</td><td>回调函数、事件监听、模块模式、高阶函数</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>闭包就是"函数带着它的背包（外部变量）到处跑"。
      面试时，一定要能说清楚 for + setTimeout 的经典问题和三种解法。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const basicClosure = `// 最简单的闭包示例
function outer() {
  const name = '闭包变量'
  function inner() {
    log(name)  // inner 访问了 outer 的变量
  }
  return inner
}

const fn = outer()  // outer 执行完毕
fn()  // 但 fn 仍然能访问 name！
// 输出：闭包变量

// 图解：
// outer() 执行完 → 按理 name 该被销毁
// 但 inner 被返回并持有 name 的引用
// → name 不会被 GC 回收 → 这就是闭包`

const scopeChain = `// 作用域链：由内向外查找变量
const global = '全局'

function outer() {
  const outerVar = '外层'

  function middle() {
    const middleVar = '中层'

    function inner() {
      const innerVar = '内层'
      // 可以访问整条作用域链！
      log(innerVar)   // 自己的
      log(middleVar)  // 往上一层
      log(outerVar)   // 再往上一层
      log(global)     // 一直到全局
    }

    inner()
  }

  middle()
}

outer()
// 输出顺序：内层 → 中层 → 外层 → 全局`

const loopTrap = `// ❌ 经典陷阱：输出什么？
for (var i = 0; i < 3; i++) {
  setTimeout(function() {
    log(i)  // 输出??
  }, 100)
}
// 输出：3 3 3（不是 0 1 2！）

// 原因：var 没有块级作用域
// setTimeout 回调执行时，循环早已结束
// i 已经变成 3，所有回调看到的都是同一个 i`

const loopFix = `// ✅ 解法 1：用 let（块级作用域）
log('--- let 解法 ---')
for (let i = 0; i < 3; i++) {
  setTimeout(() => log(i), 100)
}
// 每次迭代 i 都是新的绑定
// 输出：0 1 2

// ✅ 解法 2：闭包 + IIFE
log('--- IIFE 解法 ---')
for (var i = 0; i < 3; i++) {
  (function(j) {
    setTimeout(() => log(j), 200)
  })(i)  // 把 i 的值传给 j，j 被闭包"锁定"
}
// 输出：0 1 2

// ✅ 解法 3：用 forEach（天然闭包）
log('--- forEach 解法 ---')
;[0, 1, 2].forEach(i => {
  setTimeout(() => log(i), 300)
})
// 输出：0 1 2

// 三种解法的本质都一样：让每个回调
// 拥有自己独立的变量副本`

const privateVar = `// 🔒 用闭包实现私有变量
function createCounter() {
  let count = 0  // 私有变量，外部无法直接访问

  return {
    increment() {
      count++          // 闭包访问 count
      return count
    },
    decrement() {
      count--
      return count
    },
    get value() {      // 只读访问
      return count
    }
  }
}

const counter = createCounter()
log(counter.increment())  // 1
log(counter.increment())  // 2
log(counter.decrement())  // 1
log(counter.value)        // 1

// 外部无法直接修改 count：
// counter.count = 100   无效！count 是私有的
log(counter.value)        // 还是 1

// 每个实例的 count 是独立的：
const c2 = createCounter()
log(c2.increment())       // 1（不影响 counter）`

const cacheClosure = `// 📦 用闭包实现简单的缓存
function createCache() {
  const cache = {}  // 闭包"背包"

  return function(n) {
    if (cache[n] !== undefined) {
      log('🎯 命中缓存:', n, '→', cache[n])
      return cache[n]
    }
    log('💻 计算中:', n)
    const result = n * n  // 模拟耗时计算
    cache[n] = result
    return result
  }
}

const compute = createCache()
compute(10)  // 计算中 → 100
compute(10)  // 命中缓存 → 100
compute(5)   // 计算中 → 25
compute(5)   // 命中缓存 → 25

// 这就是 memoization 的雏形！`
</script>
