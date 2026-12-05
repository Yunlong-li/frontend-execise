<template>
  <div>
    <h1 class="page-title">生命周期</h1>
    <p class="page-subtitle">组件从「生」到「死」的全过程 —— 知道每个时机该干什么</p>

    <!-- ===== 生命周期是什么 ===== -->
    <h2 class="section-title">🔄 生命周期：组件的时间线</h2>
    <div class="section-content">
      <p>一个组件不是「天生就在屏幕上」的：它要被<strong>创建 → 挂载到 DOM → 随数据更新 → 最终卸载</strong>。
      Vue 在每个阶段前后都提供了<strong>钩子（hook）</strong>，让你能在这个准确的时机执行代码
      （取数、订阅、清理）。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 540"
        role="img"
        aria-label="Vue 组件生命周期七个阶段：setup、onBeforeMount、onMounted、onBeforeUpdate、onUpdated、onBeforeUnmount、onUnmounted"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="540" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="lifeY(0)"
          x2="52"
          :y2="lifeY(lifecycleSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in lifecycleSteps" :key="step.num">
          <rect
            x="88"
            :y="lifeY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="lifeY(i) - 31" width="6" height="62" rx="3" fill="#42b883" />
          <circle cx="52" :cy="lifeY(i)" r="18" fill="#42b883" />
          <text
            x="52"
            :y="lifeY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="lifeY(i) - 9"
            dominant-baseline="central"
            fill="#166534"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="lifeY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <!-- ===== 生命周期模拟 ===== -->
    <h2 class="section-title">📽️ 完整生命周期：执行顺序模拟</h2>
    <div class="section-content">
      <p>下面的模拟把整个生命周期按真实顺序走一遍：</p>
    </div>

    <CodeRunner :initial-code="lifecycleSim" />

    <div class="highlight-box warning">
      <strong>⚠️ 常见误区：</strong><code>onMounted</code> 是在 DOM<strong>真的插入后</strong>回调——
      在这里可以安全操作 DOM、发请求、启动定时器。而 <code>onBeforeMount</code> 时浏览器还没渲染，
      此时访问 DOM 会拿不到。
    </div>

    <!-- ===== 常用钩子 ===== -->
    <h2 class="section-title">🎯 实际项目最常用的钩子</h2>

    <table class="data-table">
      <thead>
        <tr><th>钩子</th><th>时机</th><th>典型用途</th></tr>
      </thead>
      <tbody>
        <tr><td><code>onMounted</code></td><td>DOM 挂载完成</td><td>发请求、初始化图表、绑定 window 事件</td></tr>
        <tr><td><code>onBeforeUnmount</code></td><td>组件即将卸载</td><td>清除定时器、解绑事件、取消订阅</td></tr>
        <tr><td><code>onUpdated</code></td><td>DOM 因数据更新而刷新</td><td>依赖新 DOM 的后续操作</td></tr>
        <tr><td><code>onActivated</code></td><td>被 keep-alive 缓存后重新激活</td><td>恢复被暂停的轮询</td></tr>
        <tr><td><code>onDeactivated</code></td><td>被 keep-alive 缓存（非卸载）</td><td>暂停定时器节省资源</td></tr>
      </tbody>
    </table>

    <!-- ===== 挂载时取数 ===== -->
    <h2 class="section-title">📡 经典模式：onMounted 取数</h2>
    <div class="section-content">
      <p>最常见场景是「进入页面 → 请求数据」。标准写法：</p>
    </div>
    <pre class="code-block">{{ mountFetchShape }}</pre>

    <div class="section-content">
      <p>注意两点：请求是<strong>异步</strong>的，可能组件已卸载才返回——
      所以卸载时要「放弃更新」或使用取消机制，避免内存泄漏/报错。下面模拟这个经典陷阱：</p>
    </div>

    <CodeRunner :initial-code="unmountedFetchSim" />

    <!-- ===== nextTick ===== -->
    <h2 class="section-title">⏱️ nextTick：等 DOM 更新完再干活</h2>
    <div class="section-content">
      <p>Vue 的 DOM 更新是<strong>异步批量</strong>的：你改 10 次数据，它只更新一次 DOM（同一轮微任务里合并）。
      有时你改了数据后<strong>立刻</strong>要读 DOM —— 但 DOM 还没更新，怎么办？用 <code>nextTick</code>：</p>
    </div>

    <CodeRunner :initial-code="nextTickSim" />

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>「<strong>挂载时取数，卸载时清理，更新后读数，改完 nextTick</strong>」。
      生命周期就是组件的一本行程表——在正确的站点上下车，别早也别晚。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 生命周期阶段：纵向步骤轨道
