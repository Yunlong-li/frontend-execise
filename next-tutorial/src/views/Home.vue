<template>
  <div>
    <h1 class="page-title">Next.js 16 React 全栈框架</h1>
    <p class="page-subtitle">App Router · React Server Components · 缓存 —— 一个 React 仓库同时产出页面、接口和优化后的 HTML</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 410"
        role="img"
        aria-label="Next.js 知识地图：中心为 Next.js，按路由与渲染、数据与路由、缓存与变更、工程与部署四个模块连接 7 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="410" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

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
          stroke-width="1.6"
          stroke-opacity="0.4"
        />

        <g v-for="(node, i) in mapNodes" :key="'leaf-' + i">
          <rect
            x="560"
            :y="leafY(i) - 14"
            width="370"
            height="28"
            rx="14"
            fill="#ffffff"
            :stroke="mapGroups[node.group].border"
            stroke-width="1.2"
          />
          <text
            x="578"
            :y="leafY(i)"
            dominant-baseline="central"
            :fill="mapGroups[node.group].text"
            font-size="13.5"
            font-weight="600"
          >{{ node.num }} {{ node.label }}</text>
        </g>

        <g v-for="(group, gi) in mapGroups" :key="'group-' + gi">
          <rect x="300" :y="groupY(gi) - 22" width="154" height="44" rx="12" :fill="group.color" />
          <text
            x="377"
            :y="groupY(gi) - 6"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="14"
            font-weight="700"
          >{{ group.name }}</text>
          <text
            x="377"
            :y="groupY(gi) + 11"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            fill-opacity="0.78"
            font-size="10.5"
          >{{ groupCount(gi) }} 章</text>
        </g>

        <rect x="24" :y="centerY - 40" width="196" height="80" rx="18" fill="#0070f3" />
        <text
          x="122"
          :y="centerY - 8"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="15"
          font-weight="700"
        >Next.js 16 全栈框架</text>
        <text
          x="122"
          :y="centerY + 16"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#dbeafe"
          font-size="11.5"
        >7 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 什么是 Next.js ===== -->
    <div class="highlight-box">
      <strong>什么是 Next.js？</strong><br/>
      <strong>Next.js = React + 全栈框架</strong>。它把「路由、数据获取、渲染模式、API 路由、
      SEO、缓存」这些每个 Web 应用都要重复搭的骨架，用<strong>目录约定 + 配置</strong>一次性给好：
      在 <code>app/</code> 里放一个 <code>page.tsx</code>，就自动有了一个页面；
      在 <code>app/api/</code> 里放一个 <code>route.ts</code>，就自动有了一个接口。
      组件默认在<strong>服务端渲染（React Server Components）</strong>，静态页面无需 JS 也能展示。
    </div>

    <!-- ===== 解决什么问题 ===== -->
    <h2 class="section-title">🤔 Next.js 解决什么问题：纯 React SPA 的三道坎</h2>
    <div class="section-content">
      <p>只用 React 写 SPA（客户端渲染，CSR），项目上线后总会撞上这三堵墙：</p>
      <p>· <strong>SEO 没救</strong>——爬虫拿到的是只有一个空壳 <code>div</code> 的 HTML，内容全靠 JS 事后渲染；<br/>
      · <strong>首屏慢</strong>——用户要先下载整个 JS bundle、执行完才看得到内容；<br/>
      · <strong>业务逻辑分裂</strong>——前端要数据得再单独搭一套 Node/后端服务，两套代码两套部署。</p>
      <p>Next.js 的思路：<strong>组件默认在服务端渲染成完整 HTML</strong>（SSR/SSG），
      交互部分再以客户端组件水合，同时把「API 路由」收进同一个框架。下面模拟同一份内容，
      CSR 和 SSR 到达用户屏幕的路径差多少：</p>
    </div>

    <CodeRunner :initial-code="ssrVsCsr" />

    <div class="highlight-box warning">
      <strong>⚠️ 注意区分：</strong>SSR 不等于「页面变成静态的」——服务端渲染完 HTML 后，
      浏览器还会下载 JS 做 <strong>hydration（水合）</strong>，把页面上的交互接管回来。
      而 Next.js 更进一步：<strong>没有交互的页面直接输出纯静态 HTML（SSG）</strong>，
      连 JS 都不必发。具体组合见 ② 渲染模型一章。
    </div>

    <!-- ===== Next.js 16 长什么样 ===== -->
    <h2 class="section-title">📁 Next.js 16 的项目长什么样</h2>
    <div class="section-content">
      <p>Next.js 16（2025 年 11 月发布）默认使用 <strong>App Router</strong> 与 <strong>Turbopack</strong> 打包器，
      服务端代码和页面代码都放在 <code>app/</code> 目录，职责一眼分清：</p>
    </div>

    <pre class="code-block">{{ nextTree }}</pre>

    <div class="highlight-box">
      <strong>🔑 心智模型：</strong>Next.js 是「<strong>约定优于配置</strong>」的实践者——
      文件名就是路由、同名文件就是布局、export 的函数就是配置。你不需要去配置文件里
      <code>registerRoute()</code>，只要<strong>把文件放到对的位置</strong>，框架全部自动接好。
    </div>

    <!-- ===== 概念关系 ===== -->
    <h2 class="section-title">🗺️ 核心概念之间的关系</h2>

    <table class="data-table">
      <thead>
        <tr>
          <th>概念</th>
          <th>一句话解释</th>
          <th>典型场景</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>App Router</strong></td><td>app/ 目录结构 = 网站 URL 结构 + 布局层级</td><td>app/about/page.tsx → /about</td></tr>
        <tr><td><strong>渲染模型</strong></td><td>组件默认服务端渲染，交互部分客户端水合</td><td>静态页 SSG；动态数据 SSR；仪表盘 CSR</td></tr>
        <tr><td><strong>数据获取</strong></td><td>服务端组件里直接 async/await 取数，自带缓存</td><td>详情页取商品、首页取列表</td></tr>
        <tr><td><strong>路由深入</strong></td><td>动态段 [id] / 并行路由 / 拦截路由 / proxy 中间件</td><td>商品详情、侧栏同时渲染、登录守卫</td></tr>
        <tr><td><strong>缓存与性能</strong></td><td>三层缓存：Full Route / Data / Router Cache</td><td>静态页秒开、列表数据跨请求复用</td></tr>
        <tr><td><strong>数据变更与认证</strong></td><td>Server Actions 提交表单，认证守卫用 proxy</td><td>登录注册、评论提交、后台管理</td></tr>
        <tr><td><strong>工程与部署</strong></td><td>next.config 一处配置，metadata 管 SEO</td><td>Vercel / Node server / 静态导出</td></tr>
      </tbody>
    </table>

    <div class="section-content" style="margin-top: 16px;">
      <p>学习顺序建议：<strong>App Router → 渲染模型 → 数据获取 → 路由深入 → 缓存与性能 → 数据变更与认证 → 工程与部署</strong>。
      渲染模型是理解 Next.js 的分水岭——搞懂它，SSR/SSG/ISR/CSR 的取舍就全通了。</p>
    </div>

    <!-- ===== 一次请求的旅程 ===== -->
    <h2 class="section-title">🔧 一次请求在 Next.js 里怎么走</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 430"
        role="img"
        aria-label="一次请求在 Next.js 里走过的五步：浏览器请求、Next 服务端、RSC 渲染、返回 HTML、hydration 与 Router Cache"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="430" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="journeyY(0)"
          x2="52"
          :y2="journeyY(journeySteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in journeySteps" :key="step.num">
          <rect
            x="88"
            :y="journeyY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="journeyY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />
          <circle cx="52" :cy="journeyY(i)" r="18" :fill="step.color" />
          <text
            x="52"
            :y="journeyY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="step.numText"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="journeyY(i) - 9"
            dominant-baseline="central"
            :fill="step.text"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="journeyY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box success">
      <strong>🎯 一句话总结：</strong>Next.js 让你用<strong>一个 React 框架、一套代码</strong>同时拿到
      「首屏快、SEO 好、有后端」三样东西。学 Next.js 的重点不是学 React（你会 React 就够了），
      而是学它那套<strong>文件约定 + 缓存模型</strong>：文件放对位置，缓存想清楚，其余交给框架。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 知识地图 SVG：中心 → 4 个模块 → 7 个章节
