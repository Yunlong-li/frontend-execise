<template>
  <div>
    <h1 class="page-title">webpack 是什么</h1>
    <p class="page-subtitle">把一个「互相 import 的源码森林」编译成浏览器能直接跑的「静态资源」</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 360"
        role="img"
        aria-label="webpack 知识地图：中心为 webpack 5，按核心与加载、扩展机制、优化与原理、实战四个模块连接 7 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="360" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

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

        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#1c78c0" />
        <text
          x="122"
          :y="centerY - 9"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="20"
          font-weight="700"
        >webpack 5</text>
        <text
          x="122"
          :y="centerY + 17"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#dbeafe"
          font-size="12"
        >7 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 是什么 ===== -->
    <div class="highlight-box">
      <strong>webpack 是一个静态模块打包器（module bundler）。</strong><br/>
      它把入口文件当起点，沿着 <code>import / require / url() / &lt;img src&gt;</code> 一路爬，
      把散落的 JS、CSS、图片、字体……看成「模块」，最终按依赖图把它们
      <strong>打包成少量静态资源</strong>（bundle/chunk），供浏览器直接加载。
    </div>

    <!-- ===== 为什么需要 ===== -->
    <h2 class="section-title">🤔 为什么浏览器不能直接跑工程代码？</h2>
    <div class="section-content">
      <p>现代工程代码里写满了 <code>require / import</code>、JSX、TS 类型、SCSS……
      这些浏览器<strong>并不认识</strong>。点运行，看看浏览器对 CommonJS 的真实反应：</p>
    </div>

    <CodeRunner :initial-code="whyBundle" />

    <div class="highlight-box warning">
      <strong>💡 关键认知：</strong>「打包」的本质是把 <code>require('a')</code> 这种源码语法，
      翻译成一张运行时的「模块注册表」——这就是后面第⑥章<strong>手写迷你打包器</strong>要复刻的东西。
    </div>

    <!-- ===== 核心概念地图 ===== -->
    <h2 class="section-title">🧩 webpack 的四大概念</h2>
    <table class="data-table">
      <thead>
        <tr><th>概念</th><th>回答的问题</th><th>一句话</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>Entry 入口</strong></td><td>从哪开始爬依赖图？</td><td>入口文件，如 <code>src/main.js</code></td></tr>
        <tr><td><strong>Output 出口</strong></td><td>打包结果写到哪？</td><td>文件名含指纹的 <code>dist/</code> 文件</td></tr>
        <tr><td><strong>Loader 加载器</strong></td><td>这些文件我能理解吗？</td><td>把 CSS/TS/图片「翻译」成 JS 能处理的模块</td></tr>
        <tr><td><strong>Plugin 插件</strong></td><td>构建过程中还能干点啥？</td><td>在生命周期钩子里插一脚（注入 HTML、压缩…）</td></tr>
      </tbody>
    </table>

    <!-- ===== 打包流程图 ===== -->
    <h2 class="section-title">🗺️ 一次构建在做什么</h2>
    <div class="state-diagram">
      <svg
        viewBox="0 0 960 360"
        role="img"
        aria-label="一次构建四步：入口 Entry、依赖图、转换、产物"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="360" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="buildY(0)"
          x2="52"
          :y2="buildY(buildSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in buildSteps" :key="step.num">
          <rect
            x="88"
            :y="buildY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="buildY(i) - 31" width="6" height="62" rx="3" :fill="buildColor" />
          <circle cx="52" :cy="buildY(i)" r="18" :fill="buildColor" />
          <text
            x="52"
            :y="buildY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="buildY(i) - 9"
            dominant-baseline="central"
            fill="#155a96"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="buildY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <!-- ===== 与其它工具对比 ===== -->
    <h2 class="section-title">⚖️ webpack / Vite / 其它 怎么选</h2>
    <table class="data-table">
      <thead>
        <tr><th>工具</th><th>定位</th><th>适合场景</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>webpack</strong></td><td>配置灵活、生态最全的通用打包器</td><td>复杂/传统工程，要深度定制构建</td></tr>
        <tr><td><strong>Vite</strong></td><td>开发时基于原生 ESM 免打包，构建用 Rolldown（≤7 为 Rollup）</td><td>新项目首选，追求开发体验与速度</td></tr>
        <tr><td><strong>Rollup</strong></td><td>专注 ESM、产物极干净的库打包器</td><td>打包 npm 库 / 组件库</td></tr>
        <tr><td><strong>Rspack / esbuild</strong></td><td>Rust/Go 编写的高性能打包器</td><td>构建性能是瓶颈的大型工程</td></tr>
      </tbody>
    </table>
    <div class="section-content">
      <p>学 webpack 的价值在于：<strong>打包器的核心心智模型（入口→依赖图→转换→产物）是通用的</strong>，
      你在这里建立的认知能迁移到任何构建工具上。Vite 的底层构建（Rolldown/Rollup）、Rspack 的实现思路，都能一眼看穿。</p>
    </div>

    <div class="highlight-box success">
      <strong>🎯 学习路线：</strong>核心概念 → Loader → Plugin → DevServer/HMR → 优化 →
      第⑥章亲手写一个<strong>能跑的迷你打包器</strong> → 第⑦章拼一份真实可用的完整配置。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `webpack 5
├─ ① 核心概念
│  ├─ 为什么打包：浏览器不认 require/import、TS、SCSS
│  ├─ 五大概念：entry / output / mode / loader / plugin
│  ├─ 主线：入口 Entry → 依赖图 → Chunk → Asset
│  ├─ output.clean 清空 dist · 多入口 entry 对象 + [name]
│  └─ 应用场景：从 main.js 一个入口，织出整张依赖图
├─ ② Loader 体系
│  ├─ 本质：源码 → 源码的翻译函数，作用域是单个文件
│  ├─ 执行顺序：use 数组从右到左、从上到下（写反必炸）
│  ├─ 常用：babel-loader / vue-loader / style+css+postcss+sass
│  ├─ v5 asset modules：asset / asset/resource 取代 file-loader
│  ├─ module：include/exclude 圈范围 · oneOf · enforce pre/post
│  ├─ resolve：extensions 补后缀 · alias 别名（@ → src）
│  └─ 自定义 loader：this.callback(err, code, map) / this.async()
├─ ③ Plugin 机制
│  ├─ 与 Loader 的分工：改单个文件 vs 改整个构建流程
│  ├─ tapable 事件总线：compiler 与 compilation
│  ├─ 关键钩子：beforeRun → compile → emit → afterEmit → done
│  ├─ 插件形态：带 apply(compiler) 的类 + hooks.xxx.tapAsync
│  └─ 高频插件：HtmlWebpackPlugin / MiniCssExtractPlugin / DefinePlugin
├─ ④ DevServer 与 HMR
│  ├─ dev / prod 是两种构建：反馈速度 vs 体积与缓存
│  ├─ webpack serve（v5 命令，旧命令已移除）+ 内存编译不落盘
│  ├─ devServer：port / open / hot / historyApiFallback / proxy
│  ├─ devtool 取舍：eval-cheap-module-source-map ↔ source-map
│  └─ HMR：module.hot.accept 声明边界，找不到就整页刷新
├─ ⑤ 代码分割与优化
│  ├─ 三大目标：体积小 · 加载快 · 缓存友好
│  ├─ tree-shaking：只对 ESM 生效 + sideEffects 声明
│  ├─ 分割三招：多入口 / 动态 import / splitChunks
│  ├─ splitChunks：cacheGroups(vendor·commons) + runtimeChunk single
│  ├─ 指纹：contenthash > chunkhash > hash
│  ├─ 压缩：TerserPlugin + CssMinimizerPlugin · performance 体积告警
│  └─ cache: filesystem 二次构建提速 · bundle-analyzer 看体积
├─ ⑥ 原理：手写迷你打包器
│  ├─ 三步：建模块图 → 包装模块 → 运行时加载
│  ├─ 包装形态：function(module, exports, require)
│  ├─ 运行时：__modules 表 + miniRequire + 缓存（模块只执行一次）
│  ├─ 循环依赖：CJS 的“临时导出”，拿到的是半成品 exports
│  └─ 真实 webpack 多的：loader 转换 · plugin 钩子 · 各类优化
└─ ⑦ 实战：完整配置
   ├─ SPA 工程：TS + SCSS + 图片字体 + dev/prod 分离
   ├─ webpack-merge：common + dev + prod 三份配置
   ├─ 提速：swc-loader / esbuild-loader（约 10 倍于 Babel）
   ├─ v4 → v5：output.clean · asset modules · contenthash · webpack serve
   └─ 上线自查：体积 · 重复 chunk · 缓存命中 · 二次构建是否提速`

