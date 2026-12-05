<template>
  <div>
    <h1 class="page-title">偏函数 & 函数组合</h1>
    <p class="page-subtitle">参数的部分应用 + 把函数像管道一样串联起来</p>

    <!-- ===== 偏函数 ===== -->
    <h2 class="section-title">📦 偏函数（Partial Application）</h2>
    <div class="section-content">
      <p><strong>偏函数</strong>和柯里化很像：都是固定部分参数。区别是：</p>
      <ul style="margin: 12px 0 12px 24px; line-height: 2;">
        <li><strong>柯里化</strong>：每次严格传一个参数，<code>f(a)(b)(c)</code></li>
        <li><strong>偏函数</strong>：一次可以固定任意多个参数，<code>f(a, b)(c)</code> 也 OK</li>
      </ul>
    </div>

    <CodeRunner :initial-code="partialBasic" />

    <!-- ===== bind ===== -->
    <h2 class="section-title">⚡ Function.prototype.bind —— JS 内置偏函数</h2>
    <div class="section-content">
      <p><code>bind</code> 不仅可以绑定 <code>this</code>，还可以预设参数。这是 JS 内置的偏函数工具。</p>
    </div>

    <CodeRunner :initial-code="bindPartial" />

    <!-- ===== compose / pipe ===== -->
    <h2 class="section-title">🔗 函数组合（Compose / Pipe）</h2>
    <div class="section-content">
      <p>把多个函数<strong>串联</strong>成一个，前一个函数的输出变成后一个函数的输入。就像流水线一样。</p>
      <p><strong>compose</strong> 从右向左执行，<strong>pipe</strong> 从左向右执行。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 430"
        role="img"
        aria-label="函数组合管道：数据经过 fn1、fn2、fn3 依次变换，最终得到结果"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="430" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="compY(0)"
          x2="52"
          :y2="compY(compSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in compSteps" :key="step.num">
          <rect
            x="88"
            :y="compY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="compY(i) - 31" width="6" height="62" rx="3" fill="#6366f1" />
          <circle cx="52" :cy="compY(i)" r="18" fill="#6366f1" />
          <text
            x="52"
            :y="compY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="compY(i) - 9"
            dominant-baseline="central"
            fill="#4338ca"
            font-family="'JetBrains Mono', 'Fira Code', monospace"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="compY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <CodeRunner :initial-code="composePipe" />

    <div class="highlight-box">
      <strong>🔑 关键规则：</strong>函数组合要求每个函数的<strong>输出类型</strong>和下个函数的<strong>输入类型</strong>匹配。
      这就是为什么柯里化（单参数函数）天然适合函数组合。
    </div>

    <!-- ===== 实战管道 ===== -->
    <h2 class="section-title">🛠️ 实战：数据处理管道</h2>
    <CodeRunner :initial-code="dataPipeline" />

    <!-- ===== 中间件模式 ===== -->
    <h2 class="section-title">🛠️ 实战：中间件模式（洋葱模型）</h2>
    <div class="section-content">
      <p>Redux 和 Koa 的中间件就是 compose 的变体。每个中间件可以<strong>在执行前后</strong>加逻辑。</p>
    </div>

    <CodeRunner :initial-code="middleware" />

    <h2 class="section-title">📋 总结对比</h2>
    <table class="data-table">
      <thead><tr><th>概念</th><th>调用形式</th><th>核心作用</th></tr></thead>
      <tbody>
        <tr><td>柯里化</td><td><code>f(a)(b)(c)</code></td><td>每次一个参数，逐步配置</td></tr>
        <tr><td>偏函数</td><td><code>f(a, b)(c)</code></td><td>一次固定多个参数</td></tr>
        <tr><td>compose</td><td><code>f(g(h(x)))</code></td><td>从右到左流水线</td></tr>
        <tr><td>pipe</td><td><code>h → g → f → x</code></td><td>从左到右流水线（更直觉）</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🎯 一句话：</strong>柯里化/偏函数帮你"配置"参数，函数组合帮你"串联"逻辑。
      两者结合，能用非常简洁的方式构建复杂的数据处理流程。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 函数组合：纵向步骤轨道（数据 → fn1 → fn2 → fn3 → 结果）
const compSteps = [
  { num: '1', title: '数据', desc: '原始输入，进入流水线' },
  { num: '2', title: 'fn1', desc: '第一个变换：输出即下一个函数的输入' },
  { num: '3', title: 'fn2', desc: '第二个变换：输出即下一个函数的输入' },
  { num: '4', title: 'fn3', desc: '第三个变换：输出即下一个函数的输入' },
  { num: '5', title: '结果', desc: '最终产物，每一步的输出类型都要匹配下一环' },
]

const compY = (i: number) => 60 + i * 76