const mapGroups = [
  { name: '路由与渲染', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '数据与路由', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '缓存与变更', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '工程与部署', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: 'App Router', group: 0 },
  { num: '②', label: '渲染模型', group: 0 },
  { num: '③', label: '数据获取', group: 1 },
  { num: '④', label: '路由深入', group: 1 },
  { num: '⑤', label: '缓存与性能', group: 2 },
  { num: '⑥', label: '数据变更与认证', group: 2 },
  { num: '⑦', label: '工程与部署', group: 3 },
]

const groupRanges = [
  { from: 0, to: 1 },
  { from: 2, to: 3 },
  { from: 4, to: 5 },
  { from: 6, to: 6 },
]

const leafY = (i: number) => 30 + i * 54
const groupY = (g: number) => (leafY(groupRanges[g].from) + leafY(groupRanges[g].to)) / 2
const groupCount = (g: number) => groupRanges[g].to - groupRanges[g].from + 1
const bandY = (g: number) => leafY(groupRanges[g].from) - 18
const bandH = (g: number) => leafY(groupRanges[g].to) - leafY(groupRanges[g].from) + 36
const centerY = (groupY(0) + groupY(mapGroups.length - 1)) / 2
const rootConnector = (g: number) =>
  'M 220 ' + centerY + ' C 250 ' + centerY + ', 255 ' + groupY(g) + ', 300 ' + groupY(g)