// 知识地图 SVG：中心 → 4 个模块 → 7 个章节
const mapGroups = [
  { name: '核心与加载', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '扩展机制', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '优化与原理', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '实战', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '核心概念', group: 0 },
  { num: '②', label: 'Loader 详解', group: 0 },
  { num: '③', label: 'Plugin 机制', group: 1 },
  { num: '④', label: 'DevServer 与 HMR', group: 1 },
  { num: '⑤', label: '代码分割与优化', group: 2 },
  { num: '⑥', label: '原理：迷你打包器', group: 2 },
  { num: '⑦', label: '实战：完整配置', group: 3 },
]

// 每个模块包含的章节下标区间
const groupRanges = [
  { from: 0, to: 1 },
  { from: 2, to: 3 },
  { from: 4, to: 5 },
  { from: 6, to: 6 },
]

const leafY = (i: number) => 38 + i * 44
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

// 一次构建在做什么：纵向步骤轨道
const buildSteps = [
  { num: '1', title: '入口 Entry', desc: '从 main.js 出发，作为依赖图的起点' },
  { num: '2', title: '依赖图', desc: '递归解析 import / require，织出模块关系图' },
  { num: '3', title: '转换', desc: 'Loader 把 CSS / TS / 图片翻译成标准 JS' },
  { num: '4', title: '产物', desc: '按规则生成 Chunk 与带指纹的静态资源' },
]
const buildColor = '#1c78c0'
const buildY = (i: number) => 60 + i * 76

const whyBundle = `// ===== 浏览器里直接跑 CommonJS？不行 =====
// 工程代码里常见的写法，浏览器原生不提供 require

try {
  const add = require('./utils/add')   // ⚠️ 浏览器没有 require 这个函数
  log(add(1, 2))
} catch (e) {
  logError('浏览器报错：' + e.message)
}

// 同理，你写的 import './style.css' 浏览器也不认——
// 浏览器只认 <link> 和 <script src>，不认"模块路径解析"

log('')
log('✅ 打包器做的事，就是把上面这些转成浏览器懂的：')
log('   require("./utils/add")')
log('   ↓')
log('   打包进一个文件，运行时通过内部模块表查找：')
log('   const add = __modules["./utils/add.js"].exports.add')
log('   然后这 1 个文件被 <script src="dist/main.js"> 引入')`
</script>
