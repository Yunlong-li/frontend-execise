<template>
  <div>
    <h1 class="page-title">Nuxt 4 全栈框架</h1>
    <p class="page-subtitle">一个 Vue 项目搞定页面、接口和部署 —— 文件即路由、文件即 API、渲染策略随心配</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 410"
        role="img"
        aria-label="Nuxt 知识地图：中心为 Nuxt，按路由与渲染、数据与组件、服务端、工程与部署四个模块连接 7 个章节"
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

        <rect x="24" :y="centerY - 40" width="196" height="80" rx="18" fill="#00dc82" />
        <text
          x="122"
          :y="centerY - 8"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#0b3b2a"
          font-size="16"
          font-weight="700"
        >Nuxt 4 全栈框架</text>
        <text
          x="122"
          :y="centerY + 16"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#065f46"
          font-size="11.5"
        >7 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 什么是 Nuxt ===== -->
    <div class="highlight-box">
      <strong>什么是 Nuxt？</strong><br/>
      <strong>Nuxt = Vue + 约定式全栈框架</strong>。它把「路由、数据获取、渲染模式、服务端 API、
      SEO、部署」这些每个 Web 应用都要重复搭的骨架，用<strong>目录约定 + 配置</strong>一次性给好：
      你在 <code>pages/</code> 里放一个 <code>about.vue</code>，就自动有了 <code>/about</code> 页面；
      在 <code>server/api/</code> 里放一个 <code>hello.ts</code>，就自动有了一个 POST/GET 接口。
      <strong>一个代码仓库，同时产出前端页面和后端 API</strong>，跑在统一的 Nitro 服务上。
    </div>

    <!-- ===== 解决什么问题 ===== -->
    <h2 class="section-title">🤔 Nuxt 解决什么问题：纯前端 SPA 的三道坎</h2>
    <div class="section-content">
      <p>只用 Vue 写 SPA（客户端渲染，CSR），项目上线后总会撞上这三堵墙：</p>
      <p>· <strong>SEO 没救</strong>——爬虫拿到的是只有一个空壳 <code>div</code> 的 HTML，内容全靠 JS 事后渲染；<br/>
      · <strong>首屏慢</strong>——用户要先下载通常几百 KB 的 JS bundle、执行完才看得到内容；<br/>
      · <strong>业务逻辑分裂</strong>——前端要数据得再单独搭一套 Node/后端服务，两套代码两套部署。</p>
      <p>Nuxt 的思路是：<strong>默认在服务端把页面渲染成完整 HTML 再发给浏览器</strong>（SSR），
      同时把「服务端 API」也收进同一个框架（Nitro）。下面用一段模拟代码看同一份内容，
      CSR 和 SSR 到达用户屏幕的路径差多少：</p>
    </div>

    <CodeRunner :initial-code="ssrVsCsr" />

    <div class="highlight-box warning">
      <strong>⚠️ 注意区分：</strong>SSR 不等于「页面变成静态的」——服务端渲染完 HTML 后，
      浏览器还会下载 JS 并做 <strong>hydration（水合）</strong>，把页面上的交互（点击、表单）接管回来。
      所以是「<strong>首屏先到，交互后到</strong>」，两全其美。
    </div>

    <!-- ===== Nuxt 4 长什么样 ===== -->
    <h2 class="section-title">📁 Nuxt 4 的项目长什么样</h2>
    <div class="section-content">
      <p>Nuxt 4（2025 年 7 月正式发布）最大的变化是<strong>新目录架构</strong>：
      前端代码集中到 <code>app/</code> 目录，服务端代码放 <code>server/</code>，职责一眼分清：</p>
    </div>

    <pre class="code-block">{{ nuxtTree }}</pre>

    <div class="highlight-box">
      <strong>🔑 心智模型：</strong>Nuxt 是「<strong>约定优于配置</strong>」的极致实践者——
      文件名就是路由、目录名就是布局、函数名就是 API 路径。你不需要去配置文件里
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
        <tr><td><strong>文件路由</strong></td><td>pages/ 目录结构 = 网站 URL 结构</td><td>pages/about.vue → /about</td></tr>
        <tr><td><strong>渲染模式</strong></td><td>同一份组件，按路由选择在服务端还是客户端渲染</td><td>默认 SSR；落地页 SSG；后台 SPA</td></tr>
        <tr><td><strong>数据获取</strong></td><td>useFetch/useAsyncData 在服务端取数并把结果带给组件</td><td>详情页取商品、首页取列表</td></tr>
        <tr><td><strong>组件系统</strong></td><td>组件/组合式函数自动导入，layouts 定义页面骨架</td><td>NuxtImg 图片优化、ClientOnly 包非 SSR 组件</td></tr>
        <tr><td><strong>状态管理</strong></td><td>useState 跨组件共享、SSR 安全</td><td>登录用户信息、全局配置</td></tr>
        <tr><td><strong>服务端能力</strong></td><td>server/ 目录直接写 API，前后端一个仓库</td><td>server/api/order.ts → /api/order</td></tr>
        <tr><td><strong>工程与部署</strong></td><td>nuxt.config 一个文件管全部，部署目标可切换</td><td>Node server / 纯静态 / Docker</td></tr>
      </tbody>
    </table>

    <div class="section-content" style="margin-top: 16px;">
      <p>学习顺序建议：<strong>路由与页面 → 渲染模式 → 数据获取 → 组件系统 → 状态管理 → 服务端能力 → 工程与部署</strong>。
      渲染模式是理解 Nuxt 的分水岭——搞懂它，SSR/SSG/SPA 的取舍就全通了。</p>
    </div>

    <!-- ===== 一次请求的旅程 ===== -->
    <h2 class="section-title">🔧 一次请求在 Nuxt 里怎么走</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 430"
        role="img"
        aria-label="一次请求在 Nuxt 里走过的五步：浏览器请求、Nitro 服务端、SSR 渲染、返回 HTML、hydration"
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
      <strong>🎯 一句话总结：</strong>Nuxt 让你用<strong>一个框架、一套代码</strong>同时拿到
      「首屏快、SEO 好、有后端」三样东西。学 Nuxt 的重点不是学 Vue（你会 Vue 就够了），
      而是学它那套<strong>自动化约定</strong>：文件放对位置，其余交给框架。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 知识地图 SVG：中心 → 4 个模块 → 7 个章节
