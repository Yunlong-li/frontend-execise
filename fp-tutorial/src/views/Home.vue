<template>
  <div>
    <h1 class="page-title">函数式编程核心概念</h1>
    <p class="page-subtitle">理解闭包、高阶函数与柯里化 —— JavaScript 进阶的基石</p>

    <!-- ===== 关于 λ FP ===== -->
    <div class="highlight-box">
      <strong>λ FP 是什么意思？</strong><br/>
      <strong>λ</strong>（lambda，希腊字母"拉姆达"）来自 <strong>Lambda 演算（Lambda Calculus）</strong>，
      1936 年由数学家阿隆佐·邱奇提出，是函数式编程的数学根基。
      所有函数式语言（Haskell、Lisp、Scheme 等）都以 λ 为精神图腾。<br/>
      <strong>FP</strong> = <strong>Functional Programming</strong>（函数式编程）。
      合在一起，<strong>λ FP</strong> 就是"函数式编程"的符号化表达，
      正如左侧导航栏的标题所示 —— 这也是本教程的主题。
    </div>

    <!-- ===== 为什么学这些 ===== -->
    <h2 class="section-title">🤔 为什么要学这些？</h2>
    <div class="section-content">
      <p>在 JavaScript 中，<strong>函数是一等公民（First-Class Citizen）</strong>——函数可以赋值给变量、作为参数传递、作为返回值。这三大特性让 JS 具备了函数式编程的能力。</p>
      <p>理解闭包、高阶函数和柯里化，是写出<strong>简洁、可复用、可组合</strong>代码的关键，也是<strong>面试高频考点</strong>。</p>
    </div>

    <CodeRunner :initial-code="firstClassExample" />

    <div class="highlight-box">
      <strong>💡 核心认知：</strong>当你把函数当成"值"来操作时，整个编程思维都会改变。
      你会发现很多重复的代码模式，都可以抽象成通用的函数工具。
    </div>

    <!-- ===== 概念关系图 ===== -->
    <h2 class="section-title">🗺️ 概念之间的关系</h2>

    <table class="data-table">
      <thead>
        <tr>
          <th>概念</th>
          <th>一句话解释</th>
          <th>典型场景</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>闭包 Closure</strong></td>
          <td>函数"记住"了它被创建时的作用域</td>
          <td>私有变量、模块模式、回调</td>
        </tr>
        <tr>
          <td><strong>高阶函数 HOF</strong></td>
          <td>接收函数或返回函数的函数</td>
          <td>map/filter、装饰器、中间件</td>
        </tr>
        <tr>
          <td><strong>柯里化 Currying</strong></td>
          <td>把多参函数变成单参函数链</td>
          <td>参数复用、延迟执行</td>
        </tr>
        <tr>
          <td><strong>偏函数 Partial</strong></td>
          <td>固定部分参数，返回新函数</td>
          <td>bind、预设配置</td>
        </tr>
        <tr>
          <td><strong>函数组合 Compose</strong></td>
          <td>把多个函数串联成一个</td>
          <td>数据处理管道、中间件</td>
        </tr>
      </tbody>
    </table>

    <div class="section-content" style="margin-top: 16px;">
      <p>这些概念是层层递进的：<strong>闭包是基础</strong>，高阶函数依赖闭包，柯里化和偏函数是高阶函数的特殊形式，函数组合则把它们串联起来。</p>
    </div>

    <!-- ===== 命令式 vs 函数式 ===== -->
    <h2 class="section-title">⚡ 命令式 vs 函数式</h2>
    <div class="section-content">
      <p>同样的需求，两种写法天差地别。函数式的代码更<strong>声明式</strong>——说"做什么"而不是"怎么做"。</p>
    </div>

    <div class="grid-2">
      <CodeRunner :initial-code="imperative" lang="命令式" />
      <CodeRunner :initial-code="declarative" lang="函数式" />
    </div>

    <div class="highlight-box success">
      <strong>🎯 学习路径建议：</strong>
      闭包 → 高阶函数 → 柯里化 → 偏函数 & 组合 → 实战模式。按左侧导航顺序逐步学习，
      每个页面都有可运行的代码示例，动手改改参数看看效果！
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const firstClassExample = `// 函数是一等公民：函数可以当值用
// 1. 赋值给变量
const greet = function(name) {
  return '你好, ' + name
}
log(greet('Alice'))

// 2. 作为参数传递
function sayHello(fn, name) {
  log(fn(name))
}
sayHello(greet, 'Bob')

// 3. 作为返回值
function createGreeter(lang) {
  return function(name) {
    if (lang === 'zh') return '你好, ' + name
    if (lang === 'en') return 'Hello, ' + name
  }
}
const greetZH = createGreeter('zh')
log(greetZH('Charlie'))
log(createGreeter('en')('David'))`

const imperative = `// ❌ 命令式：告诉计算机"怎么做"
const nums = [1, 2, 3, 4, 5]
const doubled = []
for (let i = 0; i < nums.length; i++) {
  if (nums[i] % 2 === 0) {
    doubled.push(nums[i] * 2)
  }
}
log(doubled)  // [4, 8]`

const declarative = `// ✅ 函数式：描述"做什么"
const nums = [1, 2, 3, 4, 5]
const doubled = nums
  .filter(n => n % 2 === 0)
  .map(n => n * 2)
log(doubled)  // [4, 8]

// 读起来像自然语言：
// "取 nums，过滤偶数，每个乘以 2"`
</script>
