// ============================================================
// demo8.js —— 实战：用原生 Node.js 写一个 REST API
// 运行方式：node demo8.js
// （启动后会自动执行一系列增删改查请求并关闭）
// ============================================================
import http from 'node:http'

const { log } = console

// 内存数据库
let users = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
]
let nextId = 3

// 创建服务器 + 路由
const server = http.createServer((req, res) => {
  const { method, url } = req

  const json = (status, data) => {
    res.statusCode = status
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify(data))
  }

  // GET /users —— 查所有
  if (method === 'GET' && url === '/users') {
    return json(200, users)
  }

  // GET /users/:id —— 查单个
  if (method === 'GET' && url.startsWith('/users/')) {
    const id = Number(url.split('/')[2])
    const user = users.find((u) => u.id === id)
    return user ? json(200, user) : json(404, { error: '用户不存在' })
  }

  // POST /users —— 增
  if (method === 'POST' && url === '/users') {
    let body = ''
    req.on('data', (c) => (body += c))
    req.on('end', () => {
      const { name } = JSON.parse(body)
      const user = { id: nextId++, name }
      users.push(user)
      json(201, user)
    })
    return
  }

  // DELETE /users/:id —— 删
  if (method === 'DELETE' && url.startsWith('/users/')) {
    const id = Number(url.split('/')[2])
    users = users.filter((u) => u.id !== id)
    return json(204, null)
  }

  json(404, { error: 'Not Found' })
})

// 启动服务器
server.listen(3000, () => {
  log('===== REST API 运行在 http://localhost:3000 =====')

  // 用 http 客户端封装一个简易请求函数
  const request = (method, path, body) =>
    new Promise((resolve) => {
      const req = http.request(
        { hostname: 'localhost', port: 3000, path, method },
        (res) => {
          let data = ''
          res.on('data', (c) => (data += c))
          res.on('end', () => resolve({ status: res.statusCode, data }))
        },
      )
      if (body) req.write(JSON.stringify(body))
      req.end()
    })

  const run = async () => {
    log('GET    /users    ->', await request('GET', '/users'))
    log('GET    /users/1  ->', await request('GET', '/users/1'))
    log('POST   /users    ->', await request('POST', '/users', { name: 'Charlie' }))
    log('GET    /users/3  ->', await request('GET', '/users/3'))
    log('DELETE /users/2  ->', await request('DELETE', '/users/2'))
    log('GET    /users    ->', await request('GET', '/users'))
    server.close()
    log('服务器已关闭')
  }
  run()
})