const mapGroups = [
  { name: '路由与渲染', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '数据与组件', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '服务端', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '工程与部署', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '路由与页面', group: 0 },
  { num: '②', label: '渲染模式', group: 0 },
  { num: '③', label: '数据获取', group: 1 },
  { num: '④', label: '组件系统', group: 1 },
  { num: '⑤', label: '状态管理', group: 1 },
  { num: '⑥', label: '服务端能力', group: 2 },
  { num: '⑦', label: '工程与部署', group: 3 },
]

const groupRanges = [
  { from: 0, to: 1 },
  { from: 2, to: 4 },
  { from: 5, to: 5 },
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
  { num: '1', title: '浏览器请求', desc: 'GET /products/42', color: '#00dc82', numText: '#0b3b2a', text: '#065f46' },
  { num: '2', title: 'Nitro 服务端', desc: '匹配路由 + 中间件', color: '#00dc82', numText: '#0b3b2a', text: '#065f46' },
  { num: '3', title: 'SSR 渲染', desc: '取数 + 生成完整 HTML', color: '#00dc82', numText: '#0b3b2a', text: '#065f46' },
  { num: '4', title: '返回 HTML', desc: '含 payload 数据', color: '#00dc82', numText: '#0b3b2a', text: '#065f46' },
  { num: '5', title: 'hydration', desc: '客户端接管交互', color: '#00dc82', numText: '#0b3b2a', text: '#065f46' },
]
const journeyY = (i: number) => 60 + i * 76