const lifecycleSteps = [
  { num: '1', title: 'setup', desc: '创建响应式状态（最先执行）' },
  { num: '2', title: 'onBeforeMount', desc: 'DOM 未插入' },
  { num: '3', title: 'onMounted', desc: 'DOM 已插入 ✅ 取数/订阅' },
  { num: '4', title: 'onBeforeUpdate', desc: '数据变，改 DOM 前' },
  { num: '5', title: 'onUpdated', desc: 'DOM 已更新' },
  { num: '6', title: 'onBeforeUnmount', desc: '卸载前（清理）' },
  { num: '7', title: 'onUnmounted', desc: '已卸载 ✅ 取消订阅' },
]

const lifeY = (i: number) => 60 + i * 68

const lifecycleSim = `// Vue 组件生命周期执行顺序模拟
// 按真实 Vue 3 的顺序打印

const hooks = {
  setup: function () { log('【setup】创建响应式状态（最先执行）') },
  beforeMount: function () { log('【onBeforeMount】DOM 还没插入') },
  mounted: function () { log('【onMounted】DOM 已插入 → 可以取数/操作DOM') },
  beforeUpdate: function () { log('【onBeforeUpdate】数据变了，DOM 将更新') },
  updated: function () { log('【onUpdated】DOM 已更新') },
  beforeUnmount: function () { log('【onBeforeUnmount】即将卸载（清理计时器）') },
  unmounted: function () { log('【onUnmounted】已卸载（取消订阅）') },
}

// 模拟组件的一次完整旅程
function simulateComponentLifecycle() {
  hooks.setup()
  hooks.beforeMount()
  hooks.mounted()
  // 模拟一次数据更新
  hooks.beforeUpdate()
  hooks.updated()
  // 模拟组件被移除
  hooks.beforeUnmount()
  hooks.unmounted()
}

log('组件一生（从创建到销毁）:')
log('----------------------------')
simulateComponentLifecycle()
log('----------------------------')
log()
log('✅ 挂载/卸载成对出现，更新阶段可反复发生')`

const mountFetchShape = `// 页面挂载后取数的标准模式
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const list = ref<string[]>([])
let cancelled = false
let timer: number | undefined

onMounted(async () => {
  const data = await fetchList()       // ① 发请求
  if (!cancelled) list.value = data    // ③ 回来了，若已卸载则放弃
})

onUnmounted(() => {
  cancelled = true                     // ② 用户离开页面
  clearInterval(timer)                 //    清理定时器/订阅
})
<\/script>`

const unmountedFetchSim = `// 经典陷阱：异步请求返回时组件已卸载
// 模拟"发请求 → 组件销毁 → 响应才回来"

function fetchData() {
  return delayedResolve('真实的服务器数据', 80)
}

// 情景 A：不做保护 —— 响应回来后没有组件了
async function dangerousFetch() {
  const data = await fetchData()
  // 这里如果 setState/改响应式，会警告内存泄漏
  log('  ✗ 请求返回:', data, '但组件已卸载 → 泄漏风险')
}

// 情景 B：加 cancelled 保护
let cancelled = false
async function safeFetch() {
  const data = await fetchData()
  if (cancelled) {
    log('  ✓ 请求返回:', data, '但 cancelled=true → 直接放弃，安全')
    return
  }
  // 组件还在，正常更新
  log('  ✓ 请求返回:', data, '组件还在 → 更新界面')
}

log('① 用户进入页面，发请求…')
log('   用户切走，组件卸载（cancelled = true）')
cancelled = true
runSimulation()

async function runSimulation() {
  await safeFetch()      // 请求回来时已卸载 → 走保护分支
  log()
  log('✅ 结论：异步回调里永远检查"组件是否还活着"，')
  log('   卸载时把 cancelled 置 true 是最简单可靠的保护')
  return true
}

function delayedResolve(val, ms) {
  return new Promise(function (resolve) { setTimeout(function () { resolve(val) }, ms) })
}`

const nextTickSim = `// nextTick：DOM 更新是异步的
// 模拟"改了数据立刻读 DOM"的场景

// Vue 的调度器（简化）：把更新任务推到微任务队列
let pending = false
const jobs = []

function queueJob(fn) {
  jobs.push(fn)
  if (!pending) {
    pending = true
    Promise.resolve().then(flushJobs)  // 微任务里统一执行
  }
}

function flushJobs() {
  pending = false
  jobs.splice(0).forEach(function (fn) { fn() })
}

// 模拟组件
const state = { value: 0 }
let domText = '0'     // DOM 里显示的内容

queueJob(function () {
  // 组件的更新任务：把 state 同步到 DOM
  domText = String(state.value)
  log('   [更新任务] DOM 已更新为 ' + domText)
})

log('① 执行 state.value = 5')
state.value = 5
log('   立刻同步读 DOM: domText =', domText, '← 还是旧的！')
log('   （因为更新任务还在队列里，没执行）')

log()
log('② 等 nextTick（微任务队列排空后）:')
Promise.resolve().then(function () {
  log('   DOM 现在 =', domText, '← 已经是最新值')
  log()
  log('✅ 这就是为什么改完数据要读 DOM 时，必须 await nextTick()')
  log('   Vue 真实做法：setTimeout(fn, 0) 再读，或 el.value 等框架内置钩子')
})`
</script>