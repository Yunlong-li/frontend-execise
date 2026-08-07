<template>
  <div>
    <h1 class="page-title">静态方法：all / race / allSettled / any</h1>
    <p class="page-subtitle">4 个 Promise 组合器 —— 面试必问，每个的行为都不同</p>

    <table class="data-table">
      <thead>
        <tr><th>方法</th><th>返回时机</th><th>失败行为</th><th>返回值</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>Promise.all</code></td>
          <td>全部成功</td>
          <td>一个失败就立刻失败</td>
          <td>所有结果组成的数组</td>
        </tr>
        <tr>
          <td><code>Promise.race</code></td>
          <td>第一个 settle</td>
          <td>看第一个 settle 的结果</td>
          <td>第一个 settle 的值</td>
        </tr>
        <tr>
          <td><code>Promise.allSettled</code></td>
          <td>全部 settle</td>
          <td>永远不会失败</td>
          <td>{status, value/reason}[]</td>
        </tr>
        <tr>
          <td><code>Promise.any</code></td>
          <td>任意一个成功</td>
          <td>全部失败才失败</td>
          <td>第一个成功的值</td>
        </tr>
      </tbody>
    </table>

    <!-- ===== Promise.all ===== -->
    <h2 class="section-title">📦 Promise.all — 等待全部成功</h2>
    <div class="section-content">
      <p><strong>使用场景：</strong>同时发起多个独立请求，全部完成后一起处理。</p>
      <p><strong>⚠️ 特点：</strong>一个失败，整体失败（fail-fast）。</p>
    </div>

    <CodeRunner :initial-code="promiseAllExample" />

    <!-- ===== Promise.race ===== -->
    <h2 class="section-title">🏎️ Promise.race — 竞速（第一个返回的）</h2>
    <div class="section-content">
      <p><strong>使用场景：</strong>超时控制、多个数据源取最快的。</p>
      <p><strong>⚠️ 注意：</strong>race 返回的是第一个 <strong>settle</strong> 的（不论是成功还是失败）！</p>
    </div>

    <CodeRunner :initial-code="promiseRaceExample" />

    <!-- ===== Promise.allSettled ===== -->
    <h2 class="section-title">📋 Promise.allSettled — 等全部结束（最安全）</h2>
    <div class="section-content">
      <p><strong>使用场景：</strong>多个独立请求，需要知道每个的结果，不管成败。</p>
      <p><strong>✅ 特点：</strong>永远不会 reject，每个结果都是 <code>{ status, value/reason }</code>。</p>
    </div>

    <CodeRunner :initial-code="promiseAllSettledExample" />

    <!-- ===== Promise.any ===== -->
    <h2 class="section-title">🎯 Promise.any — 任意一个成功即可</h2>
    <div class="section-content">
      <p><strong>使用场景：</strong>从多个镜像/备用服务器拉取数据，只要有一个成功就行。</p>
      <p><strong>特点：</strong>只有<strong>全部失败</strong>才会 reject。</p>
    </div>

    <CodeRunner :initial-code="promiseAnyExample" />

    <!-- ===== 对比总结 ===== -->
    <h2 class="section-title">🎯 一图看懂区别</h2>
    <div class="card">
      <pre style="font-size: 0.8rem; line-height: 2; background: none;"><code>假设有 3 个 Promise：p1(成功,1s)  p2(失败,2s)  p3(成功,3s)

Promise.all         → 3s 后失败（p2 失败导致全部失败）
Promise.race        → 1s 后成功（p1 第一个 settle）
Promise.allSettled  → 3s 后返回 [{成功},{失败},{成功}]
Promise.any         → 1s 后成功（p1 是第一个成功的）</code></pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const promiseAllExample = `// Promise.all — 等待全部成功
// 失败一个就全失败 (fail-fast)

function fetchItem(id, delay, shouldFail = false) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) reject('商品' + id + ' 获取失败')
      else resolve({ id, name: '商品' + id })
    }, delay)
  })
}

log('并发请求 3 个商品...')

Promise.all([
  fetchItem(1, 1000),
  fetchItem(2, 600),
  fetchItem(3, 800),
])
  .then(results => {
    // results 的顺序和输入顺序一致，不是完成顺序！
    logSuccess('全部成功:')
    results.forEach(r => log('  -', r.name))
  })
  .catch(err => {
    logError('有失败:', err)
  })

// 💥 如果有一个失败：
// Promise.all([
//   fetchItem(1, 1000),
//   fetchItem(2, 600, true),  // 这个失败
//   fetchItem(3, 800),
// ]).catch(err => logError('失败:', err))
// 600ms 时就会进 catch，不等其他两个`

const promiseRaceExample = `// Promise.race — 第一个 settle 的胜出
// 成功也行，失败也行，只看速度

function fetchFrom(source, delay, shouldFail = false) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) reject(source + ' 挂了')
      else resolve(source + ' 返回数据')
    }, delay)
  })
}

log('从 3 个源竞速获取数据...')

Promise.race([
  fetchFrom('CDN-A', 1200),
  fetchFrom('CDN-B', 500),    // 这个最快
  fetchFrom('CDN-C', 800),
])
  .then(data => logSuccess('最快的结果:', data))
  .catch(err => logError('失败:', err))

// 🔥 典型应用：超时控制
// function withTimeout(promise, ms) {
//   const timeout = new Promise((_, reject) =>
//     setTimeout(() => reject('超时了！'), ms)
//   )
//   return Promise.race([promise, timeout])
// }`

const promiseAllSettledExample = `// Promise.allSettled — 等全部结束，无论成败
// 最稳的方案

function fetchData(id, delay, shouldFail = false) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) reject('数据源' + id + ' 错误')
      else resolve({ id, data: 'Data-' + id })
    }, delay)
  })
}

log('请求所有数据源（不关心个别失败）...')

Promise.allSettled([
  fetchData(1, 800),
  fetchData(2, 500, true),  // 这个会失败
  fetchData(3, 600),
])
  .then(results => {
    results.forEach((r, i) => {
      if (r.status === 'fulfilled') {
        logSuccess(\`  源\${i+1} 成功: \`, r.value.data)
      } else {
        logError(\`  源\${i+1} 失败: \`, r.reason)
      }
    })
    // 统计
    const success = results.filter(r => r.status === 'fulfilled').length
    log(\`\\n统计: \${success}/\${results.length} 成功\`)
  })`

const promiseAnyExample = `// Promise.any — 任意一个成功就行
// 全部失败才 reject

function fetchFromCdn(name, delay, shouldFail = false) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) reject(name + ' 不可用')
      else resolve({ cdn: name, data: '资源数据' })
    }, delay)
  })
}

log('从多个 CDN 尝试获取资源...')

Promise.any([
  fetchFromCdn('CDN-东京', 1200, true),  // 失败
  fetchFromCdn('CDN-新加坡', 800, true), // 也失败
  fetchFromCdn('CDN-美西', 1000),        // 成功！
  fetchFromCdn('CDN-法兰克福', 600, true), // 失败（不用等，已经有一个成功了）
])
  .then(result => {
    logSuccess('第一个成功的:', result.cdn, result.data)
  })
  .catch(err => {
    // 只有全部失败才会到这里
    logError('全部 CDN 都不可用!')
  })

// 对比：如果全部失败会怎样？
// Promise.any([
//   Promise.reject('A 失败'),
//   Promise.reject('B 失败'),
// ]).catch(err => {
//   logError(err) // AggregateError: All promises were rejected
// })`
</script>
