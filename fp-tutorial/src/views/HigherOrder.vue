<template>
  <div>
    <h1 class="page-title">高阶函数 Higher-Order Functions</h1>
    <p class="page-subtitle">操作函数的函数 —— 函数式编程的核心抽象能力</p>

    <!-- ===== 定义 ===== -->
    <h2 class="section-title">📦 什么是高阶函数？</h2>
    <div class="section-content">
      <p>高阶函数（HOF）是满足<strong>至少一个</strong>以下条件的函数：</p>
      <ul style="margin: 12px 0 12px 24px; line-height: 2;">
        <li>接收一个或多个函数作为<strong>参数</strong></li>
        <li>返回一个<strong>函数</strong>作为结果</li>
      </ul>
      <p>高阶函数让你在更高层次上操作行为，而不是操作数据。</p>
    </div>

    <div class="grid-2">
      <div class="highlight-box">
        <strong>作为参数：</strong><br/>
        • <code>Array.map(fn)</code><br/>
        • <code>Array.filter(fn)</code><br/>
        • <code>Array.reduce(fn)</code><br/>
        • <code>addEventListener('click', fn)</code>
      </div>
      <div class="highlight-box success">
        <strong>作为返回值：</strong><br/>
        • <code>Function.prototype.bind()</code><br/>
        • 函数工厂 / 装饰器<br/>
        • 柯里化函数<br/>
        • React 的 HOC（高阶组件）
      </div>
    </div>

    <!-- ===== 作为参数 ===== -->
    <h2 class="section-title">① 函数作为参数——手写 map / filter / reduce</h2>
    <div class="section-content">
      <p>这三个方法是面试手写高频考点，理解了它们就理解了"把逻辑作为参数传递"的精髓。</p>
    </div>

    <CodeRunner :initial-code="handwriteArray" />

    <div class="highlight-box">
      <strong>💡 核心思想：</strong>把<strong>做什么</strong>（回调函数）和<strong>怎么遍历</strong>（map/filter/reduce 的逻辑）分离开。
      这就是函数式抽象的力量。
    </div>

    <!-- ===== 作为返回值 ===== -->
    <h2 class="section-title">② 函数作为返回值——函数工厂</h2>
    <div class="section-content">
      <p>一个函数可以根据参数，动态<strong>创建</strong>并返回不同的函数。这是消除重复代码的利器。</p>
    </div>

    <CodeRunner :initial-code="functionFactory" />

    <!-- ===== 装饰器模式 ===== -->
    <h2 class="section-title">③ 装饰器模式——给函数"加料"</h2>
    <CodeRunner :initial-code="decorator" />

    <!-- ===== AOP 切面 ===== -->
    <h2 class="section-title">④ 面向切面编程（AOP）</h2>
    <div class="section-content">
      <p>在<strong>不修改原函数</strong>的情况下，给函数添加日志、计时、权限校验等横切关注点。</p>
    </div>

    <CodeRunner :initial-code="aop" />

    <div class="highlight-box">
      <strong>💡 和装饰器的区别：</strong>代码上它们都是"包裹函数"，区别在<strong>意图</strong>——装饰器是"给某个函数加能力"，AOP 是"把横切关注点抽离出来集中管理"。
      上面的 <code>withAOP</code> 只是手动逐个包裹，还没体现 AOP 真正的威力。完整意义的 AOP 还需要两个装饰器不具备的概念：
      <strong>切面（Aspect）</strong>和<strong>切点（Pointcut）</strong>。👇
    </div>

    <div class="highlight-box success">
      <strong>④-A 进阶：切面（Aspect）+ 切点（Pointcut）+ 批量织入</strong><br/>
      <strong>一处定义、批量生效</strong>——不再是逐个手动包裹，而是"切面集中打包 + 切点声明式匹配 + 一次性织入整个模块"。
    </div>

    <CodeRunner :initial-code="aopAdvanced" />

    <h2 class="section-title">📋 总结</h2>
    <table class="data-table">
      <thead><tr><th>模式</th><th>作用</th><th>本质</th></tr></thead>
      <tbody>
        <tr><td>函数作参数</td><td>map/filter/reduce</td><td>把"做什么"抽离成回调</td></tr>
        <tr><td>函数作返回值</td><td>工厂 / 装饰器 / AOP</td><td>根据参数动态生成行为</td></tr>
        <tr><td>两者结合</td><td>柯里化 / compose</td><td>灵活组合，是后续章节的基础</td></tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const handwriteArray = `// 🔥 手写 map / filter / reduce
// 理解原理，面试不慌！

// ---- 手写 map ----
function myMap(arr, fn) {
  const result = []
  for (let i = 0; i < arr.length; i++) {
    result.push(fn(arr[i], i, arr))
  }
  return result
}

log('map:', myMap([1, 2, 3], x => x * 2))
// → [2, 4, 6]

// ---- 手写 filter ----
function myFilter(arr, fn) {
  const result = []
  for (let i = 0; i < arr.length; i++) {
    if (fn(arr[i], i, arr)) {
      result.push(arr[i])
    }
  }
  return result
}

log('filter:', myFilter([1, 2, 3, 4, 5], x => x % 2 === 0))
// → [2, 4]

// ---- 手写 reduce ----
function myReduce(arr, fn, initial) {
  let acc = initial
  for (let i = 0; i < arr.length; i++) {
    acc = fn(acc, arr[i], i, arr)
  }
  return acc
}

log('reduce:', myReduce([1, 2, 3, 4], (acc, x) => acc + x, 0))
// → 10

// 三者都遵循：把"做什么"（回调）传给"怎么遍历"（迭代逻辑）`

