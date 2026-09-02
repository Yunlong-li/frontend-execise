// ============================================================
// demo6.js —— HTTP 服务器
// 运行方式：node demo6.js
// （启动后会自动向自己发一个请求并关闭，无需手动访问）
// ============================================================
import http from 'node:http'

const { log } = console

log('===== HTTP 服务器 =====')

// 创建服务器：每个请求都会调用一次这个回调
const server = http.createServer((req, res) => {
  log(`收到请求: ${req.method} ${req.url}`)

  res.statusCode = 200
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.end('你好，来自 Node.js 服务器！\n')
})

// 监听 3000 端口
server.listen(3000, () => {
  log('服务器已启动: http://localhost:3000')

  // 用 http 客户端向自己发一个请求
  http.get('http://localhost:3000', (res) => {
    let body = ''
    res.on('data', (chunk) => (body += chunk))
    res.on('end', () => {
      log('客户端收到响应:', body.trim())
      log('状态码:', res.statusCode)
      server.close()
      log('服务器已关闭')
    })
  })
})
