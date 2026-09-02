<template>
  <div>
    <h1 class="page-title">基础类型</h1>
    <p class="page-subtitle">描述"值是什么" —— TypeScript 类型系统的第一课</p>

    <!-- ===== 原始类型 ===== -->
    <h2 class="section-title">📦 原始类型（Primitive Types）</h2>
    <div class="section-content">
      <p>最常用的类型：<code>string</code>、<code>number</code>、<code>boolean</code>、
      <code>null</code>、<code>undefined</code>。给变量加类型标注，冒号后面写类型：</p>
    </div>

    <pre class="code-block">{{ primitives }}</pre>

    <CodeRunner :initial-code="typeofDemo" />

    <!-- ===== 数组与元组 ===== -->
    <h2 class="section-title">📚 数组与元组（Array &amp; Tuple）</h2>
    <div class="section-content">
      <p>数组有两种写法：<code>number[]</code> 或 <code>Array&lt;number&gt;</code>。
      元组（tuple）是<strong>固定长度、每项类型已知</strong>的数组。</p>
    </div>

    <pre class="code-block">{{ arraysAndTuples }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 注意：</strong>元组用 <code>[string, number]</code> 描述"第一项是字符串、第二项是数字"，
      而不是"字符串或数字"。这在数组里是 <code>(string | number)[]</code>，两者含义完全不同。
    </div>

    <!-- ===== any / unknown / never / void ===== -->
    <h2 class="section-title">🎭 特殊类型：any / unknown / never / void</h2>

    <table class="data-table">
      <thead>
        <tr><th>类型</th><th>含义</th><th>使用场景</th></tr>
      </thead>
      <tbody>
        <tr><td><code>any</code></td><td>任意类型，<strong>放弃检查</strong></td><td>尽量少用，会失去类型安全</td></tr>
        <tr><td><code>unknown</code></td><td>未知类型，<strong>使用前必须先收窄</strong></td><td>any 的安全替代品</td></tr>
        <tr><td><code>never</code></td><td>永远不存在的值（抛错/死循环）</td><td>函数永不返回、穷尽性检查</td></tr>
        <tr><td><code>void</code></td><td>没有返回值</td><td>函数没有 return 时的返回类型</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ specialTypes }}</pre>

    <div class="highlight-box">
      <strong>💡 核心区别：</strong><code>unknown</code> 是"我确实不知道是什么，用之前得检查"，
      <code>any</code> 是"我懒得管了，随便用"。能用 <code>unknown</code> 就别用 <code>any</code>。
    </div>

    <!-- ===== 联合类型与字面量类型 ===== -->
    <h2 class="section-title">🔗 联合类型 &amp; 字面量类型</h2>
    <div class="section-content">
      <p>用 <code>|</code> 把多个类型连起来是<strong>联合类型</strong>；把具体的值当类型用是<strong>字面量类型</strong>。
      两者结合能表达"只能是这几个值之一"。</p>
    </div>

    <pre class="code-block">{{ unionAndLiteral }}</pre>

    <CodeRunner :initial-code="unionRuntime" />

    <!-- ===== 总结 ===== -->
    <h2 class="section-title">📋 基础类型速查</h2>
    <table class="data-table">
      <thead>
        <tr><th>写法</th><th>含义</th></tr>
      </thead>
      <tbody>
        <tr><td><code>let s: string</code></td><td>字符串</td></tr>
        <tr><td><code>let n: number</code></td><td>数字（含整数和浮点）</td></tr>
        <tr><td><code>let b: boolean</code></td><td>布尔</td></tr>
        <tr><td><code>number[]</code></td><td>数字数组</td></tr>
        <tr><td><code>[string, number]</code></td><td>元组：固定两项</td></tr>
        <tr><td><code>string | null</code></td><td>字符串或 null</td></tr>
        <tr><td><code>'success' | 'error'</code></td><td>字面量联合</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>基础类型描述"值"；联合类型用 <code>|</code>；元组是"定长数组"；
      <code>unknown</code> 比 <code>any</code> 更安全。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const primitives = `let name: string = 'Alice'
let age: number = 30
let isStudent: boolean = false
let nothing: null = null
let notDefined: undefined = undefined

// 也可以让 TS 自动推断（推荐日常写法）
let count = 10          // 自动推断为 number
let message = 'hi'      // 自动推断为 string`

const arraysAndTuples = `// 数组：两种写法等价
let scores: number[] = [1, 2, 3]
let names: Array<string> = ['a', 'b']

// 元组：固定长度、每项类型固定
let point: [number, number] = [10, 20]
point = [3, 4]        // ✅
// point = [3, 'x']   // ❌ 第二项必须是 number
// point = [1, 2, 3]  // ❌ 长度必须是 2

// 联合数组：元素可以是字符串或数字
let mixed: (string | number)[] = [1, 'two', 3]`

const specialTypes = `// any：放弃检查（危险）
let risky: any = 4
risky = '可以随便改'
risky.foo.bar.baz()   // 不报错，但运行时可能崩

// unknown：未知，必须先收窄
let input: unknown = fetchData()
if (typeof input === 'string') {
  input.toUpperCase()  // ✅ 收窄后才可用
}

// never：永远不返回
function throwError(msg: string): never {
  throw new Error(msg)
}
function infiniteLoop(): never {
  while (true) {}
}

// void：没有返回值
function logMessage(msg: string): void {
  console.log(msg)   // 没有 return
}`

const unionAndLiteral = `// 联合类型
type ID = string | number
let userId: ID = 1
userId = 'abc'   // ✅ 两种都可以

// 字面量类型
type Direction = 'up' | 'down' | 'left' | 'right'
let dir: Direction = 'up'
// dir = 'sideways'  // ❌ 只能是那四个值

// 组合使用：HTTP 状态
type Status = 'loading' | 'success' | 'error'
let status: Status = 'loading'`

const typeofDemo = `// 运行时用 typeof 看类型，和 TS 的类型系统呼应
log('typeof "abc":', typeof 'abc')
log('typeof 42:', typeof 42)
log('typeof true:', typeof true)
log('typeof null:', typeof null)        // "object"（历史遗留 bug！）
log('typeof undefined:', typeof undefined)
log('typeof []:', typeof [])
log('typeof {}:', typeof {})
log('typeof function(){}:', typeof function(){})

// 注意：typeof null 返回 "object" 是 JS 的著名 bug
// 判断 null 要这样：
const val = null
log('val === null:', val === null)`

const unionRuntime = `// 联合类型在运行时的表现：同一个变量可以存不同类型
let id = 1
log('id 现在是:', id, '类型:', typeof id)
id = 'abc'
log('id 现在是:', id, '类型:', typeof id)

// 字面量联合常用于状态机
let status = 'loading'
log('状态:', status)
status = 'success'
log('状态:', status)

// 运行时"收窄"：根据类型分支处理
function describe(value) {
  if (typeof value === 'string') {
    return '字符串，长度 ' + value.length
  } else if (typeof value === 'number') {
    return '数字，翻倍后 ' + value * 2
  }
  return '其他类型'
}
log(describe('hello'))
log(describe(42))`
</script>