const functionFactory = `// 🏭 函数工厂：根据参数返回不同的函数
function multiply(factor) {
  // 返回一个新函数，闭包捕获了 factor
  return function(number) {
    return number * factor
  }
}

const double = multiply(2)
const triple = multiply(3)

log('double(5):', double(5))   // 10
log('triple(5):', triple(5))   // 15

// ---- 实战：日志级别工厂 ----
function createLogger(level) {
  const prefix = '[' + level.toUpperCase() + ']'
  return function(msg) {
    log(prefix, msg)
  }
}

const info = createLogger('info')
const warn = createLogger('warn')
const error = createLogger('error')

info('服务器启动')
warn('磁盘空间不足')
error('数据库连接失败')

// 这就是柯里化的雏形！下一章会详细展开`

const decorator = `// 🎨 装饰器：给函数添加功能，不修改原函数
function withLogging(fn, name) {
  return function(...args) {
    log('→ 调用', name, '参数:', ...args)
    const result = fn(...args)
    log('← 返回', name, '结果:', result)
    return result
  }
}

// 原函数——纯业务逻辑
function add(a, b) { return a + b }
function multiply(a, b) { return a * b }

// 装饰后的函数——自动带日志
const loggedAdd = withLogging(add, 'add')
const loggedMultiply = withLogging(multiply, 'multiply')

loggedAdd(3, 5)
loggedMultiply(4, 7)
// 业务逻辑和日志逻辑完全分离！`

const aop = `// ⚡ AOP 切面：在函数执行前后插入逻辑
function withAOP(fn) {
  return function(...args) {
    // 前置切面：权限校验
    log('🔒 前置：权限校验...')

    const start = performance.now()
    const result = fn(...args)
    const elapsed = Math.round(performance.now() - start)

    // 后置切面：性能监控
    log('⏱ 后置：执行耗时', elapsed + 'ms')

    return result
  }
}

// 纯业务函数，不需要关心"切面"逻辑
function fetchUserData(id) {
  // 模拟数据获取
  return { id, name: '用户' + id, role: 'admin' }
}

const fetchWithAOP = withAOP(fetchUserData)

const user = fetchWithAOP(42)
log('业务数据:', user)

// 权限校验、日志、计时等横切关注点
// 和业务逻辑完全解耦！`

const aopAdvanced = `// ⚡ AOP 进阶：切面(Aspect) + 切点(Pointcut) + 批量织入
// 真正的 AOP 是"一处定义、批量生效"，而不是逐个手动包裹

// ---- 1️⃣ 定义切面：把横切关注点集中打包 ----
const loggingAspect = {
  // 前置 advice：在目标函数执行前触发
  before(ctx) {
    log('🔒 [前置]', ctx.method, '权限校验通过')
  },
  // 后置 advice：在目标函数执行后触发
  after(ctx) {
    log('⏱ [后置]', ctx.method, '耗时', ctx.elapsed + 'ms')
  },
}

// ---- 2️⃣ 织入(weave)：把切面套到单个函数上 ----
function weave(fn, method, aspect) {
  return function(...args) {
    const ctx = { method, args }
    aspect.before?.(ctx)              // 前置切面
    const start = performance.now()
    const result = fn(...args)        // 核心业务
    ctx.elapsed = Math.round(performance.now() - start)
    aspect.after?.(ctx)               // 后置切面
    return result
  }
}

// ---- 3️⃣ 切点(Pointcut)：声明式匹配哪些方法要被切 ----
function applyAspect(obj, aspect, pointcut) {
  const wrapped = {}
  Object.keys(obj).forEach(key => {
    const isFn = typeof obj[key] === 'function'
    // pointcut.test(key) 决定这个函数是否被织入
    wrapped[key] = isFn && pointcut.test(key)
      ? weave(obj[key], key, aspect)
      : obj[key]
  })
  return wrapped
}

// ---- 业务模块：纯业务，对 AOP 一无所知 ----
const orderService = {
  createOrder(price) { return { id: 1001, price } },
  payOrder(id) { return '支付成功' },
  refundOrder(id) { return '已退款' },
  getOrder(id) { return { id, status: 'paid' } },
}

// 切点：只切「敏感操作」——create/pay/refund 开头；get* 是只读查询，不记日志
const sensitivePointcut = /^(create|pay|refund)/

// 一处织入、批量生效：敏感操作自动带上日志，getOrder 保持原样
const secured = applyAspect(orderService, loggingAspect, sensitivePointcut)

log('--- 敏感操作（被切面织入） ---')
secured.createOrder(99.9)
secured.payOrder(1001)
secured.refundOrder(1001)

log('--- 只读查询（未被切） ---')
log(secured.getOrder(1001))

// 对比上面 withAOP：那里是手动逐个包；这里是"规则 + 集中切面"一次套到整个模块`
</script>
