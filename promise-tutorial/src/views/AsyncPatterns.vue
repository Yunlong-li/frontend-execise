<template>
  <div>
    <h1 class="page-title">异步模式 & Composable Hooks</h1>
    <p class="page-subtitle">面试高频异步模式 + 本项目的 6 个可复用 hooks 使用示范</p>

    <!-- ===== 模式列表 ===== -->
    <h2 class="section-title">🔥 面试高频异步模式</h2>

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">模式 1：并发控制（Promise 队列）</h3>
    <div class="section-content">
      <p>有 5 个任务，最多同时跑 2 个。跑完一个自动取下一个。代码里的注释逐行解释了原理。<strong>面试必考</strong>。</p>
    </div>
    <CodeRunner :initial-code="patternConcurrency" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">模式 1 进阶：带优先级的并发控制</h3>
    <div class="section-content">
      <p>在基础版本上加一个维度：每个任务有优先级（数字越大越优先），空闲时总是选最高优先级的任务执行。</p>
      <p><strong>关键变化：</strong>不能简单 for-of 了，需要维护一个优先队列，每完成一个就重新挑队头。</p>
    </div>
    <CodeRunner :initial-code="patternPriority" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">模式 2：超时控制</h3>
    <div class="section-content">
      <p>给一个 Promise 加上超时，超过指定时间自动 reject。</p>
    </div>
    <CodeRunner :initial-code="patternTimeout" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">模式 3：重试（带指数退避）</h3>
    <div class="section-content">
      <p>请求失败后自动重试，每次等待时间翻倍。</p>
    </div>
    <CodeRunner :initial-code="patternRetry" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">模式 4：防抖异步请求</h3>
    <div class="section-content">
      <p>搜索框输入 → 停 300ms 后才发请求，之前的请求结果被丢弃。</p>
    </div>
    <CodeRunner :initial-code="patternDebounce" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">模式 5：竞速 + 兜底</h3>
    <div class="section-content">
      <p>主数据源超时则用缓存兜底。</p>
    </div>
    <CodeRunner :initial-code="patternFallback" />

    <!-- ===== Composable Hooks 使用 ===== -->
    <h2 class="section-title">🪝 Composable Hooks 使用示例</h2>
    <div class="section-content">
      <p>本项目提供了 6 个可复用的 Promise hooks。在实际 Vue 组件中这样使用：</p>
    </div>

    <div class="card">
      <div class="card-title">📌 usePromise — 跟踪单个 Promise 生命周期</div>
      <pre style="font-size: 0.8rem; line-height: 1.8; background: none;"><code>import { usePromise } from '../composables/usePromise'

