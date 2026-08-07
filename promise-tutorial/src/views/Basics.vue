<template>
  <div>
    <h1 class="page-title">创建 Promise</h1>
    <p class="page-subtitle">掌握 <code>new Promise()</code> 构造函数，理解 executor、resolve 和 reject</p>

    <!-- ===== 基本语法 ===== -->
    <h2 class="section-title">📝 基本语法</h2>
    <div class="section-content">
      <p>Promise 构造函数接收一个 <strong>executor（执行器）函数</strong>，这个函数有两个参数：</p>
      <ul style="margin: 12px 0 12px 24px; line-height: 2;">
        <li><code>resolve(value)</code> — 操作成功时调用，将 Promise 变为 fulfilled</li>
        <li><code>reject(reason)</code> — 操作失败时调用，将 Promise 变为 rejected</li>
      </ul>
    </div>

    <CodeRunner :initial-code="basicSyntax" />

    <div class="highlight-box warning">
      <strong>⚠️ 重要：</strong>executor 函数是<strong>同步执行</strong>的！<code>new Promise(...)</code> 一调用，
      executor 马上运行。异步的只是 resolve/reject 的回调。
    </div>

    <CodeRunner :initial-code="syncExecutor" />

    <!-- ===== 常见模式 ===== -->
    <h2 class="section-title">🔁 常见创建模式</h2>

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">模式 1：包装回调 API</h3>
    <div class="section-content">
      <p>把旧的 callback 风格的 API 包装成返回 Promise 的函数。面试和工作中都非常常用。</p>
    </div>

    <CodeRunner :initial-code="wrapCallback" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">模式 2：setTimeout → Promise</h3>
    <CodeRunner :initial-code="delayPattern" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">模式 3：立即 resolve / reject</h3>
    <CodeRunner :initial-code="immediateResolve" />

    <!-- ===== 快捷方法 ===== -->
    <h2 class="section-title">⚡ 快捷静态方法</h2>
    <table class="data-table">
      <thead>
        <tr><th>方法</th><th>说明</th><th>示例</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>Promise.resolve(value)</code></td>
          <td>返回一个已成功的 Promise</td>
          <td><code>Promise.resolve(42)</code></td>
        </tr>
        <tr>
          <td><code>Promise.reject(reason)</code></td>
          <td>返回一个已失败的 Promise</td>
          <td><code>Promise.reject('错了')</code></td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 面试技巧：</strong>将 callback API 包装成 Promise 是面试高频考点。
      核心思路：在 callback 中调用 resolve/reject。记住这个模板就够了！
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const basicSyntax = `// new Promise(executor) 基本用法
// executor = (resolve, reject) => { ... }

const p = new Promise((resolve, reject) => {
  // 模拟异步操作：2秒后成功
  setTimeout(() => {
    resolve('数据加载完成！')
    // 如果失败就调用 reject
    // reject(new Error('网络错误'))
  }, 2000)
})

log('Promise 已创建，等待结果...')

p.then(data => {
  logSuccess('✅ ' + data)
}).catch(err => {
  logError('❌ ' + err.message)
})`

const syncExecutor = `// executor 是同步执行的！
let count = 0

const p = new Promise((resolve, reject) => {
  count++
  log('1. executor 执行中, count =', count)  // 最先打印！
  resolve('done')
  count++
  log('2. resolve 之后, count =', count) // resolve 后代码继续执行！
})

log('3. Promise 创建完毕, count =', count)

p.then(v => log('4. then:', v))

// 输出顺序：1 → 2 → 3 → 4
// executor 同步执行 → new Promise 返回 → then 回调异步执行`

const wrapCallback = `// 🔥 面试必会：将 callback 包装成 Promise
// 比如 Node.js 的 fs.readFile(path, callback)

// 原始 callback 风格的函数
function readFileCallback(path, callback) {
  log('读取文件:', path)
  setTimeout(() => {
    if (path === 'error.txt') {
      callback(new Error('文件不存在'), null)
    } else {
      callback(null, '文件内容：Hello Promise!')
    }
  }, 1000)
}

// ✅ 包装成 Promise 版本
function readFilePromise(path) {
  return new Promise((resolve, reject) => {
    readFileCallback(path, (err, data) => {
      if (err) {
        reject(err)      // 失败 → reject
      } else {
        resolve(data)    // 成功 → resolve
      }
    })
  })
}

// 使用 Promise 版本 —— 清爽！
readFilePromise('data.txt')
  .then(data => logSuccess('✅ ' + data))
  .catch(err => logError('❌ ' + err.message))

// 对比：如果还用 callback
// readFileCallback('data.txt', (err, data) => {
//   if (err) { console.error(err); return }
//   console.log(data)
// })`

const delayPattern = `// 将 setTimeout 包装成 Promise
// 面试手写常考！

function delay(ms) {
  return new Promise(resolve => {
    setTimeout(resolve, ms)
  })
}

// 现在可以优雅地等待
async function demo() {
  log('开始...')
  await delay(1000)
  log('1 秒后')
  await delay(500)
  log('又过了 0.5 秒')
  logSuccess('完成！')
}

demo()`

const immediateResolve = `// Promise.resolve() 和 Promise.reject()

// 快捷方式：创建一个已经成功的 Promise
const p1 = Promise.resolve('立即成功')
p1.then(v => log('p1:', v))

// 等价于：
const p2 = new Promise(resolve => resolve('立即成功'))

// 快捷方式：创建一个已经失败的 Promise
const p3 = Promise.reject('立即失败')
p3.catch(e => logError('p3:', e))

// ⚠️ 注意：即使是立即 resolve/reject，
// then/catch 回调也是异步执行的！
log('这行先打印')
Promise.resolve('A').then(v => log('这行后打印:', v))
log('这行也先打印')
// 输出顺序：先打印 → 也先打印 → 后打印: A`
</script>
