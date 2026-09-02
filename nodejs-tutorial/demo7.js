// ============================================================
// demo7.js —— 流 Streams：分批处理数据 + pipe
// 运行方式：node demo7.js
// ============================================================
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Transform } from 'node:stream'

const { log } = console
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const src = path.join(__dirname, 'demo7-src.txt')
const dst = path.join(__dirname, 'demo7-dst.txt')

log('===== 流 Streams =====')

// 造一个源文件（1000 行）
await fsp.writeFile(src, 'hello node streams\n'.repeat(1000))
log('已创建源文件，共', (await fsp.stat(src)).size, '字节')

// 转换流：把每一块数据转成大写
const upperCase = new Transform({
  transform(chunk, encoding, callback) {
    callback(null, chunk.toString().toUpperCase())
  },
})

// pipe：读文件 → 转大写 → 写文件
// 整个过程是"边读边写"，不会一次性全部读进内存
await new Promise((resolve, reject) => {
  const readable = fs.createReadStream(src)
  const writable = fs.createWriteStream(dst)

  let chunks = 0
  readable.on('data', () => chunks++)

  readable
    .pipe(upperCase)
    .pipe(writable)
    .on('finish', () => {
      log('完成，共分', chunks, '块处理')
      resolve()
    })
    .on('error', reject)
})

// 读回结果看看（前 60 个字符）
const result = await fsp.readFile(dst, 'utf-8')
log('转换后的前 60 字符:')
log(result.slice(0, 60))

// 清理临时文件
await fsp.unlink(src)
await fsp.unlink(dst)
log('已清理临时文件')
