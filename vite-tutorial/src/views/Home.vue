<template>
  <div>
    <h1 class="page-title">Vite 是什么</h1>
    <p class="page-subtitle">「开发不打包、构建才打包」——用原生 ESM 换回极致的开发体验</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 380"
        role="img"
        aria-label="Vite 知识地图：中心为 Vite 8，按开发提速、服务与热更、资源与插件、生产构建四个模块连接 7 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="380" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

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

        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#646CFF" />
        <text
          x="122"
          :y="centerY - 9"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="21"
          font-weight="700"
        >Vite 8</text>
        <text
          x="122"
          :y="centerY + 17"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#e0e0ff"
          font-size="12.5"
        >7 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 是什么 ===== -->
    <div class="highlight-box">
      <strong>Vite = 法语「快」的意思。</strong><br/>
      它是一个下一代前端构建工具：<strong>开发阶段</strong>利用浏览器原生
      <code>ES Modules</code> 按需转译，几乎不打包，冷启动以毫秒计；
      <strong>生产构建</strong>则默认交给 Rust 写的 <strong>Rolldown</strong> 产出最优静态资源
      （Vite 7 及以前是 Rollup，配置 API 依然兼容）。<br/>
      💡 <strong>版本小贴士：</strong>网上大多数旧教程讲的是 <strong>esbuild</strong>（早期开发转译/预构建）+
      <strong>Rollup</strong>（早期生产构建）；Vite 8 起逐步换成更快的 <strong>Oxc</strong> 与 <strong>Rolldown</strong>，
      本文档按你实际安装的 Vite 8 来写。
    </div>

    <!-- ===== 痛点：开发慢 ===== -->
    <h2 class="section-title">🤔 传统打包式开发到底慢在哪？</h2>
    <div class="section-content">
      <p>webpack 那套「先全量打包、再启动服务」的链路，项目一大就会越来越慢。
      下面用一个可运行的例子感受两种思路的差异（数据为示意）：</p>
    </div>

    <CodeRunner :initial-code="bundleVsLazy" />

    <div class="highlight-box warning">
      <strong>💡 核心差异：</strong>打包式 <strong>启动就要处理全部 3000 个模块</strong>；
      Vite 只需从入口开始、<strong>浏览器请求到哪个模块才编译哪个</strong>。页面越多，差距越悬殊。
    </div>

    <!-- ===== 双引擎 ===== -->
    <h2 class="section-title">🗺️ 开发 / 构建，两套引擎各司其职</h2>
    <table class="data-table">
      <thead>
        <tr><th>阶段</th><th>引擎</th><th>策略</th><th>产物</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>开发 dev</strong></td>
          <td>Oxc 转译 + 原生 ESM 服务<br/><small>（Vite ≤7 为 esbuild）</small></td>
          <td>按需转译，不打包</td>
          <td>源码直接 <code>import</code>，HMR 毫秒级</td>
        </tr>
        <tr>
          <td><strong>构建 build</strong></td>
          <td>Rolldown（Rollup 兼容）<br/><small>（Vite ≤7 为 Rollup）</small></td>
          <td>Tree-shaking + 代码分割</td>
          <td>压缩、指纹化的 <code>dist/</code> 产物</td>
        </tr>
      </tbody>
    </table>

    <!-- ===== 对比 ===== -->
    <h2 class="section-title">⚖️ Vite vs webpack</h2>
    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>Vite</th><th>webpack</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>开发启动</strong></td><td>不打包，秒开（依赖预构建一次）</td><td>全量打包后启动，随规模变慢</td></tr>
        <tr><td><strong>更新 HMR</strong></td><td>只更新改动模块，<code>import.meta.hot</code></td><td>需要重建依赖链，通常更重</td></tr>
        <tr><td><strong>生产构建</strong></td><td>Rolldown（Vite ≤7 为 Rollup）</td><td>webpack 自身打包器</td></tr>
        <tr><td><strong>语法编译</strong></td><td>Oxc（Vite ≤7 为 esbuild）</td><td>Babel / swc / esbuild / oxc 均可接</td></tr>
        <tr><td><strong>生态/配置</strong></td><td>约定优先、配置精简，官方插件齐全</td><td>灵活度最高、配置更重、插件海量</td></tr>
      </tbody>
    </table>

    <!-- ===== 章节地图 ===== -->
    <h2 class="section-title">🧭 章节地图</h2>
    <table class="data-table">
      <thead>
        <tr><th>章节</th><th>核心问题</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>① 为什么快：ESM</strong></td><td>原生 ESM 如何让「开发不打包」成为可能</td></tr>
        <tr><td><strong>② 依赖预构建</strong></td><td>为什么 node_modules 里的库要预打包成 ESM（Vite 8 用 Rolldown）</td></tr>
        <tr><td><strong>③ 开发服务器</strong></td><td>vite.config、Proxy、按需转译、中间件</td></tr>
        <tr><td><strong>④ HMR 热更新</strong></td><td><code>import.meta.hot</code> 与模块热替换原理</td></tr>
        <tr><td><strong>⑤ 环境变量与资源</strong></td><td>.env、<code>import.meta.env</code>、静态资源处理</td></tr>
        <tr><td><strong>⑥ 插件机制</strong></td><td>Vite/Rollup 插件钩子，手写一个插件</td></tr>
        <tr><td><strong>⑦ 生产构建与实战</strong></td><td>分包、指纹、legacy、库模式与一份完整配置</td></tr>
      </tbody>
    </table>

    <div class="section-content">
      <p>如果你想先理解「构建到底做什么」，建议配合仓库里的
      <strong>webpack 教程</strong>一起看——两者把「模块打包」这个心智模型各讲了一遍，正好互为镜像。</p>
    </div>

    <div class="highlight-box success">
      <strong>🎯 一句话总结：</strong>Vite 把「开发时别打包、让浏览器自己按需加载」这个现代浏览器的红利用到极致，
      再让 Oxc / Rolldown（旧版为 esbuild / Rollup）在开发与构建两侧各取所长。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `Vite 8
├─ ① 为什么快：ESM
│  ├─ 原生 ESM：浏览器自己按需加载、不阻塞渲染
│  ├─ 浏览器不认的三种写法：裸模块名 · TS/JSX · .vue 与样式
│  ├─ dev server 只做两件事：按需转译 + import 重写
│  ├─ 转译引擎 Oxc（Vite ≤7 是 esbuild），只编译被请求的文件
│  ├─ 重写示例：lodash → /node_modules/.vite/deps/lodash.js?v=哈希
│  └─ 冷启动耗时只取决于首屏用到的模块数，与项目总规模无关
├─ ② 依赖预构建 Deps Optimization
│  ├─ 三个原因：CJS/UMD 不兼容 · 包内文件太多请求风暴 · 统一 ESM
│  ├─ 引擎：Rolldown（Vite ≤7 用 esbuild），产物目录约定一致
│  ├─ 产物：node_modules/.vite/deps/*.js，带 ?v= 内容哈希
│  ├─ 缓存：_metadata.json 记录依赖版本哈希，变了就整批重建
│  ├─ CJS → ESM 具名导出，靠 cjs-module-lexer 一类启发式探测
│  └─ optimizeDeps：include / exclude / entries 手动兜底
├─ ③ 开发服务器
│  ├─ 请求旅程：插件链 → 原生转译 Oxc → import 重写 → 返回 ESM
│  ├─ server：host · port · strictPort · cors · fs.allow · watch
│  ├─ server.proxy：target / changeOrigin / rewrite / ws，只作用于 dev
│  ├─ resolve：alias（@ → src）· extensions 省略后缀
│  ├─ appType：spa 回退 index.html / mpa / custom
│  └─ configureServer：往 server.middlewares 塞自定义中间件做 mock
├─ ④ HMR 热更新
│  ├─ import.meta.hot：accept / dispose / invalidate / decline
│  ├─ dispose 清理副作用：定时器、WebSocket、全局注册
│  ├─ 框架插件已内置 accept，业务代码通常不用手写
│  ├─ 边界传播：向上找最近 accept，一路找不到才整页 reload
│  └─ 改 CSS 几乎无感：只替换 style 标签内容，不重跑 JS、不丢状态
├─ ⑤ 环境变量与静态资源
│  ├─ .env 分层：.env < .env.local < .env.[mode] < .env.[mode].local
│  ├─ 只有 VITE_ 前缀注入客户端，且构建时被静态替换成字面量
│  ├─ 内置：MODE / DEV / PROD / BASE_URL / SSR；env.d.ts 补类型
│  ├─ 资源两条路：public/ 原样拷贝 vs import 拿内容 hash（<4KB 内联）
│  ├─ new URL(..., import.meta.url) 动态引用 · CSS 的 PostCSS/Modules/SCSS
│  └─ base：部署到 CDN 子路径时改这一个值
├─ ⑥ 插件机制
│  ├─ Vite 插件 = Rollup 插件 + Vite 独有钩子，dev / build 共用一份
│  ├─ 通用钩子：resolveId → load → transform → generateBundle
│  ├─ Vite 独有：config / configResolved / configureServer
│  ├─ transformIndexHtml 注入标签 · handleHotUpdate 拦截 HMR
│  ├─ 虚拟模块：用 \\0 前缀标记“这不是磁盘文件”，由 load 直接返回
│  └─ 执行顺序：enforce 'pre' → 数组内 normal → 'post'
└─ ⑦ 生产构建与实战
   ├─ build 仍要打包：少请求 · 小体积 · tree-shaking · 兼容老浏览器
   ├─ 引擎：Rolldown（≤7 为 Rollup），配置键 build.rolldownOptions
   ├─ build 选项：outDir · assetsInlineLimit · cssCodeSplit · minify 'oxc'
   ├─ manualChunks 分包 + 内容 hash 指纹 → 静态资源可设超长缓存
   ├─ @vitejs/plugin-legacy 降级老浏览器 · build.lib 发 npm 组件库
   └─ 上线 checklist：体积 · gzip/brotli · 首屏请求数 · preview 走一遍`

