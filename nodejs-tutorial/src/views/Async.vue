<template>
  <div>
    <h1 class="page-title">异步编程</h1>
    <p class="page-subtitle">回调 → Promise → async/await 的进化之路</p>

    <!-- ===== 三种方式 ===== -->
    <h2 class="section-title">🗺️ 异步编程的三种写法</h2>
    <div class="section-content">
      <p>Node.js 里处理异步操作经历了三代演变：<strong>回调函数</strong> → <strong>Promise</strong> →
      <strong>async/await</strong>。理解这条进化路线，才能看懂各种老代码。</p>
    </div>

    <!-- ===== 回调 ===== -->
    <h2 class="section-title">📞 回调函数 &amp; error-first 约定</h2>
    <div class="section-content">
      <p>Node.js 传统异步 API 用回调，并遵循 <strong>error-first</strong> 约定：
      回调第一个参数是错误（<code>err</code>），成功时为 <code>null</code>。</p>
    </div>

    <pre class="code-block">{{ callbackStyle }}</pre>

    <CodeRunner :initial-code="callbackRuntime" />

    <div class="highlight-box warning">
      <strong>⚠️ 回调地狱：</strong>当多个异步操作有依赖时，回调会层层嵌套，代码向右倾斜成"金字塔"，
      难以阅读和维护。这就是引入 Promise 的动机。
    </div>

    <!-- ===== Promise ===== -->
    <h2 class="section-title">⛓️ Promise —— 把回调变链式</h2>

    <pre class="code-block">{{ promiseStyle }}</pre>

    <div class="highlight-box">
      <strong>💡 好处：</strong>Promise 用 <code>.then()</code> 链式调用替代嵌套，
      用 <code>.catch()</code> 统一捕获错误，代码结构从"向右缩进"变成"向下展开"。
    </div>

    <!-- ===== async/await ===== -->
    <h2 class="section-title">✨ async/await —— 像写同步一样写异步</h2>

    <pre class="code-block">{{ asyncStyle }}</pre>

    <CodeRunner :initial-code="asyncRuntime" />

    <!-- ===== 对比总结 ===== -->
    <h2 class="section-title">📋 三代写法对比</h2>
    <table class="data-table">
      <thead>
        <tr><th>方式</th><th>错误处理</th><th>可读性</th><th>场景</th></tr>
      </thead>
      <tbody>
        <tr><td>回调</td><td><code>err</code> 第一个参数</td><td>差（嵌套）</td><td>老代码、事件监听</td></tr>
        <tr><td>Promise</td><td><code>.catch()</code></td><td>中（链式）</td><td>可组合的异步操作</td></tr>
        <tr><td>async/await</td><td><code>try/catch</code></td><td>好（同步风格）</td><td>现代推荐写法</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>回调看 <code>err</code>，Promise 链 <code>then/catch</code>，
      async/await 配 <code>try/catch</code>。<strong>async/await 本质是 Promise 的语法糖</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const callbackStyle = `// error-first 回调
const fs = require('fs')

fs.readFile('./data.txt', 'utf-8', (err, data) => {
  if (err) {
    console.error('读取失败:', err.message)
    return
  }
  console.log('成功:', data)
})

// 回调地狱：三个有依赖的操作层层嵌套
readFile('a.txt', (err, a) => {
  if (err) throw err
  readFile('b.txt', (err, b) => {
    if (err) throw err
    writeFile('c.txt', a + b, (err) => {
      if (err) throw err
      console.log('完成')
    })
  })
})`

const promiseStyle = `// 把回调包装成 Promise
function readFile(path) {
  return new Promise((resolve, reject) => {
    fs.readFile(path, 'utf-8', (err, data) => {
      if (err) reject(err)
      else resolve(data)
    })
  })
}

// 链式调用，不再嵌套
readFile('a.txt')
  .then(a => readFile('b.txt').then(b => a + b))
  .then(result => writeFile('c.txt', result))
  .then(() => console.log('完成'))
  .catch(err => console.error('出错了:', err))

// 或使用 Promise.all 并行
Promise.all([readFile('a.txt'), readFile('b.txt')])
  .then(([a, b]) => writeFile('c.txt', a + b))`

const asyncStyle = `// async/await：像写同步代码
async function processFiles() {
  try {
    const a = await readFile('a.txt')   // 看起来像同步
    const b = await readFile('b.txt')
    await writeFile('c.txt', a + b)
    console.log('完成')
  } catch (err) {
    console.error('出错了:', err)
  }
}

processFiles()

// 并行：Promise.all + await
async function processAll() {
  const [a, b] = await Promise.all([
    readFile('a.txt'),
    readFile('b.txt'),
  ])
  return a + b
}`

const callbackRuntime = `// 回调 + error-first 模式的运行时演示
function readFile(path, callback) {
  const files = {
    'a.txt': 'Hello',
    'b.txt': 'World',
  }
  // 模拟异步读取
  setTimeout(() => {
    if (files[path] === undefined) {
      callback(new Error('文件不存在: ' + path), null)  // error-first
    } else {
      callback(null, files[path])
    }
  }, 300)
}

log('开始读取...')

readFile('a.txt', (err, data) => {
  if (err) {
    logError('❌', err.message)
    return
  }
  log('✅ a.txt =', data)
})

readFile('missing.txt', (err, data) => {
  if (err) {
    logError('❌', err.message)
    return
  }
  log(data)
})

log('主线程继续执行')`

const asyncRuntime = `// async/await 的运行时演示
// 模拟异步操作
async function fetchUser(id) {
  await delay(500)   // 模拟网络请求
  if (id <= 0) throw new Error('id 必须大于 0')
  return { id, name: '用户' + id }
}

async function main() {
  log('开始...')

  try {
    const user = await fetchUser(1)
    log('✅ 获取到:', user)

    const user2 = await fetchUser(2)
    log('✅ 获取到:', user2)

    // 会抛出异常
    await fetchUser(-1)
  } catch (e) {
    logError('❌ 捕获错误:', e.message)
  }

  log('结束')
}

main()

// 并行：同时发多个请求
async function parallel() {
  const users = await Promise.all([
    fetchUser(3),
    fetchUser(4),
    fetchUser(5),
  ])
  log('✅ 并行获取:', users)
}
parallel()`
</script>