const { data, error, isLoading, execute, reset } = usePromise(
  (id: number) =&gt; fetch(\`/api/user/\${id}\`).then(r =&gt; r.json())
)

// 模板中：
// &lt;button @click="execute(1)"&gt;加载用户&lt;/button&gt;
// &lt;div v-if="isLoading"&gt;加载中...&lt;/div&gt;
// &lt;div v-if="data"&gt;{&#123; data.name &#125;}&lt;/div&gt;
// &lt;div v-if="error" class="error"&gt;{&#123; error &#125;}&lt;/div&gt;</code></pre>
    </div>

    <div class="card">
      <div class="card-title">📌 useAsync — 增强版（带竞态处理）</div>
      <pre style="font-size: 0.8rem; line-height: 1.8; background: none;"><code>import { useAsync } from '../composables/useAsync'

// 搜索场景：快速输入时自动丢弃旧的请求结果
const { data, loading, run } = useAsync(
  (keyword: string) =&gt; fetch(\`/api/search?q=\${keyword}\`).then(r =&gt; r.json()),
  { debounce: 300 }  // 防抖 300ms
)

// &lt;input @input="e =&gt; run(e.target.value)" /&gt;
// 只有最后一次输入的结果会显示！</code></pre>
    </div>

    <div class="card">
      <div class="card-title">📌 usePromiseAll — 响应式并发</div>
      <pre style="font-size: 0.8rem; line-height: 1.8; background: none;"><code>import { usePromiseAll } from '../composables/usePromiseAll'

const { results, loading, doneCount, totalCount, execute } = usePromiseAll([
  () =&gt; fetch('/api/a'),
  () =&gt; fetch('/api/b'),
  () =&gt; fetch('/api/c'),
])

// &lt;progress :value="doneCount" :max="totalCount" /&gt;
// 进度条实时更新</code></pre>
    </div>

    <div class="card">
      <div class="card-title">📌 usePromiseQueue — 并发控制队列</div>
      <pre style="font-size: 0.8rem; line-height: 1.8; background: none;"><code>import { usePromiseQueue } from '../composables/usePromiseQueue'

const queue = usePromiseQueue({ concurrency: 3 })

// 100 个任务，同时最多跑 3 个
urls.forEach(url =&gt; {
  queue.enqueue(() =&gt; fetch(url).then(r =&gt; r.json()))
})

// running.value = 当前运行数 (0~3)
// completed.value = 已完成数</code></pre>
    </div>

    <div class="card">
      <div class="card-title">📌 useRetry — 自动重试</div>
      <pre style="font-size: 0.8rem; line-height: 1.8; background: none;"><code>import { useRetry } from '../composables/useRetry'

const { data, loading, attempts, execute } = useRetry(
  () =&gt; fetch('/api/unreliable').then(r =&gt; r.json()),
  { maxRetries: 3, backoff: 'exponential', baseDelay: 1000 }
)

// 失败后在 1s、2s、4s 重试</code></pre>
    </div>

    <div class="card">
      <div class="card-title">📌 useDebouncedPromise — 防抖异步</div>
      <pre style="font-size: 0.8rem; line-height: 1.8; background: none;"><code>import { useDebouncedPromise } from '../composables/useDebouncedPromise'

const { data, loading, run, cancel } = useDebouncedPromise(
  (keyword: string) =&gt; fetch(\`/api/search?q=\${keyword}\`).then(r =&gt; r.json()),
  300
)

// &lt;input @input="e =&gt; run(e.target.value)" /&gt;
// 停止输入 300ms 后发请求</code></pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const patternConcurrency = `// 🔥 面试必考：并发控制
// 有 N 个任务，但最多同时执行 limit 个

function delay(ms, id) {
  return new Promise(resolve => {
    setTimeout(() => resolve(id), ms)
  })
}

// =============================================
// 核心实现（逐行注释版）
// =============================================
async function asyncPool(limit, tasks) {
  const results = []           // 存放所有任务的结果 Promise
  const executing = new Set()  // 🏊 "正在执行中"的 Promise 池

  for (const task of tasks) {
    // ① 能循环到这里的 task，说明池子里一定有空位：
    //    前几次循环：还没到 limit，循环畅行无阻
    //    后面的循环：被 await Promise.race 卡住，等有任务完成、
    //    clean 把它从池子里删掉、空位腾出来，循环才继续，task 才被取到
    //    所以 task 一被取到就可以立即启动——不是因为启动才说明有空位，
    //    而是有空位才轮得到它被取到
    const p = Promise.resolve().then(() => task())
    //    为什么不用 const p = task()？两个原因：
    //    ① task() 同步抛错会直接炸穿 for 循环，后续任务全挂。
    //       用 .then(() => task()) 兜底——同步 throw 自动变成 rejected Promise
    //    ② 保证 p 一定是 Promise，就算 task 意外返回了普通值
    results.push(p)            // 存起来，最后统一 .all()
    executing.add(p)           // 放进"执行池"

    // ② p 完成（成功或失败）后，自动从执行池中移除
    const clean = () => executing.delete(p)
    p.then(clean, clean)

    // ③ 池满了 → 停下来等。等任意一个完成 → clean 删除它 → 池有空位 → 循环继续
    if (executing.size >= limit) {
      // 🔑 await 和 for 在同一个函数里，所以 await 能暂停整个 for...of 循环！
      await Promise.race(executing)
    }
    // ← 回到循环头部取下一个 task（此时池里一定有空位）
  }

  // ④ 所有 task 都已启动，等最后一批全部完成
  // ────────────────────────────────────────────
  // 💡 每个 p 在函数中被订阅的位置：
  //    • p.then(clean, clean)      → 保洁（p 所在的那一轮，仅一次）
  //    • Promise.race(executing)   → 闸门（p 所在的那一轮及之后每一轮，
  //                                   只要 p 还没跑完就每次都会被重新订阅）
  //    • Promise.all(results)      → 收菜（循环结束后，仅一次）
  //    因此每个 p 被订阅的总次数不确定，跑得越慢被 race 订阅的次数越多。
  return Promise.all(results)
}

// =============================================
// 图解：limit=2 时的执行时序
// =============================================
// 任务1 ━━━━━━━━━━━━━━━━━━━━ (1s)
// 任务2 ━━━━━━━━━━ (0.5s)     ← 先完成 → 腾位给任务3
// 任务3           ━━━━━━━━━━━━━━━━━ (0.8s)
// 任务4                     ━━━━━━━━━ (0.4s) ← 先完成 → 腾位给任务5
// 任务5                              ━━━━ (0.3s)
//
// 2 个并发槽位，5 个任务，总耗时约 1.7s
// 如果单纯串行要 3.0s，如果全并发要 1.0s

// 测试：5 个任务，最多同时 2 个
const tasks = [
  () => { log('任务1 开始(1s)');  return delay(1000, 1).then(v => { log('✅ 任务1 完成'); return v }) },
  () => { log('任务2 开始(0.5s)'); return delay(500, 2).then(v => { log('✅ 任务2 完成'); return v }) },
  () => { log('任务3 开始(0.8s)'); return delay(800, 3).then(v => { log('✅ 任务3 完成'); return v }) },
  () => { log('任务4 开始(0.4s)'); return delay(400, 4).then(v => { log('✅ 任务4 完成'); return v }) },
  () => { log('任务5 开始(0.3s)'); return delay(300, 5).then(v => { log('✅ 任务5 完成'); return v }) },
]

asyncPool(2, tasks).then(results => {
  logSuccess('全部完成: ' + JSON.stringify(results))
})`

const patternPriority = `// 🔥 进阶：带优先级的并发控制
// 核心思路：不是简单的 for-of 循环，而是维护一个优先队列，
// 每完成一个任务就从队头取最高优先级的任务执行

function delay(ms, id) {
  return new Promise(resolve => {
    setTimeout(() => resolve(id), ms)
  })
}

// =============================================
// 带优先级的并发控制
// =============================================
async function asyncPoolPriority(limit, tasks) {
  const total = tasks.length
  const results = new Array(total)  // 保持结果顺序
  const executing = new Set()
  let completed = 0

  // ① 把 tasks 转成优先队列（按优先级降序排序）
  const queue = tasks
    .map((t, i) => ({ ...t, idx: i }))       // 记住原始位置
    .sort((a, b) => b.priority - a.priority)  // 优先级高的排前面

  // ② 启动一个任务（从队头取最高优先级）
  async function startNext() {
    if (queue.length === 0) return  // 没有等待中的任务了

    const task = queue.shift()                 // 取队头（最高优先级）
    log(\`  启动: \${task.name} (优先级 \${task.priority})\`)

    const p = Promise.resolve().then(() => task.fn())
    results[task.idx] = p                     // 放回原始位置
    executing.add(p)

    const clean = () => {
      executing.delete(p)
      completed++
      startNext()  // 🔑 完成一个立刻取下一个最高优先级的
    }
    p.then(clean, clean)
  }

  // ③ 启动首批（最多 limit 个）
  for (let i = 0; i < limit && queue.length > 0; i++) {
    startNext()
  }

  // ④ 等全部完成
  while (completed < total) {
    if (executing.size > 0) {
      await Promise.race(executing)  // 等任意一个完成 → clean 触发 startNext
    }
  }

  return Promise.all(results)
}

// =============================================
// 测试：优先级高的应该先执行
// =============================================
const tasks = [
  { name: '任务A', priority: 1, fn: () => { log('  A 工作中(1s)'); return delay(1000, 'A').then(v => { log('  ✅ A 完成'); return v }) } },
  { name: '任务B', priority: 3, fn: () => { log('  B 工作中(0.6s)'); return delay(600, 'B').then(v => { log('  ✅ B 完成'); return v }) } },
  { name: '任务C', priority: 2, fn: () => { log('  C 工作中(0.8s)'); return delay(800, 'C').then(v => { log('  ✅ C 完成'); return v }) } },
  { name: '任务D', priority: 5, fn: () => { log('  D 工作中(0.4s)'); return delay(400, 'D').then(v => { log('  ✅ D 完成'); return v }) } },
  { name: '任务E', priority: 2, fn: () => { log('  E 工作中(0.3s)'); return delay(300, 'E').then(v => { log('  ✅ E 完成'); return v }) } },
]

// limit=2，预期 D(5) 和 B(3) 最先启动
log('优先级队列: D(5) > B(3) > C(2) > E(2) > A(1)')
log('limit=2，首批应该是 D 和 B')
asyncPoolPriority(2, tasks).then(results => {
  logSuccess('全部完成: ' + JSON.stringify(results))
})`

const patternTimeout = `// 超时控制：给 Promise 加超时

function delay(ms) {
  return new Promise(r => setTimeout(r, ms))
}

function fetchData(delayMs, id) {
  return new Promise(resolve => {
    setTimeout(() => resolve(id + '的数据'), delayMs)
  })
}

// 核心实现
function withTimeout(promise, ms, msg = '操作超时') {
  const timeout = new Promise((_, reject) => {
    setTimeout(() => reject(new Error(msg)), ms)
  })
  return Promise.race([promise, timeout])
}

// 测试
async function test() {
  // 正常情况：请求比超时快
  try {
    const data = await withTimeout(fetchData(500, 'A'), 1000)
    logSuccess('正常:', data)
  } catch (e) {
    logError('超时:', e.message)
  }

  // 超时情况：请求比超时慢
  try {
    const data = await withTimeout(fetchData(2000, 'B'), 600)
    logSuccess('不会打印')
  } catch (e) {
    logError('超时:', e.message)
  }
}

test()`

const patternRetry = `// 重试 + 指数退避
// 面试手写高频题

function fetchUnstable() {
  return new Promise((resolve, reject) => {
    const ok = Math.random() > 0.6
    setTimeout(() => {
      if (ok) resolve('请求成功！')
      else reject(new Error('网络错误'))
    }, 300)
  })
}

// 核心实现
async function retry(fn, maxRetries = 3, baseDelay = 500) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      log(\`  第 \${attempt + 1} 次尝试...\`)
      const result = await fn()
      return result  // 成功就返回
    } catch (err) {
      if (attempt === maxRetries) {
        throw err  // 最后一次，真正抛出
      }
      // 指数退避：500ms → 1000ms → 2000ms
      const delay = baseDelay * Math.pow(2, attempt)
      log(\`  失败，\${delay}ms 后重试...\`)
      await new Promise(r => setTimeout(r, delay))
    }
  }
}

// 测试
retry(fetchUnstable, 3, 500)
  .then(result => logSuccess('✅', result))
  .catch(err => logError('❌ 全部失败:', err.message))`

const patternDebounce = `// 防抖异步请求（搜索框场景）
// 停止输入 300ms 后才真正发请求

function searchApi(keyword) {
  log('🌐 发起搜索:', keyword)
  return new Promise(resolve => {
    setTimeout(() => resolve(\`"\${keyword}" 的搜索结果\`), 500)
  })
}

// 核心实现
function createDebouncedSearch(fn, delay) {
  let timer = null
  let lastRun = 0

  return function(keyword) {
    const callTime = ++lastRun
    clearTimeout(timer)

    return new Promise(resolve => {
      timer = setTimeout(async () => {
        if (callTime === lastRun) {
          const result = await fn(keyword)
          resolve(result)
        }
      }, delay)
    })
  }
}

// 模拟快速输入
const search = createDebouncedSearch(searchApi, 300)

async function demo() {
  log('用户快速输入 "r" "re" "rea" "react"...')
  search('r')
  search('re')
  search('rea')
  search('react')

  // 只有最后一次 "react" 会真正发请求
  await delay(1000)
  logSuccess('只有最后一次输入触发了请求！')
}

function delay(ms) {
  return new Promise(r => setTimeout(r, ms))
}

demo()`

const patternFallback = `// 竞速 + 兜底：主源超时就降级到缓存

function fetchFromPrimary() {
  log('尝试从主服务器获取...')
  return new Promise(resolve => {
    setTimeout(() => resolve('主服务器数据'), 2000)
  })
}

function fetchFromCache() {
  log('尝试从缓存获取...')
  return new Promise(resolve => {
    setTimeout(() => resolve('缓存数据（可能稍旧）'), 300)
  })
}

// 核心实现
async function fetchWithFallback(primary, fallback, timeout) {
  try {
    // 主源 + 超时
    return await Promise.race([
      primary(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('主源超时')), timeout)
      ),
    ])
  } catch (err) {
    logError('主源失败:', err.message, '→ 使用兜底')
    return await fallback()
  }
}

// 主源 2 秒太慢，1 秒超时后走兜底
fetchWithFallback(fetchFromPrimary, fetchFromCache, 1000)
  .then(data => logSuccess('最终拿到:', data))`
</script>