const partialBasic = `// 手动实现偏函数
function partial(fn, ...presetArgs) {
  return function(...laterArgs) {
    return fn(...presetArgs, ...laterArgs)
  }
}

function greet(greeting, name, punct) {
  return greeting + ', ' + name + punct
}

// 固定第一个参数
const sayHello = partial(greet, 'Hello')
log(sayHello('Alice', '!'))   // Hello, Alice!
log(sayHello('Bob', '!!'))    // Hello, Bob!!

// 固定前两个参数
const helloAlice = partial(greet, 'Hello', 'Alice')
log(helloAlice('~'))          // Hello, Alice~
log(helloAlice('!!!'))        // Hello, Alice!!!

// 对比柯里化：柯里化必须 curry(f)(a)(b)(c)
// 偏函数可以 partial(f, a, b)(c)，更灵活`

const bindPartial = `// bind 的两个功能：绑定 this + 预设参数
function multiply(a, b) {
  return a * b
}

// 预设第一个参数 a = 2（this 传 null 因为不依赖 this）
const double = multiply.bind(null, 2)
const triple = multiply.bind(null, 3)

log('double(5):', double(5))   // 10
log('triple(5):', triple(5))   // 15

// 实战：预设日志函数的 tag
function logWithTag(tag, msg) {
  log('[' + tag + ']', msg)
}

const logAuth = logWithTag.bind(null, 'AUTH')
const logDB = logWithTag.bind(null, 'DB')

logAuth('用户登录成功')
logDB('连接池已建立')

// bind 就是 JS 内置的偏函数工具！`

const composePipe = `// compose：从右到左执行
function compose(...fns) {
  return function(x) {
    return fns.reduceRight((val, fn) => fn(val), x)
  }
}

// pipe：从左到右执行（更直觉）
function pipe(...fns) {
  return function(x) {
    return fns.reduce((val, fn) => fn(val), x)
  }
}

// 准备几个单参数函数
const add10 = x => x + 10
const multiply2 = x => x * 2
const toString = x => '结果是: ' + x

// compose: 先 multiply2，再 add10
const calc1 = compose(add10, multiply2)
log('compose(5):', calc1(5))  // 5*2=10, 10+10=20

// pipe: 先 multiply2，再 add10（读起来顺！）
const calc2 = pipe(multiply2, add10)
log('pipe(5):', calc2(5))     // 5*2=10, 10+10=20

// 加上 toString
const calc3 = pipe(multiply2, add10, toString)
log('pipe+toString:', calc3(5))  // 结果是: 20

// 🧠 记忆：pipe 从左到右，像水流方向，更直觉！`

const dataPipeline = `// 🔧 实战：用 pipe 构建数据处理管道
const pipe = (...fns) => x => fns.reduce((v, f) => f(v), x)

// 原始数据
const users = [
  { name: 'Alice', age: 25, active: true },
  { name: 'Bob', age: 17, active: false },
  { name: 'Charlie', age: 30, active: true },
  { name: 'David', age: 15, active: true },
]

// 每个处理步骤都是独立的纯函数
const filterActive = users => users.filter(u => u.active)
const filterAdult = users => users.filter(u => u.age >= 18)
const getNames = users => users.map(u => u.name)
const sortAlpha = names => names.sort()
const join = names => names.join(', ')

// 组合成管道！！！
const getActiveAdultNames = pipe(
  filterActive,
  filterAdult,
  getNames,
  sortAlpha,
  join
)

const result = getActiveAdultNames(users)
log(result)  // "Alice, Charlie"

// 每个函数只做一件事，组合起来能力无穷！
// 添加新步骤只需在管道中插入或删除函数

// 对比命令式写法：
// let names = []
// for (const u of users) {
//   if (u.active && u.age >= 18) names.push(u.name)
// }
// names.sort()
// log(names.join(', '))
// 管道版本的可读性和可维护性远胜命令式！`

const middleware = `// 🔄 中间件模式：简化版 Koa/Redux compose
function compose(middlewares) {
  return function(context, next) {
    // 从最后一个中间件开始，逐层包裏
    let index = -1
    function dispatch(i) {
      if (i <= index) throw new Error('next() 只能调用一次')
      index = i
      let fn = middlewares[i]
      if (i === middlewares.length) fn = next
      if (!fn) return Promise.resolve()
      // 调用中间件，传入 context 和下一个 dispatch
      return Promise.resolve(fn(context, () => dispatch(i + 1)))
    }
    return dispatch(0)
  }
}

// 三个中间件，每个都有"执行前"和"执行后"
const logMiddleware = async (ctx, next) => {
  log('1→ 日志：请求开始', ctx.path)
  await next()
  log('1← 日志：请求结束，耗时', ctx.time + 'ms')
}

const authMiddleware = async (ctx, next) => {
  log('2→ 认证：检查 token...')
  ctx.user = 'Alice'
  await next()
  log('2← 认证完成')
}

const businessMiddleware = async (ctx, next) => {
  log('3→ 业务：处理 ' + ctx.path)
  ctx.time = 42  // 模拟耗时
  await next()
  log('3← 业务处理完毕')
}

const app = compose([logMiddleware, authMiddleware, businessMiddleware])

app({ path: '/api/users' })
// 输出顺序（洋葱模型）：
// 1→ 2→ 3→ 3← 2← 1←

// 每个中间件都可以在 next 前后加逻辑！`
</script>
