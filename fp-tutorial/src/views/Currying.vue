<template>
  <div>
    <h1 class="page-title">函数柯里化 Currying</h1>
    <p class="page-subtitle">把一个多参数函数变成一串单参数函数 —— 面试必考</p>

    <!-- ===== 概念 ===== -->
    <h2 class="section-title">📦 什么是柯里化？</h2>
    <div class="section-content">
      <p><strong>柯里化（Currying）</strong>是把一个接收多个参数的函数，转换成一系列每次只接收<strong>一个参数</strong>的函数。</p>
      <p><code>f(a, b, c)</code> → <code>f(a)(b)(c)</code></p>
    </div>

    <CodeRunner :initial-code="basicCurrying" />

    <div class="highlight-box">
      <strong>🧠 记忆：</strong>柯里化的名字来源于数学家 <strong>Haskell Curry</strong>（Haskell 语言也是以他命名）。
      核心思想：<strong>每次只传一个参数，返回一个等待下一个参数的函数</strong>。
    </div>

    <!-- ===== 为什么要柯里化 ===== -->
    <h2 class="section-title">🤔 为什么要柯里化？</h2>
    <div class="section-content">
      <p><strong>参数复用</strong>是最主要的动机——把多参数函数拆开，可以"提前"固定一部分参数，生成更专用的函数。</p>
    </div>

    <CodeRunner :initial-code="whyCurry" />

    <div class="highlight-box success">
      <strong>🎯 柯里化的三大好处：</strong><br/>
      ① <strong>参数复用</strong>——固定常用参数，生成专用函数<br/>
      ② <strong>延迟执行</strong>——等所有参数都到齐了才真正执行<br/>
      ③ <strong>函数组合</strong>——单参数函数更容易 compose/pipe（下一章）
    </div>

    <!-- ===== 手动实现 curry ===== -->
    <h2 class="section-title">🛠️ 面试题：手动实现 curry 函数</h2>
    <div class="section-content">
      <p>这是<strong>面试最高频</strong>的手写题之一。核心思路：收集参数，参数够了就执行，不够就返回新函数继续收。</p>
    </div>

    <CodeRunner :initial-code="implementCurry" />

    <div class="highlight-box warning">
      <strong>⚠️ 实现要点：</strong><br/>
      ① 通过 <code>fn.length</code> 获取原函数的参数个数<br/>
      ② 用闭包累积每次传入的参数<br/>
      ③ 参数够了 → 调用原函数；不够 → 返回新函数继续收集<br/>
      ④ 这是经典的手写题，建议亲手敲一遍！
    </div>

    <!-- ===== 面试变体 ===== -->
    <h2 class="section-title">🎯 面试变体：无限累加</h2>
    <div class="section-content">
      <p>另一个高频变体：实现 <code>sum(1)(2)(3)()</code> 或 <code>sum(1)(2)(3)</code> 形式的无限累加。</p>
    </div>

    <CodeRunner :initial-code="infiniteSum" />

    <!-- ===== 实际应用 ===== -->
    <h2 class="section-title">🛠️ 实际应用场景</h2>

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">场景 1：日志函数</h3>
    <CodeRunner :initial-code="logCurry" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">场景 2：请求工具</h3>
    <CodeRunner :initial-code="requestCurry" />

    <h2 class="section-title">📋 总结</h2>
    <table class="data-table">
      <thead><tr><th>概念</th><th>形式</th><th>本质</th></tr></thead>
      <tbody>
        <tr><td>普通调用</td><td><code>fn(a, b, c)</code></td><td>一次性传所有参数</td></tr>
        <tr><td>柯里化</td><td><code>fn(a)(b)(c)</code></td><td>每次一个参数，逐步"配置"</td></tr>
        <tr><td>偏函数</td><td><code>fn(a, b)(c)</code></td><td>一次传几个都行（下一章）</td></tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const basicCurrying = `// 普通函数：一次传三个参数
function add(a, b, c) {
  return a + b + c
}
log('普通:', add(1, 2, 3))  // 6

// 柯里化版本：每次传一个参数
function addCurried(a) {
  return function(b) {
    return function(c) {
      return a + b + c
    }
  }
}
log('柯里化:', addCurried(1)(2)(3))  // 6

// 中间可以"暂停"：
const add1 = addCurried(1)    // 固定 a=1
const add1and2 = add1(2)      // 固定 b=2
log('最后一步:', add1and2(3))  // c=3，执行！

// add1 和 add1and2 都是"部分配置"的函数
// 这就是"参数复用"`

