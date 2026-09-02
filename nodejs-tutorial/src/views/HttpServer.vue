<template>
  <div>
    <h1 class="page-title">HTTP 服务器</h1>
    <p class="page-subtitle">用 Node.js 起一个 Web 服务器 —— 从零到路由</p>

    <!-- ===== 最小服务器 ===== -->
    <h2 class="section-title">🚀 最小服务器</h2>
    <div class="section-content">
      <p><code>http.createServer</code> 传入一个回调，每个请求进来时回调被调用一次。
      回调收到两个对象：<code>req</code>（请求）和 <code>res</code>（响应）。</p>
    </div>

    <pre class="code-block">{{ minimalServer }}</pre>

    <div class="highlight-box">
      <strong>💡 核心：</strong>服务器就是一个<strong>事件发射器</strong>——每个 HTTP 请求都会触发一次
      <code>request</code> 事件，你写的回调就是它的监听器。
    </div>

    <!-- ===== req 与 res ===== -->
    <h2 class="section-title">📬 req（请求）与 res（响应）</h2>
    <table class="data-table">
      <thead>
        <tr><th>对象</th><th>常用属性/方法</th><th>作用</th></tr>
      </thead>
      <tbody>
        <tr><td rowspan="3"><code>req</code></td><td><code>req.method</code></td><td>HTTP 方法（GET/POST…）</td></tr>
        <tr><td><code>req.url</code></td><td>请求路径</td></tr>
        <tr><td><code>req.headers</code></td><td>请求头</td></tr>
        <tr><td rowspan="4"><code>res</code></td><td><code>res.statusCode</code></td><td>设置状态码</td></tr>
        <tr><td><code>res.setHeader()</code></td><td>设置响应头</td></tr>
        <tr><td><code>res.write()</code></td><td>写入响应体（可多次）</td></tr>
        <tr><td><code>res.end()</code></td><td>结束响应</td></tr>
      </tbody>
    </table>

    <!-- ===== 路由 ===== -->
    <h2 class="section-title">🧭 手写路由</h2>
    <div class="section-content">
      <p>原生 Node.js 没有路由功能，需要根据 <code>req.method</code> 和 <code>req.url</code> 手动判断：</p>
    </div>

    <pre class="code-block">{{ routing }}</pre>

    <div class="highlight-box">
      <strong>💡 现实中：</strong>手写路由很繁琐，实际项目通常用框架（Express、Koa、Fastify 等）
      来简化。但理解原生实现，能让你明白框架底层在做什么。
    </div>

    <!-- ===== 读取请求体 ===== -->
    <h2 class="section-title">📥 读取请求体（POST 数据）</h2>
    <div class="section-content">
      <p>POST 请求的数据不是一次性到达的，而是以<strong>流（chunk）</strong>的形式分批到达，
      需要监听 <code>data</code> 事件拼接起来。</p>
    </div>

    <pre class="code-block">{{ readBody }}</pre>

    <!-- ===== 运行时模拟 ===== -->
    <h2 class="section-title">🔬 用函数模拟 HTTP 服务器</h2>
    <div class="section-content">
      <p>浏览器没有 <code>http</code> 模块，但"请求 → 路由 → 响应"的逻辑可以用普通函数完整模拟：</p>
    </div>

    <CodeRunner :initial-code="serverSimulation" />

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>服务器 = 回调函数（<code>req, res</code>）。
      路由 = 匹配 <code>method + url</code>；POST 数据 = 监听 <code>data</code> 事件拼 chunk。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const minimalServer = `const http = require('http')

const server = http.createServer((req, res) => {
  // 每个请求都会进入这里
  res.statusCode = 200
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.end('你好，Node.js 服务器！\\n')
})

server.listen(3000, () => {
  console.log('服务器已启动: http://localhost:3000')
})`

const routing = `const http = require('http')

const server = http.createServer((req, res) => {
  const { method, url } = req

  if (method === 'GET' && url === '/') {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.end('首页')
  } else if (method === 'GET' && url === '/users') {
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify([
      { id: 1, name: 'Alice' },
      { id: 2, name: 'Bob' },
    ]))
  } else if (method === 'POST' && url === '/users') {
    res.statusCode = 201
    res.end('创建成功')
  } else {
    res.statusCode = 404
    res.end('Not Found')
  }
})

server.listen(3000)`

const readBody = `const http = require('http')

const server = http.createServer((req, res) => {
  if (req.method === 'POST') {
    let body = ''
    // 数据分批到达，监听 data 事件拼接
    req.on('data', (chunk) => {
      body += chunk.toString()
    })
    // 全部到达后触发 end
    req.on('end', () => {
      const data = JSON.parse(body)
      console.log('收到数据:', data)
      res.statusCode = 201
      res.end('接收成功')
    })
  } else {
    res.end('请用 POST 请求')
  }
})`

const serverSimulation = `// 模拟 HTTP 服务器的核心逻辑
// 1. 一个"路由表"
const routes = [
  { method: 'GET', url: '/', handler: () => ({ status: 200, body: '首页' }) },
  { method: 'GET', url: '/users', handler: () => ({ status: 200, body: [{ id: 1, name: 'Alice' }, { id: 2, name: 'Bob' }] }) },
  { method: 'POST', url: '/users', handler: () => ({ status: 201, body: '创建成功' }) },
]

// 2. "服务器"：根据请求匹配路由
function handleRequest(req) {
  log('收到请求:', req.method, req.url)

  const route = routes.find(r => r.method === req.method && r.url === req.url)

  if (!route) {
    return { status: 404, body: 'Not Found' }
  }
  return route.handler()
}

// 3. 模拟几个请求
const requests = [
  { method: 'GET', url: '/' },
  { method: 'GET', url: '/users' },
  { method: 'POST', url: '/users' },
  { method: 'GET', url: '/nonexistent' },
]

for (const req of requests) {
  const res = handleRequest(req)
  log('  -> 状态', res.status, '| 响应:', JSON.stringify(res.body))
}

log('')
log('✅ 这就是 http.createServer 回调里做的事：')
log('   根据 method + url 找到对应处理函数')`
</script>
