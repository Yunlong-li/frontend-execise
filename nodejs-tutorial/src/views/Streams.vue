<template>
  <div>
    <h1 class="page-title">流 Streams</h1>
    <p class="page-subtitle">处理大数据的高效方式 —— 边读边处理，而不是全部塞进内存</p>

    <!-- ===== 什么是流 ===== -->
    <h2 class="section-title">📦 什么是流？</h2>
    <div class="section-content">
      <p>流（Stream）让你<strong>分批处理数据</strong>，而不是一次性全部加载到内存。
      想象看视频：你不需要把整部电影下载完才播放，而是<strong>边下边看</strong>——这就是流的思想。</p>
    </div>

    <div class="highlight-box">
      <strong>💡 为什么要用流？</strong>如果文件有 10GB，一次性 <code>readFile</code> 会撑爆内存。
      用流则<strong>每次只读一小块（chunk）</strong>，处理完就丢掉，内存占用恒定。
    </div>

    <!-- ===== 流的四种类型 ===== -->
    <h2 class="section-title">🗂️ 流的四种类型</h2>
    <table class="data-table">
      <thead>
        <tr><th>类型</th><th>方向</th><th>典型例子</th></tr>
      </thead>
      <tbody>
        <tr><td>Readable（可读流）</td><td>数据流出</td><td><code>fs.createReadStream</code></td></tr>
        <tr><td>Writable（可写流）</td><td>数据流入</td><td><code>fs.createWriteStream</code></td></tr>
        <tr><td>Duplex（双工流）</td><td>双向</td><td>TCP socket</td></tr>
        <tr><td>Transform（转换流）</td><td>读写中间处理</td><td><code>zlib.createGzip</code></td></tr>
      </tbody>
    </table>

    <!-- ===== 读写流 ===== -->
    <h2 class="section-title">🔁 读写流与 pipe</h2>

    <pre class="code-block">{{ readWriteStream }}</pre>

    <div class="highlight-box">
      <strong>🔑 pipe（管道）：</strong><code>readable.pipe(writable)</code> 把可读流的输出接到可写流的输入，
      自动处理了<strong>背压（backpressure）</strong>——读太快时自动暂停，等写跟上再继续。
    </div>

    <!-- ===== 事件 ===== -->
    <h2 class="section-title">🎧 流的事件</h2>
    <table class="data-table">
      <thead>
        <tr><th>事件</th><th>触发时机</th></tr>
      </thead>
      <tbody>
        <tr><td><code>data</code></td><td>每读到一块数据</td></tr>
        <tr><td><code>end</code></td><td>数据读完了</td></tr>
        <tr><td><code>error</code></td><td>出错了</td></tr>
        <tr><td><code>finish</code></td><td>可写流写完（flush 完成）</td></tr>
      </tbody>
    </table>

    <!-- ===== 转换流 ===== -->
    <h2 class="section-title">🔄 Transform 转换流</h2>

    <pre class="code-block">{{ transformStream }}</pre>

    <!-- ===== 运行时模拟 ===== -->
    <h2 class="section-title">🔬 用异步生成器模拟流</h2>
    <div class="section-content">
      <p>浏览器没有文件流，但"分批处理数据"的模式可以用<strong>异步生成器</strong>完美模拟：</p>
    </div>

    <CodeRunner :initial-code="streamSimulation" />

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>流 = 分批（chunk）+ 事件（data/end/error）。
      <code>pipe</code> 自动处理背压；转换流在读写之间做加工。核心价值是<strong>省内存</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const readWriteStream = `const fs = require('fs')

// 创建可读流（每次读一小块）
const readable = fs.createReadStream('./big-file.txt', {
  highWaterMark: 64 * 1024,  // 每块 64KB
})

// 创建可写流
const writable = fs.createWriteStream('./copy.txt')

// 监听 data 事件，逐块处理
readable.on('data', (chunk) => {
  console.log('读到一块:', chunk.length, '字节')
  writable.write(chunk)
})

readable.on('end', () => {
  writable.end()
  console.log('复制完成')
})

// —— 更简洁的写法：pipe 自动连接 ——
fs.createReadStream('./big-file.txt')
  .pipe(fs.createWriteStream('./copy.txt'))`

const transformStream = `const { Transform } = require('stream')
const fs = require('fs')

// 自定义转换流：把每一块都转成大写
const upperCaseTransform = new Transform({
  transform(chunk, encoding, callback) {
    // 加工数据，然后传给下游
    callback(null, chunk.toString().toUpperCase())
  },
})

// 读文件 → 转大写 → 写文件
fs.createReadStream('./input.txt')
  .pipe(upperCaseTransform)
  .pipe(fs.createWriteStream('./output.txt'))

// 实用场景：gzip 压缩
const zlib = require('zlib')
fs.createReadStream('./big.txt')
  .pipe(zlib.createGzip())
  .pipe(fs.createWriteStream('./big.txt.gz'))`

const streamSimulation = `// 用异步生成器模拟"可读流"：分批产生数据
async function* createReadStream(data, chunkSize) {
  for (let i = 0; i < data.length; i += chunkSize) {
    await delay(200)   // 模拟读取延迟
    yield data.slice(i, i + chunkSize)
  }
}

// 模拟"可写流"：逐块接收
function createWriteStream(name) {
  return {
    chunks: [],
    write(chunk) {
      this.chunks.push(chunk)
      log('✍️ [' + name + '] 写入一块:', chunk)
    },
    get result() {
      return this.chunks.join('')
    },
  }
}

async function pipe(readable, writable) {
  // for await...of 逐个消费可读流产生的 chunk
  for await (const chunk of readable) {
    writable.write(chunk)
  }
  log('✅ 管道传输完成')
}

async function main() {
  const data = 'Node.js Streams 分块处理数据'
  const readable = createReadStream(data, 8)   // 每块 8 个字符
  const writable = createWriteStream('out.txt')

  log('开始 pipe...')
  await pipe(readable, writable)

  log('')
  log('最终结果:', writable.result)
  log('')
  log('✅ 每次只处理一小块，内存占用恒定')
}

main()`
</script>
