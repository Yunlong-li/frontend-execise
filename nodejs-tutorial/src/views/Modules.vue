<template>
  <div>
    <h1 class="page-title">模块系统</h1>
    <p class="page-subtitle">把代码拆成可复用的模块 —— CommonJS vs ESM</p>

    <!-- ===== 为什么需要模块 ===== -->
    <h2 class="section-title">📦 为什么需要模块？</h2>
    <div class="section-content">
      <p>一个项目有成百上千行代码，全写在一个文件里是灾难。模块系统让你把代码拆成<strong>独立的文件</strong>，
      每个文件只负责一件事，通过 <strong>导入/导出</strong> 互相引用。</p>
    </div>

    <!-- ===== CommonJS ===== -->
    <h2 class="section-title">📦 CommonJS（require）</h2>
    <div class="section-content">
      <p>Node.js 最经典的模块规范，用 <code>require()</code> 导入、<code>module.exports</code> 导出。
      <strong>同步加载</strong>，所以适合服务器端。</p>
    </div>

    <pre class="code-block">{{ commonjs }}</pre>

    <div class="highlight-box">
      <strong>💡 本质：</strong><code>module.exports</code> 默认是一个空对象 <code>{}</code>，
      你可以往上面挂属性，或者直接把它替换成函数/类。<code>require()</code> 返回的就是这个对象。
    </div>

    <!-- ===== ESM ===== -->
    <h2 class="section-title">📦 ESM（import / export）</h2>
    <div class="section-content">
      <p>ES Module 是 JavaScript 官方的模块标准（浏览器和 Node 通用）。用 <code>import</code> / <code>export</code>。
      <strong>异步加载</strong>，支持 <code>tree-shaking</code>（摇树优化，只打包用到的代码）。</p>
    </div>

    <pre class="code-block">{{ esm }}</pre>

    <!-- ===== 对比 ===== -->
    <h2 class="section-title">⚖️ CommonJS vs ESM</h2>
    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>CommonJS</th><th>ESM</th></tr>
      </thead>
      <tbody>
        <tr><td>语法</td><td><code>require / module.exports</code></td><td><code>import / export</code></td></tr>
        <tr><td>加载时机</td><td>同步（运行时）</td><td>异步（编译时静态分析）</td></tr>
        <tr><td>导出</td><td>值的<strong>拷贝</strong></td><td>值的<strong>引用</strong>（live binding）</td></tr>
        <tr><td>解构</td><td>✅ 支持 <code>{ a } = require()</code></td><td>✅ 支持 <code>import { a }</code></td></tr>
        <tr><td>tree-shaking</td><td>❌</td><td>✅</td></tr>
        <tr><td>适用</td><td>老项目、Node 传统</td><td>现代项目（推荐）</td></tr>
      </tbody>
    </table>

    <!-- ===== 运行时本质 ===== -->
    <h2 class="section-title">🔬 模块模式的运行时本质：闭包</h2>
    <div class="section-content">
      <p>模块系统在运行时的底层思想是<strong>闭包</strong>：把变量"关"在模块作用域里，只暴露需要的部分（私有变量！）。</p>
    </div>

    <CodeRunner :initial-code="modulePattern" />

    <div class="highlight-box warning">
      <strong>⚠️ 关于 <code>require</code>：</strong>浏览器（以及本页的代码运行器）无法使用 <code>require</code> 和
      <code>module.exports</code>，它们是 Node.js 特有的。真实的 CommonJS/ESM 代码请用 <code>node</code> 运行本项目的 demo 文件。
    </div>

    <!-- ===== 总结 ===== -->
    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>CommonJS 用 <code>require/module.exports</code>（同步、老传统）；
      ESM 用 <code>import/export</code>（异步、现代推荐）。底层都是"闭包 + 只暴露需要的东西"。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const commonjs = `// math.js —— 导出
function add(a, b) { return a + b }
function multiply(a, b) { return a * b }
const PI = 3.14159

module.exports = {
  add,
  multiply,
  PI,
}

// app.js —— 导入
const math = require('./math')
console.log(math.add(1, 2))      // 3
console.log(math.PI)             // 3.14159

// 也可以解构
const { add, multiply } = require('./math')

// 直接导出单个函数
module.exports = function double(n) { return n * 2 }`

const esm = `// math.mjs —— 导出
export function add(a, b) { return a + b }
export const PI = 3.14159

// 默认导出（一个模块只能有一个 default）
export default function multiply(a, b) { return a * b }

// app.mjs —— 导入
import multiply, { add, PI } from './math.mjs'
console.log(add(1, 2))      // 3
console.log(multiply(3, 4)) // 12

// 整体导入
import * as math from './math.mjs'
console.log(math.PI)

// 重命名导入
import { add as sum } from './math.mjs'`

const modulePattern = `// 模块系统的运行时本质：闭包 + 只暴露需要的
// 用一个"工厂函数"模拟模块，私有变量外部无法访问

function createCounterModule() {
  // 这些都是"模块私有"的，外部看不见
  let count = 0
  const hidden = '私有数据'

  function privateHelper() {
    count++
  }

  // 只返回（导出）公开的部分
  return {
    increment() {
      privateHelper()
      return count
    },
    get count() {
      return count
    },
    // hidden 和 privateHelper 没有被导出 → 私有！
  }
}

// 模拟 require('./counter') 得到模块
const counter = createCounterModule()
log('counter.count:', counter.count)   // 0
log('increment:', counter.increment()) // 1
log('increment:', counter.increment()) // 2

// 私有变量访问不到：
log('counter.hidden:', counter.hidden)          // undefined
log('counter.privateHelper:', counter.privateHelper) // undefined

log('')
log('✅ 这就是 module.exports 底层做的事情：')
log('   把公开的挂到对象上，私有的留在闭包里')`
</script>