const mindMap = `Nuxt 4 全栈框架
├─ ① 路由与页面
│  ├─ pages/ 文件路由 ── 目录即 URL
│  ├─ 嵌套路由 / 动态路由 [id] / catch-all [...slug]
│  ├─ definePageMeta ── layout / middleware / 页面标题
│  ├─ 导航：<NuxtLink> · navigateTo · useRoute
│  └─ 路由中间件：全局 / 命名 / 内联（auth 守卫）
├─ ② 渲染模式
│  ├─ 同构渲染 SSR（默认）── 服务端出完整 HTML
│  ├─ SSG 静态生成 ── prerender 构建时产出纯静态
│  ├─ SPA 模式 ── ssr:false 退回纯客户端
│  ├─ 混合渲染 routeRules ── 按路由定制策略
│  └─ Nitro 服务端 ── 统一运行时、部署无关
├─ ③ 数据获取
│  ├─ useFetch / useAsyncData / $fetch
│  ├─ key 去重 ── 相同 key 共享一次请求
│  ├─ refresh / watch / 参数变化自动重新取数
│  ├─ 服务端取数 → payload 带给客户端 ── 不重复请求
│  └─ 缓存策略：stale-while-revalidate（swr）
├─ ④ 组件系统
│  ├─ app.vue ── 应用入口（<NuxtLayout><NuxtPage>）
│  ├─ layouts/ 布局 ── 默认布局 + 命名布局 + 嵌套
│  ├─ 组件自动导入 ── components/ 目录约定
│  ├─ composables 自动导入 ── useXxx 命名约定
│  └─ 内置组件：<NuxtImg><NuxtLink><ClientOnly>
├─ ⑤ 状态管理
│  ├─ useState ── SSR 安全的跨组件共享状态
│  ├─ 三阶段：服务端生成 → payload 序列化 → 客户端复用
│  ├─ useCookie ── 跨请求持久、SSR 可读
│  └─ Pinia 模块 ── 大型应用选 Pinia
├─ ⑥ 服务端能力
│  ├─ server/api/*.ts ── 文件即 API 路由
│  ├─ Nitro event ── 读 body / query / 返回 JSON
│  ├─ server/utils ── 服务端共享工具函数
│  ├─ 数据库 / 第三方 SDK 仅在服务端运行
│  └─ runtimeConfig 环境变量 ── 密钥不进客户端
└─ ⑦ 工程与部署
   ├─ nuxt.config.ts ── 框架配置中心
   ├─ 环境变量：NUXT_* 前缀自动暴露
   ├─ SEO：useHead / useSeoMeta / 动态标题与 meta
   ├─ 部署：Node server / static / edge / Docker
   ├─ Nuxt 3 → 4 迁移要点（app/ 目录）
   └─ 模块生态 modules ── 官方 + 社区 200+`

const nuxtTree = `my-nuxt-app/
├─ app/                    # 👈 Nuxt 4：前端代码全在这
│  ├─ app.vue              # 应用入口（可选）
│  ├─ pages/               # 文件路由：about.vue → /about
│  ├─ components/          # 自动导入的组件
│  ├─ layouts/             # 页面布局：default.vue 等
│  ├─ composables/         # 自动导入的组合式函数 useXxx()
│  ├─ middleware/          # 路由中间件
│  ├─ plugins/             # Vue 插件 / 全局注册
│  └─ assets/              # 待编译资源（scss 等）
├─ server/                 # 👈 服务端代码（Nitro）
│  ├─ api/                 # 文件即接口：hello.ts → /api/hello
│  └─ utils/               # 服务端共享工具
├─ public/                 # 静态文件（favicon 等，原样发布）
├─ nuxt.config.ts          # 唯一配置文件
└─ package.json`

const ssrVsCsr = `// ============================================
// 同一份内容，CSR 与 SSR 的"到达用户屏幕"路径对比
// ============================================

function csrJourney(networkMs, bundleMs) {
  const steps = []
  steps.push('1. 浏览器收到 HTML —— 内容只是个空壳：')
  steps.push('   <div id="app"></div>   ← 什么都没有')
  steps.push('2. 下载 JS bundle：' + bundleMs + 'ms（可能几百 KB）')
  steps.push('3. 浏览器执行 JS，Vue 挂载，内容才出现')
  steps.push('4. 爬虫视角：抓到的就是空壳 → SEO 堪忧')
  return steps
}

function ssrJourney(networkMs, renderMs) {
  const steps = []
  steps.push('1. 请求打到 Nuxt 的 Nitro 服务端')
  steps.push('2. 服务端渲染组件，' + renderMs + 'ms 后返回完整 HTML：')
  steps.push('   <h1>商品标题</h1><p>商品详情…</p>  ← 内容已经在里面')
  steps.push('3. 浏览器直接展示，不用等 JS')
  steps.push('4. 爬虫视角：完整内容直接可见 → SEO 满分')
  return steps
}

log('========== 情景：用户打开一个商品详情页 ==========')
log('（网络 150ms，JS bundle 执行 300ms，服务端渲染 40ms）')
log('')
log('❌ 纯 CSR（Vue SPA）：')
csrJourney(150, 300).forEach(function (line) { log('  ' + line) })
log('')
log('✅ Nuxt 默认 SSR：')
ssrJourney(150, 40).forEach(function (line) { log('  ' + line) })
log('')
log('📊 关键差异：CSR 首屏要等 "HTML + JS 下载 + 执行"，')
log('   SSR 首屏只要 "一次请求 + 服务器渲染" 就出完整内容。')
log('   SSR 之后再下载 JS 做 hydration，交互照样丝滑 → 两者兼得。')`
</script>