const branchConnector = (i: number) => {
  const y = leafY(i)
  const gy = groupY(mapNodes[i].group)
  return 'M 454 ' + gy + ' C 500 ' + gy + ', 510 ' + y + ', 560 ' + y
}

// 一次请求的旅程：纵向步骤轨道
const journeySteps = [
  { num: '1', title: '浏览器请求', desc: 'GET /products/42', color: '#0070f3', numText: '#ffffff', text: '#1e3a8a' },
  { num: '2', title: 'Next 服务端', desc: 'proxy 守卫 + 匹配路由', color: '#0070f3', numText: '#ffffff', text: '#1e3a8a' },
  { num: '3', title: 'RSC 渲染', desc: '服务端组件取数 + 输出 HTML', color: '#0070f3', numText: '#ffffff', text: '#1e3a8a' },
  { num: '4', title: '返回 HTML', desc: '含 RSC payload', color: '#0070f3', numText: '#ffffff', text: '#1e3a8a' },
  { num: '5', title: 'hydration + Router Cache', desc: '客户端接管交互与预取', color: '#16a34a', numText: '#ffffff', text: '#166534' },
]
const journeyY = (i: number) => 60 + i * 76

const mindMap = `Next.js 16 React 全栈框架
├─ ① App Router 与页面
│  ├─ app/ 目录约定 ── 目录即 URL
│  ├─ page.tsx / layout.tsx / loading.tsx / error.tsx
│  ├─ React Server Components ── 组件默认在服务端
│  ├─ 'use client' 边界 ── 交互才需要客户端
│  └─ 根布局必须含 <html> / <body>
├─ ② 渲染模型
│  ├─ 静态渲染 SSG ── 无动态依赖时构建期出 HTML
│  ├─ 动态渲染 SSR ── 有 cookies/headers 时请求期渲染
│  ├─ ISR 增量静态再生成 ── revalidate 定时刷新
│  ├─ CSR 客户端渲染 ── 'use client' + useEffect
│  └─ Turbopack 默认打包器 ── 更快冷启动与 HMR
├─ ③ 数据获取
│  ├─ 服务端组件里 async/await 直接取数
│  ├─ fetch 默认缓存（Data Cache）+ 静态提升
│  ├─ next: { revalidate } / no-store 控制缓存
│  ├─ Route Handlers ── app/api/route.ts
│  └─ 客户端取数用 SWR / TanStack Query
├─ ④ 路由深入
│  ├─ 动态段 [id] ── params 是异步 Promise
│  ├─ 并行路由 @slot / 拦截路由 (.)photo
│  ├─ Link / useRouter / redirect() / notFound()
│  ├─ proxy.ts ── Next 16 中间件（原 middleware.ts）
│  └─ generateMetadata ── SEO 与标题
├─ ⑤ 缓存与性能
│  ├─ Full Route Cache ── 服务端整页缓存（静态路由）
│  ├─ Data Cache ── fetch 结果跨请求复用
│  ├─ Router Cache ── 客户端导航内存缓存（预取）
│  ├─ revalidate / revalidatePath / revalidateTag
│  └─ Image/Font 优化 ── 内置 next/image
├─ ⑥ 数据变更与认证
│  ├─ Server Actions ── 'use server' 直接改数据
│  ├─ useActionState / useTransition pending 态
│  ├─ revalidatePath / revalidateTag 失效缓存
│  ├─ 认证守卫 ── proxy.ts 检查会话
│  └─ Auth.js 生态 ── 第三方登录
└─ ⑦ 工程与部署
   ├─ next.config.ts ── 框架配置中心
   ├─ 环境变量：NEXT_PUBLIC_* 才进客户端
   ├─ metadata API ── 静态/动态 SEO
   ├─ 部署：Vercel / Node server / 静态导出
   ├─ Next 15 → 16 迁移要点（proxy.ts / 异步 request）
   └─ Turbopack 默认 ── 不再默认 Webpack`

