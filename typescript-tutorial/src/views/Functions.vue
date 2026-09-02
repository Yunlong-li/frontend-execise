<template>
  <div>
    <h1 class="page-title">函数类型</h1>
    <p class="page-subtitle">给函数签名 —— 描述参数和返回值</p>

    <!-- ===== 函数类型签名 ===== -->
    <h2 class="section-title">📝 函数类型签名</h2>
    <div class="section-content">
      <p>函数类型用 <code>(参数) =&gt; 返回类型</code> 描述。可以把函数本身赋值给一个变量，并为它标注类型。</p>
    </div>

    <pre class="code-block">{{ functionSignature }}</pre>

    <CodeRunner :initial-code="functionRuntime" />

    <div class="highlight-box">
      <strong>💡 理解要点：</strong>函数在 JavaScript 里是<strong>一等公民</strong>（可以当值传来传去），
      所以"函数的类型"就是一个很自然的概念——就像 <code>number</code> 描述数字，函数类型描述"一个函数长什么样"。
    </div>

    <!-- ===== 可选参数 / 默认参数 / 剩余参数 ===== -->
    <h2 class="section-title">🔧 可选 / 默认 / 剩余参数</h2>

    <pre class="code-block">{{ paramVariants }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 可选参数位置：</strong>可选参数必须放在必选参数<strong>后面</strong>，
      否则调用时会歧义（前面的参数到底传没传？）。
    </div>

    <!-- ===== 函数重载 ===== -->
    <h2 class="section-title">🎭 函数重载（Overload）</h2>
    <div class="section-content">
      <p>同一个函数名，根据参数的不同返回不同的类型。先写<strong>重载签名</strong>（只有类型，没有实现），
      再写一个<strong>实现签名</strong>（any/宽类型，真正干活）。</p>
    </div>

    <pre class="code-block">{{ overload }}</pre>

    <div class="highlight-box">
      <strong>🔑 重载的本质：</strong>重载签名只用于<strong>类型检查</strong>（调用方看到的是这几个签名），
      实现签名在运行时真正执行。调用时 TypeScript 会匹配第一个符合的重载签名。
    </div>

    <!-- ===== this 参数 ===== -->
    <h2 class="section-title">👆 this 参数</h2>
    <div class="section-content">
      <p>JavaScript 的 <code>this</code> 取决于调用方式，极易出错。TypeScript 允许在第一个参数位置
      声明 <code>this</code> 的类型（注意：它是<strong>假参数</strong>，不会传给函数）。</p>
    </div>

    <pre class="code-block">{{ thisParam }}</pre>

    <CodeRunner :initial-code="thisRuntime" />

    <!-- ===== 总结 ===== -->
    <h2 class="section-title">📋 核心要点</h2>
    <table class="data-table">
      <thead>
        <tr><th>要点</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td>签名语法</td><td><code>(参数: 类型) =&gt; 返回类型</code></td></tr>
        <tr><td>可选参数</td><td>参数名后加 <code>?</code>，只能放必选参数之后</td></tr>
        <tr><td>默认参数</td><td><code>参数 = 默认值</code>，类型可自动推断</td></tr>
        <tr><td>剩余参数</td><td><code>...args: number[]</code></td></tr>
        <tr><td>函数重载</td><td>多个重载签名 + 一个实现签名</td></tr>
        <tr><td>this 参数</td><td>假参数 <code>this: Type</code>，用于约束 this</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>函数类型是"一等公民的类型"；重载 = 多个声明 + 一个实现；
      this 参数是"假参数"，只做类型检查。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const functionSignature = `// 函数类型：(参数) => 返回类型
type MathOp = (a: number, b: number) => number

const add: MathOp = (a, b) => a + b
const multiply: MathOp = (a, b) => a * b

// 作为参数传递
function apply(a: number, b: number, op: MathOp): number {
  return op(a, b)
}

apply(3, 4, add)        // 7
apply(3, 4, multiply)   // 12

// 完整标注写法（也可以写全）
const subtract = (a: number, b: number): number => a - b`

const paramVariants = `// 可选参数
function greet(name: string, title?: string): string {
  return title ? \`\${title} \${name}\` : name
}
greet('Alice')            // ✅
greet('Alice', 'Dr.')     // ✅

// 默认参数
function multiply(a: number, b: number = 2): number {
  return a * b
}
multiply(5)               // 10（b 用默认值 2）

// 剩余参数
function sum(...nums: number[]): number {
  return nums.reduce((acc, n) => acc + n, 0)
}
sum(1, 2, 3, 4, 5)        // 15`

const overload = `// 重载签名（只看类型，不实现）
function format(input: string): string
function format(input: number): string
function format(input: Date): string

// 实现签名（真正的逻辑）
function format(input: string | number | Date): string {
  if (typeof input === 'string') return input.toUpperCase()
  if (typeof input === 'number') return input.toFixed(2)
  return input.toISOString()
}

format('hello')           // "HELLO"
format(3.14159)           // "3.14"
format(new Date())        // ISO 字符串
// format(true)           // ❌ 没有匹配的重载签名`

const thisParam = `// 用 this 假参数约束 this 的类型
interface Card {
  suit: string
  rank: number
  describe(this: Card): string
}

const card: Card = {
  suit: 'heart',
  rank: 10,
  describe(this: Card) {
    return \`\${this.rank} of \${this.suit}\`
  },
}

card.describe()           // ✅ "10 of heart"

// 如果把方法"取出来"调用，this 就丢了
// const d = card.describe
// d()  // ❌ 报错：this 不是 Card 类型`

const functionRuntime = `// 函数是一等公民：函数类型在运行时的体现
// 定义几个同签名的函数
const add = (a, b) => a + b
const multiply = (a, b) => a * b
const subtract = (a, b) => a - b

// 高阶函数：接收函数作为参数
function apply(a, b, op) {
  return op(a, b)
}

log('3 + 4 =', apply(3, 4, add))
log('3 * 4 =', apply(3, 4, multiply))
log('7 - 4 =', apply(7, 4, subtract))

// 函数数组：把函数当数据
const ops = [add, multiply, subtract]
const results = ops.map(op => op(6, 3))
log('对 [6,3] 依次执行:', results)`

const thisRuntime = `// this 在运行时取决于"怎么调用"
const user = {
  name: 'Alice',
  greet() {
    log('你好，我是 ' + this.name)
  },
}

user.greet()   // ✅ 方法调用，this = user

// 把方法单独取出来，this 就丢了！
const fn = user.greet
try {
  fn()   // ❌ 严格模式下 this = undefined，报错
} catch (e) {
  logError('出错：', e.message)
}

// 用 .bind 显式绑定 this
const bound = user.greet.bind(user)
bound()       // ✅ this 被绑定回 user

// 箭头函数不绑定 this，而是继承外层
const obj = {
  name: 'Bob',
  greetLater() {
    setTimeout(() => {
      log('（箭头函数）你好，我是 ' + this.name)
    }, 50)
  },
}
obj.greetLater()`
</script>