const whyCurry = `// 没有柯里化：每次都要传所有参数
function greet(greeting, name) {
  return greeting + ', ' + name + '!'
}
log(greet('Hello', 'Alice'))
log(greet('Hello', 'Bob'))
log(greet('Hello', 'Charlie'))
// "Hello" 重复了 3 次！

// ✅ 柯里化后：复用 greeting
function greetCurry(greeting) {
  return function(name) {
    return greeting + ', ' + name + '!'
  }
}

const sayHello = greetCurry('Hello')
const sayHi = greetCurry('Hi')

log(sayHello('Alice'))    // Hello, Alice!
log(sayHello('Bob'))      // Hello, Bob!
log(sayHi('Charlie'))     // Hi, Charlie!

// 更实用：把 addEventListener 柯里化
const onClick = (selector) => (handler) => {
  document.querySelector(selector)?.addEventListener('click', handler)
}

// ---- 怎么用？拆成两步看，体会"参数复用" ----
// 准备两个真实按钮，方便下面验证（click 会触发真正的事件）
const btnA = document.createElement('button')
btnA.id = 'btn-a'
const btnB = document.createElement('button')
btnB.id = 'btn-b'
document.body.append(btnA, btnB)

// ① 先固定 selector，得到两个"绑定器"：选择器字符串只写一次
const bindA = onClick('#btn-a')
const bindB = onClick('#btn-b')

// ② 之后只管传 handler，不用再重复写 querySelector('#btn-a')
bindA(() => log('👆 点击了 A'))
bindA(() => log('👆 A 的第二个 handler'))  // 同一个选择器可绑多个
bindB(() => log('👆 点击了 B'))

// 验证：模拟点击（.click() 同步触发已注册的所有 handler）
btnA.click()   // → 👆 点击了 A、👆 A 的第二个 handler
btnB.click()   // → 👆 点击了 B

// 清理演示按钮，不污染页面
btnA.remove()
btnB.remove()

// 好处：传统写法要给 #btn-a 绑 5 个事件，就得写 5 遍 querySelector('#btn-a')；
// 柯里化后 bindA = onClick('#btn-a') 只算一次，之后直接 bindA(handler) 复用`

const implementCurry = `// 🔥 面试高频：手动实现 curry
function curry(fn) {
  // 返回一个"参数收集器"
  return function curried(...args) {
    // 参数够了？直接执行
    if (args.length >= fn.length) {
      return fn(...args)
    }
    // 参数不够？返回新函数继续收
    return function(...more) {
      return curried(...args, ...more)
    }
  }
}

// 测试
function sum(a, b, c) {
  return a + b + c
}

const curriedSum = curry(sum)

log(curriedSum(1)(2)(3))       // 6
log(curriedSum(1, 2)(3))       // 6 — 也可以一次传多个
log(curriedSum(1)(2, 3))       // 6
log(curriedSum(1, 2, 3))       // 6 — 一次全传也可以

// 关键：fn.length 返回"函数声明的形参个数"，curry 就是靠它判断"参数收够了没"
log('sum.length =', sum.length)  // 3

// ---- 但 length 有两条"例外"，面试常考 ----

// 例外①：只数到「第一个带默认值的参数」为止，它和它后面的都不算
function f(a, b = 1, c) {}
log('f.length =', f.length)  // 1 —— 因为 b 有默认值，b、c 都不算

// 例外②：...rest 参数不计数
function g(a, b, ...rest) {}
log('g.length =', g.length)  // 2 —— 只有 a、b，rest 不算

// 箭头函数其实也有 length，规则和普通函数完全一样
const arrow = (a, b) => a + b
log('arrow.length =', arrow.length)  // 2

const withRest = (...args) => args   // 形参全是 rest
log('withRest.length =', withRest.length)  // 0

// ⚠️ 为什么这很重要：如果被柯里化的函数用了默认值或 rest，
// fn.length 就会"算少了"，curry 会提前误判"参数已经够了"，
// 没等参数真正传齐就提前执行 —— 这就是手写 curry 最大的坑`

const infiniteSum = `// 🎯 变体：无限累加 sum(1)(2)(3)...
// 方式 1：通过空括号调用 sum(1)(2)()
function sum1(a) {
  return function(b) {
    if (b !== undefined) {
      return sum1(a + b)  // 继续累加
    }
    return a  // 空括号 → 返回结果
  }
}

log('方式1:', sum1(1)(2)(3)())  // 6

// 方式 2：自动转原始值 — 重写 valueOf
function sum2(a) {
  const fn = function(b) {
    return sum2(a + b)
  }
  fn.valueOf = function() {
    return a  // 当需要数字时，返回累加值
  }
  return fn
}

// JS 在做运算或 log 时会自动调用 valueOf
log('方式2:', +sum2(1)(2)(3))  // 6（+ 触发 valueOf）

// 方式 3：sum(1)(2)(3) == 6 直接比较
// 利用 valueOf + 隐式转换，== 松散比较时自动调用
log('方式2 == 6:', sum2(1)(2)(3) == 6)  // true`

const logCurry = `// 📝 应用：柯里化的日志函数
function log(level) {
  return function(module) {
    return function(message) {
      // 只在真正调用时才执行
      return '[' + level + '] [' + module + '] ' + message
    }
  }
}

// 提前配置好 level 和 module
const apiError = log('ERROR')('API')
const uiWarn = log('WARN')('UI')

// 真正使用时只需要传 message
log(apiError('请求超时'))
log(apiError('服务器 500'))
log(uiWarn('颜色值不合法'))

// 好处：模块和级别只配置一次
// 调用时简洁且统一格式`

const requestCurry = `// 🌐 应用：柯里化的 HTTP 请求工具
function request(method) {
  return function(baseURL) {
    return function(path) {
      return function(data) {
        // 模拟请求
        return {
          method: method,
          url: baseURL + path,
          data: data,
          full: method + ' ' + baseURL + path
        }
      }
    }
  }
}

// 配置基础参数
const getV1 = request('GET')('https://api.example.com/v1')
const postV1 = request('POST')('https://api.example.com/v1')

// 配置具体路径
const getUsers = getV1('/users')
const createUser = postV1('/users')

// 最后一步：指定具体数据
log(getUsers({ page: 1 }))
log(createUser({ name: 'Alice', email: 'alice@example.com' }))

// 链式配置，每一层只关注一个参数
// 这种方式在 Redux 中间件等场景很常见`
</script>
