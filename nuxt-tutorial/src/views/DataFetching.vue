<template>
  <div>
    <h1 class="page-title">③ 数据获取</h1>
    <p class="page-subtitle">服务端取数、一套代码两端跑 —— key 去重让重复请求彻底消失</p>

    <!-- ===== 三件套 ===== -->
    <h2 class="section-title">📡 数据获取三件套：<code>$fetch</code> / <code>useFetch</code> / <code>useAsyncData</code></h2>
    <div class="section-content">
      <p>Nuxt 的数据获取以一层薄封装为核心：<code>ofetch</code>（内置 HTTP 客户端，目标 URL 自动补全 baseURL
      并处理 Cookie/headers）。往上叠两层：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>API</th><th>做什么</th><th>什么时候用</th></tr>
      </thead>
      <tbody>
        <tr><td><code>$fetch(url)</code></td><td>裸请求，返回 Promise &lt;数据&gt;</td><td>事件回调里、函数里取一次数</td></tr>
        <tr><td><code>useFetch(url)</code></td><td>请求 + 响应式状态 + SSR 取数与 payload 传递</td><td>页面/组件顶层取数（90% 场景）</td></tr>
        <tr><td><code>useAsyncData(key, fn)</code></td><td>更底层：自己写取数函数，由 Nuxt 管理去重/缓存</td><td>取数逻辑复杂、要自定义 key 或并入别的调用</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ fetchUsage }}</pre>

    <!-- ===== key 去重 ===== -->
    <h2 class="section-title">🔑 灵魂机制：key 去重与共享</h2>
    <div class="section-content">
      <p>Nuxt 4 里 <code>useAsyncData</code> / <code>useFetch</code> 的行为：
      <strong>相同 key 的请求在全应用内只发一次</strong>，多个组件共享同一份数据；
      <strong>组件卸载后缓存自动清理</strong>，杜绝内存泄漏。这是框架帮你消灭的经典 N+1 请求。
      下面仿真这个「请求缓存池」：</p>
    </div>

    <CodeRunner :initial-code="keyDedupSim" />

    <!-- ===== 刷新与监听 ===== -->
    <h2 class="section-title">🔄 刷新与监听：数据怎么跟着变化走</h2>
    <div class="section-content">
      <p>取回来的数据是响应式的，但改变它的方式有讲究：</p>
      <p>· <code>refresh()</code>：重新执行取数并覆盖数据；<br/>
      · <code>watch: [...]</code>：监视某响应式值，一变就自动重新取数（翻页神器）；<br/>
      · <code>deep: true</code> / <code>transform</code>：监听深度 / 对返回数据做加工；<br/>
      · 每次取数期间 <code>pending</code> 自动变 <code>true</code>，正好做 loading 态。</p>
    </div>

    <pre class="code-block">{{ refreshUsage }}</pre>

    <!-- ===== 缓存策略 ===== -->
    <h2 class="section-title">⏳ 缓存策略：swr 与 stale-while-revalidate</h2>
    <div class="section-content">
      <p>数据不值钱地常刷会拖垮服务端，Nuxt 提供两个标配缓存开关：</p>
    </div>

    <pre class="code-block">{{ cacheUsage }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 看清楚这两个选项的差别：</strong><code>stale-while-revalidate</code>
      （<code>swr: true</code>，Nuxt 3.9+ / 4）：先返回缓存数据（stale），同时后台重新取数（revalidate）；
      <code>getCachedData</code>：完全用缓存、永不过期，除非手动 <code>refresh()</code>。
      前者适合「慢一点没关系、要新鲜」的数据；后者适合「重且几乎不变」的数据。
    </div>

    <!-- ===== payload 传递 ===== -->
    <h2 class="section-title">🎁 payload：为什么客户端不会重复请求</h2>
    <div class="section-content">
      <p>SSR 时服务端已经取过数了，如果浏览器端再发一次同样的请求就是浪费。
      Nuxt 的做法：把服务端取到的数据<strong>序列化进返回 HTML 的 <code>__NUXT__</code> payload 里</strong>，
      浏览器 hydration 时<strong>直接拿起用</strong>，同一页面的同 key 请求不会二次发起。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 290"
        role="img"
        aria-label="payload 传递三步：服务端取数、payload 序列化、浏览器 hydration 直接复用"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="290" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="payloadY(0)"
          x2="52"
          :y2="payloadY(payloadSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in payloadSteps" :key="step.num">
          <rect
            x="88"
            :y="payloadY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="payloadY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />
          <circle cx="52" :cy="payloadY(i)" r="18" :fill="step.color" />
          <text
            x="52"
            :y="payloadY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="step.numText"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="payloadY(i) - 9"
            dominant-baseline="central"
            :fill="step.text"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="payloadY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>交互取数用 <code>$fetch</code>、组件取数用 <code>useFetch</code>、
      复杂取数用 <code>useAsyncData</code>；同 key 只发一次请求；数据要新鲜就 <code>refresh()</code>，
      数据跟参数走就 <code>watch</code>；SSR 已取的数据通过 payload 白送给客户端——<strong>没有重复请求</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// payload 传递：纵向步骤轨道
const payloadSteps = [
  { num: '1', title: '服务端', desc: "useFetch('/api/x') 取到 data", color: '#00dc82', numText: '#0b3b2a', text: '#065f46' },
  { num: '2', title: 'payload 序列化', desc: 'data 写入 HTML 的 window.__NUXT__', color: '#00dc82', numText: '#0b3b2a', text: '#065f46' },
  { num: '3', title: '浏览器 hydration', desc: '直接读 payload，不再请求', color: '#16a34a', numText: '#ffffff', text: '#166534' },
]
const payloadY = (i: number) => 60 + i * 76

const fetchUsage = `<!-- 页面组件里（SSR 与客户端都会跑） -->
<script setup>
// ✅ 首选：useFetch —— 自动处理 SSR 取数 + payload + 去重
const { data: posts, pending, error, refresh } = await useFetch('/api/posts')

// 带参数（URL 变化自动重取，配合 watch）：
const page = ref(1)
const { data: list } = await useFetch('/api/posts', {
  query: { page },
})

// ✅ useAsyncData：自己做取数、自定义 key
const { data: user } = await useAsyncData(
  'user-' + id.value,            // key：同 key 共享
  () => $fetch('/api/user/' + id.value)
)

// ✅ $fetch：只在事件回调 / 一次性逻辑里用
function submit() {
  const res = await $fetch('/api/order', { method: 'POST', body: { sku: 'A1' } })
}
<\/script>`

const refreshUsage = `// 取数对象的完整形态
const { data, pending, error, refresh, status } = await useFetch('/api/products', {
  query: { category: activeCategory },
  watch: [activeCategory],      // activeCategory 变化 → 自动重新取数
  transform: (rows) => rows.filter(r => r.inStock),  // 先加工再存 data
})

// 手动刷新（分页切换后马上要最新数据）
const nextPage = async () => {
  page.value++
  await refresh()               // 用新 query 重取
}

// 取数期间做 loading
<template v-if="pending">加载中…</template>
<template v-else>数据：{{ data }}</template>`

const cacheUsage = `// ① swr：先用旧缓存顶着，后台悄悄刷新（数据新鲜度优先）
const { data } = await useFetch('/api/rank', {
  swr: true,
})

// ② getCachedData：完全吃缓存，除非手动 refresh
const { data: config } = await useFetch('/api/config', {
  getCachedData(key) {
    // 只缓存「配置」类请求，且写成键值表
    return configCacheMap.get(key)
  },
})

// ③ 更细粒度：缓存写入逻辑自定义
const { data } = await useAsyncData('list', () => $fetch('/api/list'), {
  getCachedData: (key) => myCache.get(key),
})`

const keyDedupSim = `// ============================================
// 仿真：useAsyncData 的 key 去重缓存池
// ============================================

// 全局缓存池（模拟 Nuxt 内部一个请求生命周期内的存储）
const pool = new Map()
let serverHits = 0   // 真实打到服务端的次数

function fetchFromServer(url) {
  serverHits++
  return 'API数据(' + url + ') 第' + serverHits + '次请求'
}

// 效仿 useAsyncData：同 key 共享，卸载清理
function useAsyncDataSim(key, fetcher) {
  if (pool.has(key)) {
    return { data: pool.get(key), fromCache: true }
  }
  const data = fetcher()
  pool.set(key, data)
  return { data: data, fromCache: false }
}

// 场景：一个页面里有三个组件都想拿同一个用户信息
log('=== 场景：3 个组件同时请求同一份用户数据 ===')

// 组件 A：UserCard
const a = useAsyncDataSim('profile', function () {
  return fetchFromServer('/api/user')
})
log('组件 A(UserCard)      → ' + a.data + (a.fromCache ? '（来自缓存）' : '（真实请求）'))

// 组件 B：UserMenu
const b = useAsyncDataSim('profile', function () {
  return fetchFromServer('/api/user')   // 同一个 key！
})
log('组件 B(UserMenu)      → ' + b.data + (b.fromCache ? '（来自缓存，没发新请求）' : ''))

// 组件 C：UserBadge
const c = useAsyncDataSim('profile', function () {
  return fetchFromServer('/api/user')
})
log('组件 C(UserBadge)     → ' + c.data + (c.fromCache ? '（来自缓存，没发新请求）' : ''))

log('')
log('📊 真实请求数：' + serverHits + ' 次（而不是 3 次）——去重生效！')

// 关键差异：换个 key 就重新请求
log('')
log('=== 对比：组件 D 用了不同 key（页面路径不同，各自独立）===')
const d = useAsyncDataSim('other-page-profile', function () {
  return fetchFromServer('/api/user')
})
log('组件 D(key 不同)      → ' + d.data + (d.fromCache ? '' : '（key 不同，独立请求）'))
log('真实请求数：' + serverHits + ' 次')

// 卸载清理
log('')
log('=== 组件 A/B/C 卸载（离开页面）===')
pool.delete('profile')
log('Nuxt 4 自动清理该 key 的缓存，避免内存泄漏；')
log('下次进页面会重新请求（refresh 后得到最新数据）。')
log('')
log('🧠 结论：key = 请求的身份 ID。同 ID 只发一次请求，')
log('   这就是 useFetch 自带 "避免 N+1 请求" 的底层机制。')`
</script>