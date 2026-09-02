// ============================================================
// demo1.js —— Node.js 入门：全局对象、process、路径
// 运行方式：node demo1.js
// ============================================================
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const { log } = console

log('===== Hello, Node.js! =====')

// process：当前进程的信息
log('Node 版本:', process.version)
log('运行平台:', process.platform)
log('当前工作目录:', process.cwd())
log('进程 ID:', process.pid)

// 全局对象 globalThis（浏览器里是 window）
log('globalThis 是全局对象:', typeof globalThis)

// ESM 里没有 __dirname，需要这样推导
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
log('当前文件:', __filename)
log('所在目录:', __dirname)

// process.argv：命令行参数
log('命令行参数:', process.argv.slice(2))
