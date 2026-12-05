<template>
  <div>
    <h1 class="page-title">② 渲染模式</h1>
    <p class="page-subtitle">同一份组件，按路由选择在服务端还是客户端渲染 —— Nuxt 的看家本领</p>

    <!-- ===== 三种模式 ===== -->
    <h2 class="section-title">🤔 三种基础渲染模式</h2>
    <div class="section-content">
      <p>一个 Web 页面「在哪儿被拼出来」，决定了它的 SEO、首屏速度和实时性。
      传统前端里你做一次选择就只能用一辈子；Nuxt 的核心能力是<strong>一个应用里混合使用</strong>：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>模式</th><th>渲染地点</th><th>优点</th><th>代价</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>SSR</strong>（默认）</td><td>每次请求由服务端渲染 HTML</td><td>SEO 好、首屏完整、数据永远新</td><td>需要服务器、每个请求都要跑渲染</td></tr>
        <tr><td><strong>SSG</strong>（静态生成）</td><td>构建时一次性渲染成静态文件</td><td>零服务器、全球 CDN、最快</td><td>内容构建后就固定，要更新得重新构建</td></tr>
        <tr><td><strong>SPA</strong>（csr）</td><td>浏览器端 JS 渲染</td><td>纯静态托管、交互最重也无压力</td><td>SEO 差、首屏慢（上一章讲过）</td></tr>
      </tbody>
    </table>

    <!-- ===== SSR 流程 ===== -->
    <h2 class="section-title">🏭 默认模式：同构渲染（SSR）</h2>
    <div class="section-content">
      <p>Nuxt 默认 <code>ssr: true</code>：一份组件代码，<strong>服务端跑一遍出 HTML，浏览器再跑一遍接管交互</strong>——
      这叫「同构」（Isomorphic / Universal）。关键认知：页面组件里写的 <code>useFetch</code> 等在
      <strong>服务端就执行了</strong>，数据已经嵌进返回的 HTML，浏览器端不会再触发重复请求（靠 payload 传递）。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 360"
        role="img"
        aria-label="SSR 同构渲染四步：请求到达、服务端渲染、HTML 加 payload 发给浏览器、hydration 接管交互"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="360" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="ssrFlowY(0)"
          x2="52"
          :y2="ssrFlowY(ssrFlowSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in ssrFlowSteps" :key="step.num">
          <rect
            x="88"
            :y="ssrFlowY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="ssrFlowY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />
          <circle cx="52" :cy="ssrFlowY(i)" r="18" :fill="step.color" />
          <text
            x="52"
            :y="ssrFlowY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="step.numText"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="ssrFlowY(i) - 9"
            dominant-baseline="central"
            :fill="step.text"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="ssrFlowY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 由此产生一条铁律：</strong>组件代码里<strong>不能直接访问浏览器专属 API</strong>
      （<code>window</code>、<code>document</code>、<code>localStorage</code>）——服务端渲染时会不存在。
      要用 <code>onMounted</code>（只在客户端执行）包裹，或包一层 <code>&lt;ClientOnly&gt;</code>。
    </div>

    <!-- ===== 静态生成 ===== -->
    <h2 class="section-title">🧊 SSG：构建时静态生成</h2>
    <div class="section-content">
      <p>内容基本不变、又特别在意速度的页面（落地页、博客、文档站），可以让 Nuxt
      在<strong>构建时</strong>就把它们渲染成 <code>.html</code> 纯静态文件，扔到任何静态托管/CDN 上。
      不用常驻服务器，没流量也扛得住。</p>
    </div>

    <pre class="code-block">{{ ssgSetup }}</pre>

    <!-- ===== 混合渲染 ===== -->
    <h2 class="section-title">🔀 混合渲染：routeRules 一页一策</h2>
    <div class="section-content">
      <p>Nuxt 3 起支持、Nuxt 4 全面默认的 <strong>hybrid 混合渲染</strong>：用 <code>routeRules</code>
      在 <code>nuxt.config.ts</code> 里给<strong>不同 URL 前缀</strong>配不同策略——博客页静态生成的
      同时，购物车页面保持实时 SSR，一个应用各取所需：</p>
    </div>

    <pre class="code-block">{{ routeRules }}</pre>

    <div class="section-content">
      <p>常见策略速查：<code>prerender</code>（构建期出静态文件）、<code>ssr</code>（每次服务端渲染）、
      <code>swr</code>（缓存一段时间后后台重新生成，即 stale-while-revalidate）、
      <code>static</code>（和 prerender 同族，用缓存）、<code>redirect</code>、<code>cors</code>。
      下面仿真一个 routeRules 引擎，看同一个请求在不同策略下的实际行为：</p>
    </div>

    <CodeRunner :initial-code="routeRulesSim" />

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>SSR 保新鲜、SSG 保速度、SPA 留给重交互后台；
      生产级答案是用 <strong>routeRules 混合</strong>——公开内容静态化、私密/实时内容走 SSR，
      缓存工具用 <code>swr</code>。判断"选哪种模式"的唯一标准是：<strong>内容多久变一次、内容要不要登录才能看</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// SSR 同构渲染：纵向步骤轨道
