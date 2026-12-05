<template>
  <div>
    <h1 class="page-title">理解 Promise</h1>
    <p class="page-subtitle">JavaScript 异步编程的核心 —— 从回调地狱到优雅的 Promise</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 450"
        role="img"
        aria-label="Promise 知识地图：中心为 JavaScript Promise，按基础、链式与错误、进阶、实战四个模块连接 7 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="450" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <rect
          v-for="(group, gi) in mapGroups"
          :key="'band-' + gi"
          x="548"
          :y="bandY(gi)"
          width="392"
          :height="bandH(gi)"
          rx="14"
          :fill="group.bg"
          opacity="0.7"
        />

        <path
          v-for="(group, gi) in mapGroups"
          :key="'root-' + gi"
          :d="rootConnector(gi)"
          fill="none"
          :stroke="group.color"
          stroke-width="2"
          stroke-opacity="0.6"
        />

        <path
          v-for="(node, i) in mapNodes"
          :key="'branch-' + i"
          :d="branchConnector(i)"
          fill="none"
          :stroke="mapGroups[node.group].color"
          stroke-width="1.7"
          stroke-opacity="0.4"
        />

        <g v-for="(node, i) in mapNodes" :key="'leaf-' + i">
          <rect
            x="560"
            :y="leafY(i) - 15"
            width="370"
            height="30"
            rx="15"
            fill="#ffffff"
            :stroke="mapGroups[node.group].border"
            stroke-width="1.2"
          />
          <text
            x="578"
            :y="leafY(i)"
            dominant-baseline="central"
            :fill="mapGroups[node.group].text"
            font-size="14.5"
            font-weight="600"
          >{{ node.num }} {{ node.label }}</text>
        </g>

        <g v-for="(group, gi) in mapGroups" :key="'group-' + gi">
          <rect x="300" :y="groupY(gi) - 23" width="154" height="46" rx="13" :fill="group.color" />
          <text
            x="377"
            :y="groupY(gi) - 6"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="15"
            font-weight="700"
          >{{ group.name }}</text>
          <text
            x="377"
            :y="groupY(gi) + 11"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            fill-opacity="0.78"
            font-size="11"
          >{{ groupCount(gi) }} 章</text>
        </g>

        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#6366f1" />
        <text
          x="122"
          :y="centerY - 9"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="15"
          font-weight="700"
        >JavaScript Promise</text>
        <text
          x="122"
          :y="centerY + 17"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#e0e7ff"
          font-size="12.5"
        >7 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 为什么需要 Promise ===== -->
    <h2 class="section-title">🤔 为什么需要 Promise？</h2>
    <div class="section-content">
      <p>JavaScript 是<strong>单线程</strong>的。网络请求、文件读取、定时器这些耗时操作如果同步执行，页面会卡死。</p>
      <p>最早我们用<strong>回调函数 (callback)</strong> 处理异步：</p>
    </div>

    <CodeRunner
      :initial-code="callbackHellExample"
    />

    <div class="section-content" style="margin-top: 16px;">
      <p>这就是著名的 <strong>"回调地狱" (Callback Hell)</strong> —— 嵌套越来越深，代码向右倾斜，难以阅读和维护。</p>
      <p>Promise 的核心价值：<strong>把嵌套的回调变成链式调用</strong>，让异步代码像同步代码一样可读。</p>
    </div>

    <!-- ===== Promise 是什么 ===== -->
    <h2 class="section-title">📦 Promise 是什么？</h2>
    <div class="section-content">
      <p>Promise 是一个<strong>对象</strong>，代表一个<strong>未来才会完成</strong>的异步操作的结果。</p>
      <p>它有三种状态，且状态一旦改变就<strong>不可逆</strong>：</p>
    </div>

    <!-- 状态图 -->
    <div class="state-diagram">
      <svg
        viewBox="0 0 960 320"
        role="img"
        aria-label="Promise 状态机：pending 进行中，经 resolve 变为 fulfilled 已成功，或经 reject 变为 rejected 已失败"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="promise-ok-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#16a34a" />
          </marker>
          <marker id="promise-fail-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#dc2626" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="320" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <path
          v-for="(branch, i) in promiseBranches"
          :key="'pbranch-' + i"
          :d="branch.d"
          fill="none"
          :stroke="branch.color"
          stroke-width="2"
          stroke-opacity="0.55"
          :marker-end="'url(#' + branch.marker + ')'"
        />

        <text
          v-for="(branch, i) in promiseBranches"
          :key="'plabel-' + i"
          :x="branch.lx"
          :y="branch.ly"
          text-anchor="middle"
          dominant-baseline="central"
          :fill="branch.color"
          font-size="12.5"
          font-weight="600"
        >{{ branch.label }}</text>

        <g v-for="(state, i) in promiseStates" :key="'pstate-' + i">
          <rect
            :x="state.x"
            :y="state.y"
            :width="state.w"
            :height="state.h"
            rx="16"
            :fill="state.bg"
            :stroke="state.border"
            stroke-width="1.6"
          />
          <text
            :x="state.x + state.w / 2"
            :y="state.y + state.h / 2 - 9"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="state.text"
            font-size="16"
            font-weight="700"
          >{{ state.title }}</text>
          <text
            :x="state.x + state.w / 2"
            :y="state.y + state.h / 2 + 14"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="state.text"
            fill-opacity="0.75"
            font-size="12"
          >{{ state.sub }}</text>
        </g>
      </svg>
    </div>

    <div class="grid-2">
      <div class="highlight-box">
        <strong>关键规则：</strong><br/>
        • 状态只能从 pending → fulfilled<br/>
        • 或从 pending → rejected<br/>
        • <strong>一旦 settled（敲定），永不改变</strong>
      </div>
      <div class="highlight-box success">
        <strong>记忆技巧：</strong><br/>
        Promise 就像你点外卖——<br/>
        pending = 商家接单中<br/>
        fulfilled = 外卖送达 ✅<br/>
        rejected = 订单取消 ❌
      </div>
    </div>

    <CodeRunner
      :initial-code="stateExample"
      style="margin-top: 20px;"
    />

    <!-- ===== 基本用法 ===== -->
    <h2 class="section-title">🛠️ 基本用法概览</h2>

    <table class="data-table">
      <thead>
        <tr>
          <th>API</th>
          <th>作用</th>
          <th>返回值</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><code>new Promise(executor)</code></td>
          <td>创建一个 Promise</td>
          <td>Promise</td>
        </tr>
        <tr>
          <td><code>.then(onFulfilled, onRejected)</code></td>
          <td>处理成功/失败</td>
          <td>新 Promise（用于链式调用）</td>
        </tr>
        <tr>
          <td><code>.catch(onRejected)</code></td>
          <td>捕获错误</td>
          <td>新 Promise</td>
        </tr>
        <tr>
          <td><code>.finally(onFinally)</code></td>
          <td>无论成败都执行</td>
          <td>新 Promise</td>
        </tr>
        <tr>
          <td><code>Promise.all([])</code></td>
          <td>等待全部完成</td>
          <td>新 Promise</td>
        </tr>
        <tr>
          <td><code>Promise.race([])</code></td>
          <td>返回第一个完成的</td>
          <td>新 Promise</td>
        </tr>
        <tr>
          <td><code>Promise.allSettled([])</code></td>
          <td>等全部 settled</td>
          <td>新 Promise</td>
        </tr>
        <tr>
          <td><code>Promise.any([])</code></td>
          <td>任意一个成功</td>
          <td>新 Promise</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 最重要的认知：</strong><code>.then()</code> 和 <code>.catch()</code> 都返回一个新的 Promise，
      这是链式调用的基础。后续章节会详细讲解。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `JavaScript Promise
├─ ① 创建 Promise
│  ├─ new Promise(executor) ── executor 是同步执行的！
│  ├─ resolve(value) / reject(reason)
│  ├─ 三种状态：pending → fulfilled / rejected（不可逆）
│  ├─ 快捷方法：Promise.resolve / Promise.reject
│  └─ 应用场景：把回调式 API 包装成 Promise
├─ ② then / catch / finally
│  ├─ .then(onFulfilled, onRejected?) ── 总返回新 Promise
│  ├─ then 回调返回值 3 种情况 ── 普通值 / Promise / undefined
│  ├─ 一个 Promise 可绑多个 then ── 观察者模式（广播订阅）
│  ├─ .catch(fn) ── 等价于 .then(undefined, fn)
│  └─ .finally(fn) ── 无参数、不改链的值，用于收尾清理
├─ ③ 链式调用
│  ├─ 每次 .then() 返回新 Promise ── 形成值传递管道
│  ├─ 陷阱 1：忘记 return ── 下一个 then 收到 undefined
│  ├─ 陷阱 2：重复嵌套 ── 又写回了回调地狱
│  ├─ 陷阱 3：forEach 里 await 不生效 ── 改用 for...of
│  └─ 实战：用 Promise 链重写回调地狱
├─ ④ 错误处理
│  ├─ 错误冒泡 ── 一直向下游找最近的 .catch()
│  ├─ catch 放末尾（统一兜底）vs 放中间（可恢复）
│  ├─ unhandled rejection ── 没被捕获的 rejected Promise
│  ├─ throw 与 reject ── 链中抛错等价于返回 rejected
│  └─ 应用场景：接口失败提示、重试、降级
├─ ⑤ 静态组合器
│  ├─ Promise.all ── 等全部成功，一个失败全失败（fail-fast）
│  ├─ Promise.race ── 第一个 settle 的就返回（成或败）
│  ├─ Promise.allSettled ── 等全部结束，永不 reject
│  └─ Promise.any ── 任意一个成功即可，全败才 reject
├─ ⑥ async / await
│  ├─ async ── 返回值自动包成 Promise
│  ├─ await ── 解包 Promise，暂停函数但不阻塞主线程
│  ├─ try / catch ── 等价于 .catch()
│  └─ 陷阱：不必要的串行 ── 无依赖的请求用 Promise.all 并发
└─ ⑦ 异步模式 / Composable Hooks
   ├─ 并发控制 asyncPool ── 执行池 + Promise.race 卡位（面试必考）
   ├─ 超时控制 withTimeout ── race 一个会 reject 的定时器
   ├─ 重试 + 指数退避 ── 500ms → 1s → 2s
   ├─ 防抖异步请求 ── 停止输入 300ms 才发，丢弃旧结果
   ├─ 竞速 + 兜底 ── 主数据源超时则降级到缓存
   └─ 6 个 hooks：usePromise / useAsync / usePromiseAll /
      usePromiseQueue / useRetry / useDebouncedPromise`