// 知识地图 SVG 思维导图：中心 → 4 个模块 → 7 个章节
const mapGroups = [
  { name: '开发提速', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '服务与热更', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '资源与插件', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '生产构建', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '为什么快：ESM', group: 0 },
  { num: '②', label: '依赖预构建', group: 0 },
  { num: '③', label: '开发服务器', group: 1 },
  { num: '④', label: 'HMR 热更新', group: 1 },
  { num: '⑤', label: '环境变量与资源', group: 2 },
  { num: '⑥', label: '插件机制', group: 2 },
  { num: '⑦', label: '生产构建与实战', group: 3 },
]

// 每个模块包含的章节下标区间
const groupRanges = [
  { from: 0, to: 1 },
  { from: 2, to: 3 },
  { from: 4, to: 5 },
  { from: 6, to: 6 },
]

const leafY = (i: number) => 38 + i * 48
const groupY = (g: number) => (leafY(groupRanges[g].from) + leafY(groupRanges[g].to)) / 2
const groupCount = (g: number) => groupRanges[g].to - groupRanges[g].from + 1
const bandY = (g: number) => leafY(groupRanges[g].from) - 18
const bandH = (g: number) => leafY(groupRanges[g].to) - leafY(groupRanges[g].from) + 40

const centerY = (groupY(0) + groupY(mapGroups.length - 1)) / 2

