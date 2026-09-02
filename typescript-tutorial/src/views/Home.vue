<template>
  <div>
    <h1 class="page-title">TypeScript 类型系统</h1>
    <p class="page-subtitle">给 JavaScript 加上类型 —— 在编译期就抓住 Bug，而不是等运行时爆炸</p>

    <!-- ===== 什么是 TypeScript ===== -->
    <div class="highlight-box">
      <strong>什么是 TypeScript？</strong><br/>
      <strong>TypeScript = JavaScript + 类型系统</strong>。它由微软开发，是 JavaScript 的<strong>超集</strong>——
      所有合法的 JavaScript 都是合法的 TypeScript，反过来你给代码加上类型标注后，
      编译器会在<strong>运行之前</strong>帮你检查错误。<br/>
      最核心的一点：<strong>类型在编译后被完全擦除</strong>，浏览器/Node 运行的仍然是纯 JavaScript。
    </div>

    <!-- ===== 为什么学 ===== -->
    <h2 class="section-title">🤔 为什么要用 TypeScript？</h2>
    <div class="section-content">
      <p>JavaScript 是<strong>动态类型</strong>语言——变量的类型到运行时才知道。这带来了灵活性，也埋下了隐患：
      拼错属性名、传错参数类型、对 <code>null</code> 调用方法……这些错误都要等到代码真正执行时才暴露。</p>
      <p>TypeScript 把这些"运行时才会爆的雷"提前到<strong>写代码时就引爆</strong>，让编辑器能自动补全、自动提示错误。</p>
    </div>

    <!-- ===== 对比：静态 vs 动态 ===== -->
    <h2 class="section-title">⚡ JavaScript 里的"坑"</h2>
    <div class="section-content">
      <p>下面这些代码在 JavaScript 里<strong>完全合法、不会报错</strong>，但结果往往不是你想要的。点运行试试：</p>
    </div>

    <CodeRunner :initial-code="jsPitfalls" />

    <div class="highlight-box warning">
      <strong>💡 关键认知：</strong>上面这些 Bug，TypeScript 会在<strong>你敲代码的那一刻</strong>就用红色波浪线标出来，
      根本不需要运行。这就是类型系统的价值。
    </div>

    <!-- ===== TS 长什么样 ===== -->
    <h2 class="section-title">📝 TypeScript 长什么样</h2>
    <div class="section-content">
      <p>给变量、参数、返回值加上<strong>类型标注</strong>即可。类型写在冒号 <code>:</code> 后面：</p>
    </div>

    <pre class="code-block">{{ tsHello }}</pre>

    <div class="highlight-box">
      <strong>🔑 牢记：</strong>编译之后，所有类型标注都会被<strong>擦除</strong>，
      剩下的是和上面一模一样的纯 JavaScript。类型只存在于"编译期"，不影响运行时。
    </div>

    <!-- ===== 概念关系 ===== -->
    <h2 class="section-title">🗺️ 核心概念之间的关系</h2>

    <table class="data-table">
      <thead>
        <tr>
          <th>概念</th>
          <th>一句话解释</th>
          <th>典型场景</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>基础类型</strong></td><td>描述"值是什么"</td><td>string / number / boolean / 数组 / 元组</td></tr>
        <tr><td><strong>接口与类型别名</strong></td><td>描述"对象的形状"</td><td>interface User、type ID</td></tr>
        <tr><td><strong>函数类型</strong></td><td>描述"函数怎么签名"</td><td>参数类型、返回类型、重载</td></tr>
        <tr><td><strong>泛型</strong></td><td>让类型"参数化"、可复用</td><td>Array&lt;T&gt;、Promise&lt;T&gt;、自定义泛型</td></tr>
        <tr><td><strong>类型收窄</strong></td><td>把宽类型缩小到精确类型</td><td>typeof、instanceof、可辨识联合</td></tr>
        <tr><td><strong>工具类型</strong></td><td>对类型做"增删改查"</td><td>Partial、Pick、Omit、Record</td></tr>
      </tbody>
    </table>

    <div class="section-content" style="margin-top: 16px;">
      <p>学习顺序建议：<strong>基础类型 → 接口与类型别名 → 函数类型 → 泛型 → 类型收窄 → 工具类型 → 实战</strong>。
      泛型是分水岭，前面是"会用"，后面是"能设计"。</p>
    </div>

    <!-- ===== 编译流程 ===== -->
    <h2 class="section-title">🔧 TypeScript 是怎么工作的</h2>

    <div class="state-diagram">
      <div class="state-box fulfilled">TS 源码<br/><small>.ts / .tsx</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">类型检查<br/><small>编译期</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">类型擦除<br/><small>生成 JS</small></div>
    </div>

    <div class="highlight-box success">
      <strong>🎯 一句话总结：</strong>TypeScript 不改变 JavaScript 的运行时行为，
      它只是在你写代码时，多了一个<strong>永不疲倦的类型检查器</strong>。
      类型是"契约"，帮你和未来的自己、和队友约定好"这个数据长什么样"。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const jsPitfalls = `// JavaScript 里的常见"坑"，TS 都能在编译期拦住
log('1 + "2" =', 1 + '2')      // "12" 而不是 3！
log('null + 1 =', null + 1)    // 1，而不是报错
log('undefined + 1 =', undefined + 1)  // NaN

const user = { name: 'Alice' }
log('user.age =', user.age)    // undefined（拼错/不存在的属性）

// 💥 对 undefined 调用方法，运行时才崩溃：
try {
  user.age.toFixed(2)
} catch (e) {
  logError('运行时崩溃：', e.message)
}

log('✅ 如果是 TypeScript：')
log('   user.age 这一行在写代码时就会报红')`

const tsHello = `// TypeScript 写法
interface User {
  id: number
  name: string
  age?: number        // ? 表示可选
}

function greet(user: User): string {
  return \`你好，\${user.name}！\`
}

const alice: User = { id: 1, name: 'Alice' }
greet(alice)           // ✅ 类型正确

greet({ id: 2 })       // ❌ 编译报错：缺少 name 属性
greet({ id: 3, name: 'Bob', age: '18' }) // ❌ age 应为 number`
</script>
