<template>
  <div>
    <h1 class="page-title">实战：REST API</h1>
    <p class="page-subtitle">把学到的串起来 —— 用原生 Node.js 写一个完整的 REST API</p>

    <!-- ===== 目标 ===== -->
    <h2 class="section-title">🎯 目标</h2>
    <div class="section-content">
      <p>不借助任何框架，用<strong>原生 Node.js</strong> 写一个用户管理的 REST API，
        覆盖 <strong>HTTP 服务器、路由、读取请求体、JSON 响应</strong> 这些核心能力。</p>
    </div>

    <div class="highlight-box">
      <strong>REST API 是什么？</strong>用 HTTP 方法 + 路径表达"对资源的操作"：
      <code>GET /users</code> 查、<code>POST /users</code> 增、<code>PUT /users/:id</code> 改、
      <code>DELETE /users/:id</code> 删。
    </div>

    <!-- ===== 完整代码 ===== -->
    <h2 class="section-title">📐 完整代码</h2>

    <pre class="code-block">{{ fullServer }}</pre>

    <!-- ===== 运行时模拟 ===== -->
    <h2 class="section-title">⚙️ 运行时的路由逻辑</h2>
    <div class="section-content">
      <p>下面是同一个 API 的<strong>核心逻辑</strong>（用函数模拟 HTTP 层，去掉 Node 特有的部分），
      点运行可以看到完整的增删改查流程：</p>
    </div>

    <CodeRunner :initial-code="apiSimulation" />

    <!-- ===== 接口清单 ===== -->
    <h2 class="section-title">📋 接口清单</h2>
    <table class="data-table">
      <thead>
        <tr><th>方法</th><th>路径</th><th>作用</th><th>状态码</th></tr>
      </thead>
      <tbody>
        <tr><td><code>GET</code></td><td><code>/users</code></td><td>获取所有用户</td><td>200</td></tr>
        <tr><td><code>GET</code></td><td><code>/users/:id</code></td><td>获取单个用户</td><td>200 / 404</td></tr>
        <tr><td><code>POST</code></td><td><code>/users</code></td><td>创建用户</td><td>201</td></tr>
        <tr><td><code>PUT</code></td><td><code>/users/:id</code></td><td>更新用户</td><td>200 / 404</td></tr>
        <tr><td><code>DELETE</code></td><td><code>/users/:id</code></td><td>删除用户</td><td>204 / 404</td></tr>
      </tbody>
    </table>

    <!-- ===== 进阶提示 ===== -->
    <h2 class="section-title">🚀 进阶方向</h2>
    <div class="section-content">
      <p>手写原生 API 是理解原理的最佳练习。实际项目中，你会用这些工具来简化：</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">📦 Express</div>
        <p style="color: var(--color-text-muted); font-size: 0.85rem;">最流行的 Node.js Web 框架，路由中间件模型，生态巨大。</p>
      </div>
      <div class="card">
        <div class="card-title">⚡ Fastify</div>
        <p style="color: var(--color-text-muted); font-size: 0.85rem;">性能更强的框架，异步友好，Schema 校验。</p>
      </div>
    </div>

    <div class="highlight-box success">
      <strong>🎉 恭喜！</strong>到这里你已经掌握了 Node.js 的核心：模块系统 → 核心模块 → 事件循环 →
      异步编程 → HTTP 服务器 → 流。剩下的就是用 <code>node</code> 运行本项目的 demo 文件，动手实践！
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const fullServer = `const http = require('http')

// 内存数据库
let users = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
]
let nextId = 3

const server = http.createServer((req, res) => {
  const { method, url } = req
  const json = (status, data) => {
    res.statusCode = status
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify(data))
  }

  // GET /users
  if (method === 'GET' && url === '/users') {
    return json(200, users)
  }

  // GET /users/:id
  if (method === 'GET' && url.startsWith('/users/')) {
    const id = Number(url.split('/')[2])
    const user = users.find(u => u.id === id)
    return user ? json(200, user) : json(404, { error: '用户不存在' })
  }

  // POST /users
  if (method === 'POST' && url === '/users') {
    let body = ''
    req.on('data', c => (body += c))
    req.on('end', () => {
      const { name } = JSON.parse(body)
      const user = { id: nextId++, name }
      users.push(user)
      json(201, user)
    })
    return
  }

  // DELETE /users/:id
  if (method === 'DELETE' && url.startsWith('/users/')) {
    const id = Number(url.split('/')[2])
    users = users.filter(u => u.id !== id)
    return json(204, null)
  }

  json(404, { error: 'Not Found' })
})

server.listen(3000, () => console.log('API 运行在 http://localhost:3000'))`

const apiSimulation = `// 模拟 REST API 的核心逻辑（内存数据库 + 路由分发）
let users = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
]
let nextId = 3

function api(req) {
  const { method, url } = req

  // GET /users —— 查所有
  if (method === 'GET' && url === '/users') {
    return { status: 200, data: users }
  }

  // GET /users/:id —— 查单个
  if (method === 'GET' && url.startsWith('/users/')) {
    const id = Number(url.split('/')[2])
    const user = users.find(u => u.id === id)
    return user
      ? { status: 200, data: user }
      : { status: 404, data: { error: '用户不存在' } }
  }

  // POST /users —— 增
  if (method === 'POST' && url === '/users') {
    const user = { id: nextId++, name: req.body.name }
    users.push(user)
    return { status: 201, data: user }
  }

  // DELETE /users/:id —— 删
  if (method === 'DELETE' && url.startsWith('/users/')) {
    const id = Number(url.split('/')[2])
    users = users.filter(u => u.id !== id)
    return { status: 204, data: null }
  }

  return { status: 404, data: { error: 'Not Found' } }
}

// 模拟一系列请求
const requests = [
  { method: 'GET', url: '/users' },
  { method: 'GET', url: '/users/1' },
  { method: 'POST', url: '/users', body: { name: 'Charlie' } },
  { method: 'GET', url: '/users/3' },
  { method: 'DELETE', url: '/users/2' },
  { method: 'GET', url: '/users' },
]

for (const req of requests) {
  const res = api(req)
  log(req.method, req.url, '->', res.status, JSON.stringify(res.data))
}`
</script>
