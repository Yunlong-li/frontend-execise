<template>
  <div>
    <h1 class="page-title">核心模块</h1>
    <p class="page-subtitle">Node.js 内置的开箱即用模块 —— fs / path / os / url</p>

    <!-- ===== 核心模块总览 ===== -->
    <h2 class="section-title">🗂️ 核心模块总览</h2>
    <div class="section-content">
      <p>核心模块是 Node.js 自带的、<strong>无需安装</strong>即可 <code>require</code> 的模块，
      覆盖文件、路径、系统、网络等方方面面。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>模块</th><th>作用</th><th>最常用 API</th></tr>
      </thead>
      <tbody>
        <tr><td><code>fs</code></td><td>文件系统读写</td><td>readFile、writeFile、readdir</td></tr>
        <tr><td><code>path</code></td><td>路径处理</td><td>join、resolve、basename、extname</td></tr>
        <tr><td><code>os</code></td><td>操作系统信息</td><td>platform、cpus、totalmem</td></tr>
        <tr><td><code>url</code></td><td>URL 解析</td><td>URL、parse</td></tr>
        <tr><td><code>events</code></td><td>事件发射器</td><td>EventEmitter、on、emit</td></tr>
      </tbody>
    </table>

    <!-- ===== fs ===== -->
    <h2 class="section-title">📁 fs —— 文件系统</h2>
    <div class="section-content">
      <p>读写文件是服务器最常做的事。fs 提供<strong>同步版</strong>（<code>readFileSync</code>，会阻塞）和
      <strong>异步版</strong>（<code>readFile</code>，推荐，不阻塞事件循环）。</p>
    </div>

    <pre class="code-block">{{ fsDemo }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 同步 vs 异步：</strong>同步 API 名字带 <code>Sync</code> 后缀，会<strong>阻塞</strong>整个进程。
      服务器上永远优先用<strong>异步</strong>版本，同步版只在启动初始化时偶尔用。
    </div>

    <!-- ===== path ===== -->
    <h2 class="section-title">🧭 path —— 路径处理</h2>
    <div class="section-content">
      <p>手工拼路径容易出错（斜杠、跨平台）。用 <code>path.join</code> 可以<strong>自动处理分隔符</strong>，
      并且规范化多余的 <code>.</code> 和 <code>..</code>。</p>
    </div>

    <pre class="code-block">{{ pathDemo }}</pre>

    <CodeRunner :initial-code="pathRuntime" />

    <!-- ===== os 与 url ===== -->
    <h2 class="section-title">💻 os 与 url</h2>

    <pre class="code-block">{{ osUrlDemo }}</pre>

    <!-- ===== 运行时模拟 ===== -->
    <h2 class="section-title">🔬 用对象模拟 fs 的运行时</h2>
    <div class="section-content">
      <p>浏览器没有 fs，但我们可以用对象 + 回调模拟它的<strong>使用模式</strong>，理解"异步读文件"的形态：</p>
    </div>

    <CodeRunner :initial-code="fsSimulation" />

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>fs 管文件（异步优先）、path 管路径（用 join）、os 管系统、url 管地址。
      真实代码请用 <code>node</code> 运行本项目的 demo 文件。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const fsDemo = `const fs = require('fs')

// 异步读文件（推荐，不阻塞）
fs.readFile('./data.txt', 'utf-8', (err, data) => {
  if (err) {
    console.error('读取失败:', err)
    return
  }
  console.log('文件内容:', data)
})

// 异步写文件
fs.writeFile('./out.txt', 'hello node', (err) => {
  if (err) throw err
  console.log('写入成功')
})

// 同步读（会阻塞，谨慎使用）
const content = fs.readFileSync('./data.txt', 'utf-8')

// 用 Promise 风格（Node 也支持 fs/promises）
const fsp = require('fs/promises')
const data = await fsp.readFile('./data.txt', 'utf-8')`

const pathDemo = `const path = require('path')

path.join('a', 'b', 'c')          // 'a/b/c'（Windows 是 a\\b\\c）
path.join('/root', './x', '../y') // '/root/y'（自动规范化）

path.resolve('src', 'index.js')   // 转成绝对路径
path.basename('/a/b/file.txt')    // 'file.txt'
path.extname('file.txt')          // '.txt'
path.dirname('/a/b/file.txt')     // '/a/b'

// __dirname 是当前文件所在目录
path.join(__dirname, 'data', 'config.json')`

const osUrlDemo = `const os = require('os')

os.platform()          // 'linux' / 'darwin' / 'win32'
os.cpus().length       // CPU 核心数
os.totalmem()          // 总内存
os.freemem()           // 空闲内存
os.homedir()           // 用户主目录

const { URL } = require('url')

const u = new URL('https://example.com:8080/path?name=alice#top')
u.hostname   // 'example.com'
u.port       // '8080'
u.pathname   // '/path'
u.searchParams.get('name')  // 'alice'`

const pathRuntime = `// path 模块的运行时等价物：手动处理字符串
// 浏览器没有 path，但可以理解它的核心思想

function join(...parts) {
  return parts
    .join('/')                       // 用 / 连接
    .replace(/\\/+/g, '/')           // 统一分隔符
    .replace(/\\/\\.\\//g, '/')       // 处理 ./
    .replace(/[^/]+/\\.\\.\\//g, '')  // 处理 ../
    .replace(/\\/+/g, '/')
}

log(join('a', 'b', 'c'))                    // a/b/c
log(join('/root', './x', '../y'))           // 应该得到 /root/y（简化版）

function extname(file) {
  const i = file.lastIndexOf('.')
  return i === -1 ? '' : file.slice(i)
}

log('extname("file.txt") =', extname('file.txt'))
log('extname("archive.tar.gz") =', extname('archive.tar.gz'))

function basename(file) {
  const parts = file.split('/')
  return parts[parts.length - 1]
}
log('basename("/a/b/file.txt") =', basename('/a/b/file.txt'))

log('')
log('✅ path 的核心就是"安全地处理路径字符串"')`

const fsSimulation = `// 模拟 fs.readFile 的"异步回调"模式
const fakeFs = {
  // 模拟磁盘上的文件
  files: {
    './data.txt': 'Hello, Node.js!',
    './config.json': '{"port": 3000}',
  },

  readFile(path, encoding, callback) {
    // 用 setTimeout 模拟"异步读取"（不会立刻返回）
    setTimeout(() => {
      if (this.files[path] === undefined) {
        callback(new Error('ENOENT: 文件不存在 ' + path), null)
      } else {
        callback(null, this.files[path])
      }
    }, 300)
  },
}

log('开始读文件...')

// 异步读：不阻塞，通过回调拿到结果
fakeFs.readFile('./data.txt', 'utf-8', (err, data) => {
  if (err) {
    logError('❌', err.message)
    return
  }
  log('✅ 读到内容:', data)
})

// 读一个不存在的文件
fakeFs.readFile('./missing.txt', 'utf-8', (err, data) => {
  if (err) {
    logError('❌', err.message)
    return
  }
  log(data)
})

log('主线程继续执行，没有被阻塞')`
</script>
