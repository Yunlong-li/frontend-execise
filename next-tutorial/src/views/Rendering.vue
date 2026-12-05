<template>
  <div>
    <h1 class="page-title">② 渲染模型</h1>
    <p class="page-subtitle">SSG / SSR / ISR / CSR —— 同一份组件，按页面特性选择在什么时机、什么位置渲染</p>

    <!-- ===== 四种模式 ===== -->
    <h2 class="section-title">🎛️ 四种渲染模式</h2>

    <table class="data-table">
      <thead>
        <tr>
          <th>模式</th>
          <th>渲染时机</th>
          <th>更新频率</th>
          <th>典型用途</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>SSG（静态）</strong></td><td>构建时（build）</td><td>部署时才更新</td><td>博客、文档、营销页</td></tr>
        <tr><td><strong>ISR（增量）</strong></td><td>构建时 + 按 revalidate 定时</td><td>秒~天级更新</td><td>商品列表、新闻、榜单</td></tr>
        <tr><td><strong>SSR（动态）</strong></td><td>每次请求时</td><td>实时</td><td>个性化页、依赖 cookies 的页</td></tr>
        <tr><td><strong>CSR（客户端）</strong></td><td>浏览器内（'use client'）</td><td>实时</td><td>仪表盘、后台、强交互应用</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>🔑 关键点：</strong>Next.js 16 中<strong>是否静态/动态由页面代码自动推导</strong>——
      页面没用到 <code>cookies()</code> / <code>headers()</code> / <code>searchParams</code> 等动态 API
      或异步操作默认静态；一旦用到，自动转为动态渲染。你不需要手动声明，但可以用
      <code>export const dynamic = 'force-dynamic'</code> 显式强制。
    </div>

    <!-- ===== 仿真：推导规则 ===== -->
    <CodeRunner :initial-code="dynamicInferenceSim" />

    <!-- ===== ISR ===== -->
    <h2 class="section-title">⏱️ ISR：静态的速度 + 动态的新鲜度</h2>
    <div class="section-content">
      <p>ISR（Incremental Static Regeneration）是 Next.js 的招牌能力：页面<strong>构建时先生成静态版本</strong>，
      之后每过 <code>revalidate</code> 秒，<strong>后台重新生成一次</strong>，用户永远拿到缓存过的快响应，
      数据又不至于陈旧。参见 <code>export const revalidate = 60</code>。</p>
      <p>默认的 Data Cache（fetch 缓存）和 Full Route Cache（整页缓存）会<strong>级联</strong>：
      上层数据 revalidate 后，下层整页缓存跟着失效重算。</p>
    </div>

    <CodeRunner :initial-code="isrSim" />

    <!-- ===== 如何选择 ===== -->
    <h2 class="section-title">🧭 怎么选？</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 300"
        role="img"
        aria-label="渲染模式选择：内容几乎不变选 SSG，内容偶尔变选 ISR，每请求都不同选 SSR，纯应用界面选 CSR"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="next-select-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="300" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <path
          v-for="i in 3"
          :key="'arrow-' + i"
          :d="selectArrow(i - 1)"
          fill="none"
          stroke="#94a3b8"
          stroke-width="1.8"
          marker-end="url(#next-select-arrow)"
        />

        <g v-for="(opt, i) in renderOptions" :key="'opt-' + i">
          <rect
            :x="nodeX(i)"
            y="92"
            width="200"
            height="116"
            rx="12"
            :fill="opt.bg"
            :stroke="opt.border"
            stroke-width="1.3"
          />
          <rect :x="nodeX(i)" y="92" width="6" height="116" rx="3" :fill="opt.color" />
          <text
            :x="nodeX(i) + 18"
            y="122"
            dominant-baseline="central"
            :fill="opt.text"
            font-size="13.5"
            font-weight="700"
          >{{ opt.q }}</text>
          <text
            :x="nodeX(i) + 18"
            y="154"
            dominant-baseline="central"
            :fill="opt.color"
            font-size="16"
            font-weight="800"
          >{{ opt.mode }}</text>
          <text
            :x="nodeX(i) + 18"
            y="182"
            dominant-baseline="central"
            fill="#64748b"
            font-size="11.5"
          >{{ opt.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 动态渲染 ≠ 慢：</strong>SSR 页面仍然享受 Router Cache（客户端预取缓存），
      导航到已预取的动态页依然是秒开体验。权衡的是服务端渲染成本，不是用户感知速度。
    </div>

    <div class="highlight-box success">
      <strong>🎯 一句话总结：</strong>默认静态，需要更新就 ISR，需要实时就 SSR，需要纯交互就 CSR。
      选出模式后，Next.js 自动把缓存、预取、水合全部串起来。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 渲染模式选择：横向节点图
const renderOptions = [
  { q: '内容几乎不变？', mode: 'SSG 静态', desc: '博客 / 文档 / 营销页', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { q: '内容偶尔变？', mode: 'ISR 增量', desc: '新闻 / 商品 / 榜单', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { q: '每请求都不同？', mode: 'SSR 动态', desc: '个性化 / 依赖 cookies', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { q: '纯应用界面？', mode: 'CSR 客户端', desc: '仪表盘 / 后台 / 强交互', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]
const nodeX = (i: number) => 24 + i * 237
const selectArrow = (i: number) => 'M ' + (nodeX(i) + 200) + ' 150 L ' + (nodeX(i + 1) - 10) + ' 150'

const dynamicInferenceSim = `// ============================================
// 仿真：Next.js 如何根据代码推导渲染模式
// ============================================

// 每个"页面"列出它用到的动态 API
const pages = [
  {
    name: 'app/blog/[slug]/page.tsx',
    dynamicApis: [],
    note: '纯静态内容 → 构建时渲染（SSG）',
  },
  {
    name: 'app/products/page.tsx',
    dynamicApis: [],
    note: '+ export const revalidate = 300 → ISR',
  },
  {
    name: 'app/dashboard/page.tsx',
    dynamicApis: ['cookies()', 'headers()'],
    note: '含动态 API → 每次请求渲染（SSR）',
  },
  {
    name: 'app/search/page.tsx',
    dynamicApis: ['searchParams'],
    note: '读 URL 查询参数 → 动态渲染（SSR）',
  },
]

function decide(mode) {
  if (mode === 'revalidate') return 'ISR'
  if (mode === 'dynamic') return 'SSR（动态）'
  return 'SSG（静态）'
}

log('===== 渲染模式自动推导 =====')
pages.forEach(function (p) {
  const hasDynamic = p.dynamicApis.length > 0
  const hasRevalidate = p.note.indexOf('revalidate') !== -1

  let mode
  if (hasDynamic) mode = 'dynamic'
  else if (hasRevalidate) mode = 'revalidate'
  else mode = 'static'

  log('  ' + p.name)
  if (p.dynamicApis.length) {
    log('     检测到动态 API: ' + p.dynamicApis.join(', '))
  }
  log('   → ' + decide(mode) + '    ' + p.note)
})

log('')
log('📌 原则：不用动态 API 就静态，用了就动态，')
log('   需要定时刷新就加 revalidate —— 全自动推导，无需手写开关。')`

const isrSim = `// ============================================
// 仿真：ISR 时间线（revalidate = 30s）
// ============================================

// 模拟服务端缓存：页面在 0s 构建
let cache = { builtAt: 0, serves: 0 }
const revalidate = 30

function request(t) {
  const age = t - cache.builtAt
  if (age >= revalidate) {
    // 过期：触发后台重新生成，但本次仍返回旧缓存（stale-while-revalidate）
    const old = cache
    cache = { builtAt: t, serves: old.serves + 1 }
    log('  t=' + t + 's  缓存过期（age=' + age + 's）→ 后台重新生成，本次返回旧页')
    return 'response (stale)'
  }
  cache.serves++
  log('  t=' + t + 's  缓存未过期（age=' + age + 's）→ 直接返回缓存页')
  return 'response (cached)'
}

log('===== 每隔 10s 来一次请求，revalidate=30s =====')
log('')
log('t=0s  构建完成，生成静态页')
request(10)
request(20)
request(30)   // 恰好 30s：触发重新生成
request(40)
request(60)   // 再次过期
log('')
log('📌 ISR = 静态页 + 定时后台重生成：')
log('   用户永远拿到秒开的缓存页，内容最坏落后 revalidate 秒。')`
</script>