// 知识地图 SVG 思维导图：中心 → 4 个模块 → 7 个章节
const mapGroups = [
  { name: '基础', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '链式与错误', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '进阶', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '实战', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '创建 Promise', group: 0 },
  { num: '②', label: 'then / catch / finally', group: 0 },
  { num: '③', label: '链式调用', group: 1 },
  { num: '④', label: '错误处理', group: 1 },
  { num: '⑤', label: '静态方法', group: 2 },
  { num: '⑥', label: 'async / await', group: 2 },
  { num: '⑦', label: '异步模式', group: 3 },
]

const groupRanges = [
  { from: 0, to: 1 },
  { from: 2, to: 3 },
  { from: 4, to: 5 },
  { from: 6, to: 6 },
]

const leafY = (i: number) => 42 + i * 58
const groupY = (g: number) => (leafY(groupRanges[g].from) + leafY(groupRanges[g].to)) / 2
const groupCount = (g: number) => groupRanges[g].to - groupRanges[g].from + 1
const bandY = (g: number) => leafY(groupRanges[g].from) - 20
const bandH = (g: number) => leafY(groupRanges[g].to) - leafY(groupRanges[g].from) + 40
const centerY = (groupY(0) + groupY(mapGroups.length - 1)) / 2
const rootConnector = (g: number) =>
  'M 220 ' + centerY + ' C 250 ' + centerY + ', 255 ' + groupY(g) + ', 300 ' + groupY(g)
