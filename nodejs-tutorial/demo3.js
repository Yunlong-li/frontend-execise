// ============================================================
// demo3.js —— 核心模块 fs 与 path：文件的读写
// 运行方式：node demo3.js
// ============================================================
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const { log } = console
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const file = path.join(__dirname, 'demo3-temp.txt')

log('===== fs 与 path =====')

// 1. 同步写文件
fs.writeFileSync(file, 'Hello, Node.js 文件系统！\n第二行内容')
log('[同步写] 已写入临时文件')

// 2. 回调式读（error-first 约定）
// 用 Promise 包装，方便 await，也是常见模式
function readFileCallback(p) {
  return new Promise((resolve, reject) => {
    fs.readFile(p, 'utf-8', (err, data) => {
      if (err) reject(err)
      else resolve(data)
    })
  })
}
const data1 = await readFileCallback(file)
log('[回调式读] 内容:', JSON.stringify(data1))

// 3. Promise 式读（推荐）
const data2 = await fsp.readFile(file, 'utf-8')
log('[Promise式读] 内容:', JSON.stringify(data2))

// 4. path 路径处理
log('文件名:', path.basename(file))
log('扩展名:', path.extname(file))

// 5. 列出当前目录
const entries = await fsp.readdir(__dirname)
log('当前目录文件数:', entries.length)

// 6. 清理临时文件
await fsp.unlink(file)
log('[清理] 已删除临时文件')
