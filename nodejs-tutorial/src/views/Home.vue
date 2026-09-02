<template>
  <div>
    <h1 class="page-title">Node.js 运行时</h1>
    <p class="page-subtitle">让 JavaScript 走出浏览器 —— 在服务器上运行 JavaScript</p>

    <!-- ===== 什么是 Node.js ===== -->
    <div class="highlight-box">
      <strong>什么是 Node.js？</strong><br/>
      <strong>Node.js 是一个 JavaScript 运行时</strong>，让你能在<strong>服务器端</strong>运行 JavaScript。
      它由 Ryan Dahl 在 2009 年创建，底层基于 <strong>V8 引擎</strong>（执行 JS）和
      <strong>libuv</strong>（提供事件循环、异步 I/O、线程池）。<br/>
      一句话：<strong>浏览器之外也能跑 JavaScript</strong>，因此前后端可以用同一种语言。
    </div>

    <!-- ===== 架构 ===== -->
    <h2 class="section-title">🏗️ Node.js 架构</h2>

    <div class="state-diagram">
      <div class="state-box fulfilled">你的 JS 代码</div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">Node.js API<br/><small>fs / http / path…</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">V8 引擎<br/><small>执行 JS</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">libuv<br/><small>事件循环 &amp; I/O</small></div>
    </div>

    <div class="section-content">
      <p><strong>V8</strong> 负责把 JavaScript 编译成机器码执行；
      <strong>libuv</strong> 负责处理异步操作（文件读写、网络请求、定时器），
      并通过<strong>事件循环</strong>把结果"送回"给你。</p>
    </div>

    <!-- ===== 浏览器 vs Node ===== -->
    <h2 class="section-title">🌐 浏览器 JS vs Node.js JS</h2>
    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>浏览器</th><th>Node.js</th></tr>
      </thead>
      <tbody>
        <tr><td>全局对象</td><td><code>window</code></td><td><code>global</code> / <code>globalThis</code></td></tr>
        <tr><td>能做的事</td><td>操作 DOM、发请求</td><td>读写文件、起服务器、操作进程</td></tr>
        <tr><td>模块系统</td><td>ESM</td><td>CommonJS + ESM</td></tr>
        <tr><td>典型 API</td><td>document、fetch</td><td>fs、http、path、process</td></tr>
        <tr><td>共同点</td><td colspan="2">同一个 V8、同一个 JS 语言、同样的异步模型</td></tr>
      </tbody>
    </table>

    <!-- ===== 事件驱动 & 非阻塞 ===== -->
    <h2 class="section-title">⚡ 事件驱动 &amp; 非阻塞 I/O</h2>
    <div class="section-content">
      <p>Node.js 最核心的哲学是<strong>非阻塞</strong>：发起一个慢操作（读文件、查数据库）后，
      <strong>不傻等</strong>，而是继续处理别的事，等操作完成了再通过<strong>回调</strong>通知你。</p>
    </div>

    <CodeRunner :initial-code="nonBlocking" />

    <div class="highlight-box">
      <strong>💡 核心认知：</strong>Node.js 是<strong>单线程</strong>的（你的 JS 在同一时刻只跑一段），
      但它靠<strong>事件循环</strong> + <strong>非阻塞 I/O</strong> 实现了高并发——
      不需要为每个请求开一个线程。
    </div>

    <!-- ===== 一个最小服务器 ===== -->
    <h2 class="section-title">🚀 第一个 Node.js 程序</h2>
    <div class="section-content">
      <p>这是 Node.js 官网的"Hello World"——一个 HTTP 服务器，只要几行代码：</p>
    </div>

    <pre class="code-block">{{ helloServer }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 提示：</strong>上面的代码需要<strong>真正的 Node.js 环境</strong>才能运行（浏览器没有 <code>http</code> 模块）。
      本项目附带的 <code>demo*.js</code> 文件都是可运行的 Node.js 代码，详见 README。
    </div>

    <!-- ===== 学习路径 ===== -->
    <h2 class="section-title">🗺️ 学习路径</h2>
    <div class="section-content">
      <p>推荐顺序：<strong>模块系统 → 核心模块 → 事件循环 → 异步编程 → HTTP 服务器 → 流 → 实战 REST API</strong>。
      事件循环是理解 Node.js 异步的钥匙，务必吃透。</p>
    </div>

    <div class="highlight-box success">
      <strong>🎯 一句话总结：</strong>Node.js = V8（跑 JS）+ libuv（事件循环和 I/O）。
      它让 JavaScript 拥有操作文件、网络、进程的能力，从而称霸服务器端。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const nonBlocking = `// 非阻塞 I/O 的思想：发起操作后不等待，继续干别的
// 浏览器里用 setTimeout 模拟"慢操作"

log('1. 开始')

// 模拟一个耗时操作（读文件 / 查数据库）
setTimeout(() => {
  log('3. 慢操作完成！（回调被调用）')
}, 1000)

// 主线程没有被阻塞，继续往下跑
log('2. 继续执行后面的代码')

// 输出顺序：1 → 2 → 3
// 而不是 1 →（等1秒）→ 3 → 2
log('')
log('✅ 关键：主线程没有因为慢操作而卡住')`

const helloServer = `// server.js —— 用 node 运行
const http = require('http')

const server = http.createServer((req, res) => {
  res.statusCode = 200
  res.setHeader('Content-Type', 'text/plain')
  res.end('Hello, Node.js!\\n')
})

server.listen(3000, () => {
  console.log('服务器运行在 http://localhost:3000')
})`
</script>