const branchConnector = (i: number) => {
  const y = leafY(i)
  const gy = groupY(mapNodes[i].group)
  return 'M 454 ' + gy + ' C 500 ' + gy + ', 510 ' + y + ', 560 ' + y
}

// Promise 状态机：pending → fulfilled / rejected（保留绿/黄/红语义）
const promiseStates = [
  { x: 50, y: 120, w: 220, h: 80, title: '⏳ pending', sub: '进行中', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { x: 660, y: 50, w: 250, h: 76, title: '✅ fulfilled', sub: '已成功', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', text: '#166534' },
  { x: 660, y: 194, w: 250, h: 76, title: '❌ rejected', sub: '已失败', color: '#dc2626', bg: '#fef2f2', border: '#fecaca', text: '#991b1b' },
]

const promiseBranches = [
  { d: 'M 270 160 C 430 160, 470 88, 660 88', color: '#16a34a', marker: 'promise-ok-arrow', label: 'resolve(value)', lx: 440, ly: 101 },
  { d: 'M 270 160 C 430 160, 470 232, 660 232', color: '#dc2626', marker: 'promise-fail-arrow', label: 'reject(reason)', lx: 440, ly: 221 },
]

const callbackHellExample = `// ❌ 回调地狱 —— 获取用户 → 获取订单 → 获取商品详情
getUser(function(user) {
  log('用户:', user.name)
  getOrders(user.id, function(orders) {
    log('订单数:', orders.length)
    getProduct(orders[0].productId, function(product) {
      log('商品:', product.name)
      // 还想再加一层？继续缩进吧...
    })
  })
})
log('这段代码会先打印！')

// =========================
// 模拟函数（不用关注实现）
// =========================
function getUser(cb) {
  setTimeout(() => cb({ id: 1, name: 'Alice' }), 600)
}
function getOrders(uid, cb) {
  setTimeout(() => cb([{ productId: 101 }, { productId: 102 }]), 400)
}
function getProduct(pid, cb) {
  setTimeout(() => cb({ name: '机械键盘' }), 300)
}`

const stateExample = `// Promise 的三种状态演示
// 创建一个 Promise，1.5 秒后随机成功或失败

log('创建 Promise...')

const promise = new Promise((resolve, reject) => {
  log('  executor 立即执行！')
  setTimeout(() => {
    if (Math.random() > 0.5) {
      resolve('🎉 成功了！')
    } else {
      reject('💥 失败了！')
    }
  }, 1500)
})

// 查看初始状态
log('  Promise 状态: pending（进行中）')

// 处理结果
promise
  .then(value => log('  then:', value))
  .catch(err => logError('  catch:', err))

log('  Promise 已创建，等待结果中...')`
</script>