const ssrFlowSteps = [
  { num: '1', title: '请求到达', desc: 'GET /products/42', color: '#00dc82', numText: '#0b3b2a', text: '#065f46' },
  { num: '2', title: '服务端渲染', desc: '组合式函数在此运行，生成完整 HTML', color: '#00dc82', numText: '#0b3b2a', text: '#065f46' },
  { num: '3', title: 'HTML + payload', desc: '发给浏览器', color: '#00dc82', numText: '#0b3b2a', text: '#065f46' },
  { num: '4', title: 'hydration', desc: '浏览器接管，页面变可交互', color: '#16a34a', numText: '#ffffff', text: '#166534' },
]
const ssrFlowY = (i: number) => 60 + i * 76

const ssgSetup = `// nuxt.config.ts：全站静态生成
export default defineNuxtConfig({
  ssr: true,
  nitro: {
    prerender: {
      routes: ['/', '/about', '/products/1', '/products/2'],
    },
  },
})

// 构建后输出 .output/public/ 下全是纯静态 html
// 部署到任何静态托管即可（Nginx / GitHub Pages / CDN）`

const routeRules = `// nuxt.config.ts：按 URL 前缀混合渲染
export default defineNuxtConfig({
  routeRules: {
    '/': { prerender: true },            // 首页：构建期出静态
    '/docs/**': { prerender: true },     // 文档：全是静态
    '/products/**': { swr: 3600 },       // 商品：缓存 1 小时，过期后台刷新
    '/cart/**': { ssr: true },           // 购物车：永远实时 SSR
    '/admin/**': { redirect: '/login' }, // 后台：直接重定向
    '/api/legacy/**': { proxy: '/api/**' }, // 历史接口：转发
  },
})`

const routeRulesSim = `// ============================================
// 仿真：routeRules 混合渲染引擎
// ============================================

// ① 配置：模式名称 → 行为描述
const strategies = {
  prerender: '构建期已生成静态 .html，直接返回文件（零服务器压力）',
  ssr: '每次请求都在服务端现渲染，内容永远最新',
  swr: '有缓存先发缓存（可能旧 1 小时），同时后台悄悄重新生成新页面',
  redirect: '不渲染内容，直接 302 重定向到别处',
}

// ② 每个策略在"时间轴"上的表现
function simulate(strategy, path, isFirst) {
  if (strategy === 'redirect') return '请求 ' + path + ' → 302 重定向 /login（不发渲染）'
  if (strategy === 'prerender') {
    return '请求 ' + path + ' → 命中构建期静态文件（CDN 边缘直接返回，0ms 渲染）'
  }
  if (strategy === 'ssr') {
    return '请求 ' + path + ' → 服务端现场渲染 HTML（每次 40ms，内容永远新）'
  }
  // swr
  if (isFirst) return '请求 ' + path + ' → 首次：服务端渲染 + 写入缓存（下次直接用）'
  return '请求 ' + path + ' → 命中 1 小时缓存（秒回）→ 缓存过期前后台重新渲染'
}

// ③ 一个真实应用的路由规则（对应上面的 routeRules 示例）
const rules = [
  { path: '/', strategy: 'prerender' },
  { path: '/docs/guide', strategy: 'prerender' },
  { path: '/products/42', strategy: 'swr' },
  { path: '/cart', strategy: 'ssr' },
  { path: '/admin', strategy: 'redirect' },
]

log('=== 同一时间、同一应用里的一组请求 ===')
rules.forEach(function (r, i) {
  log('  ' + simulate(r.strategy, r.path, i === 2))
})
log('')
// 第二次请求 products/42 → 命中缓存
log('=== 2 分钟后，/products/42 再次被访问 ===')
log('  ' + simulate('swr', '/products/42', false))
log('')
log('📊 结论：prerender 白送速度、ssr 白送新鲜、swr 折中，')
log('   它们可以按 URL 和谐共存 —— 这就是 Hybrid（混合）渲染。')

// ④ 流量压力对比（模拟 1000 个请求）
function loadTest(strategy) {
  const costPerReq = strategy === 'prerender' ? 0.001 : strategy === 'ssr' ? 40 : 5
  return Math.round(1000 * costPerReq)
}
log('')
log('=== 1000 次请求的总渲染耗时对比（模拟）===')
log('  prerender : ' + loadTest('prerender') + 'ms（静态文件，几乎为零）')
log('  swr       : ' + loadTest('swr') + 'ms（大多命中缓存）')
log('  ssr       : ' + loadTest('ssr') + 'ms（每次都现渲染）')`
</script>