const nextTree = `my-next-app/
├─ app/                    # 👈 前端代码全在这（App Router）
│  ├─ layout.tsx           # 根布局：必须含 <html> <body>
│  ├─ page.tsx             # 首页 → /
│  ├─ about/
│  │  └─ page.tsx          # /about
│  ├─ products/
│  │  ├─ page.tsx          # /products
│  │  └─ [id]/
│  │     └─ page.tsx       # /products/42（动态段）
│  ├─ api/
│  │  └─ hello/
│  │     └─ route.ts       # /api/hello 接口
│  ├─ loading.tsx          # 路由级 loading（Suspense）
│  └─ error.tsx            # 路由级错误边界
├─ public/                 # 静态文件（favicon 等，原样发布）
├─ middleware.ts           # 见 ④：Next 16 中已改名为 proxy.ts
├─ next.config.ts          # 唯一配置文件
└─ package.json`

const ssrVsCsr = `// ============================================
// 同一份内容，CSR 与 SSR 的"到达用户屏幕"路径对比
// ============================================

function csrJourney(bundleMs) {
  const steps = []
  steps.push('1. 浏览器收到 HTML —— 内容只是个空壳：')
  steps.push('   <div id="root"></div>   ← 什么都没有')
  steps.push('2. 下载 JS bundle：' + bundleMs + 'ms（可能几百 KB）')
  steps.push('3. 浏览器执行 JS，React 挂载，内容才出现')
  steps.push('4. 爬虫视角：抓到的就是空壳 → SEO 堪忧')
  return steps
}

function ssrJourney(renderMs) {
  const steps = []
  steps.push('1. 请求打到 Next.js 服务端')
  steps.push('2. 服务端渲染组件，' + renderMs + 'ms 后返回完整 HTML：')
  steps.push('   <h1>商品标题</h1><p>商品详情…</p>  ← 内容已经在里面')
  steps.push('3. 浏览器直接展示，不用等 JS')
  steps.push('4. 爬虫视角：完整内容直接可见 → SEO 满分')
  return steps
}

log('========== 情景：用户打开一个商品详情页 ==========')
log('（JS bundle 执行 300ms，服务端渲染 40ms）')
log('')
log('❌ 纯 CSR（React SPA）：')
csrJourney(300).forEach(function (line) { log('  ' + line) })
log('')
log('✅ Next.js 默认 SSR/SSG：')
ssrJourney(40).forEach(function (line) { log('  ' + line) })
log('')
log('📊 关键差异：CSR 首屏要等 "HTML + JS 下载 + 执行"，')
log('   SSR 首屏只要 "一次请求 + 服务器渲染" 就出完整内容。')
log('   静态页面（SSG）连 JS 都不用发 → 更快。')`
</script>