const rootConnector = (g: number) =>
  'M 220 ' + centerY + ' C 250 ' + centerY + ', 255 ' + groupY(g) + ', 300 ' + groupY(g)

const branchConnector = (i: number) => {
  const y = leafY(i)
  const gy = groupY(mapNodes[i].group)
  return 'M 454 ' + gy + ' C 500 ' + gy + ', 510 ' + y + ', 560 ' + y
}

const bundleVsLazy = `// ===== 示意：两种开发启动方式 =====
// 假设项目有 3000 个模块，页面首屏真正用到的只有 12 个

const TOTAL = 3000        // 全项目模块数
const USED_FIRST = 12     // 首屏实际用到的模块数
const moduleSize = 100    // 每个模块平均约 100KB（源码）

function buildAll() {
  // 传统打包：启动前把 3000 个模块全部解析、编译、打包
  const start = performance.now()
  let busy = 0
  for (let i = 0; i < TOTAL; i++) {
    busy += moduleSize            // 模拟逐个模块的编译/打包耗时
  }
  const ms = Math.round(performance.now() - start) * 3 + 900
  return { count: TOTAL, ms, used: false }
}

function lazyFirst() {
  // Vite 思路：只从入口出发，浏览器要哪个才编译哪个
  const start = performance.now()
  let busy = 0
  for (let i = 0; i < USED_FIRST; i++) {
    busy += moduleSize
  }
  const ms = Math.round(performance.now() - start) + 45
  return { count: USED_FIRST, ms, used: true }
}

const a = buildAll()
log('传统「全量打包」式启动')
log('  需要先处理模块数：' + a.count + ' 个')
log('  等到浏览器能看见页面：约 ' + a.ms + ' ms')
log('')
const b = lazyFirst()
log('Vite「按需加载」式启动')
log('  首屏只需编译：' + b.count + ' 个（依赖预构建另算一次）')
log('  等到浏览器能看见页面：约 ' + b.ms + ' ms')
log('')
log('随着项目变大 TOTAL 会涨，打包式的耗时近乎线性上涨；')
log('而按需式只关心"你此刻用到的模块"，几乎不随项目规模增长。')
log('')
log('真正启动后，你切换/新增页面再去 import 别的模块，')
log('两种方式对"新增代码"的响应速度差异会进一步拉大（详见 HMR 一章）。')`
</script>
