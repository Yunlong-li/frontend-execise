<template>
  <div>
    <h1 class="page-title">前端工程化全景</h1>
    <p class="page-subtitle">把「写页面」升级成「做工程」——让团队规模变大、需求变快时依然可控、可维护、可复用</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 360"
        role="img"
        aria-label="前端工程化知识地图：中心为前端工程化全景，按组织与依赖、规范与构建、协作与上线、实战落地四个模块连接 7 个章节"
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

        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#0d9488" />
        <text
          x="122"
          :y="centerY - 9"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="19"
          font-weight="700"
        >前端工程化全景</text>
        <text
          x="122"
          :y="centerY + 17"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ccfbf1"
          font-size="12"
        >7 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 什么是前端工程化 ===== -->
    <div class="highlight-box">
      <strong>什么是前端工程化？</strong><br/>
      用一套<strong>工程方法 + 工具链</strong>去管理前端研发的整个过程：代码怎么写（规范）、
      依赖怎么管（包管理）、页面怎么来（构建）、怎么协作（自动化/CI）、怎么上线（部署）。
      工程化的核心不是某个工具，而是让<strong>一切可以自动化、可重复、可度量</strong>。<br/>
      <strong>一句话：一个人写脚本靠技术，一群人做产品靠工程化。</strong>
    </div>

    <!-- ===== 为什么要工程化 ===== -->
    <h2 class="section-title">🤔 没有工程化会怎样？</h2>
    <div class="section-content">
      <p>下面的代码模拟了「没有模块系统、没有构建工具」的原始时代：只能靠 <strong>多个 &lt;script&gt; 标签</strong>按顺序引入，
      所有变量都挂在全局，依赖靠人肉保证顺序。点运行看它有多脆弱：</p>
    </div>

    <CodeRunner :initial-code="noEngDemo" />

    <div class="highlight-box warning">
      <strong>💡 你体会到的痛点，正是工程化要解决的：</strong>
      全局污染（名字冲突）、依赖顺序靠人肉（错一个就崩）、没有作用域隔离、
      代码无法复用与测试、无法用 import 表达依赖关系。
    </div>

    <!-- ===== 工程化四化 ===== -->
    <h2 class="section-title">🧩 工程化的「四化」</h2>
    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>解决什么问题</th><th>代表手段</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>模块化</strong></td><td>代码组织与依赖关系混乱</td><td>ESM、构建工具打包、包管理</td></tr>
        <tr><td><strong>组件化</strong></td><td>UI 与逻辑无法复用</td><td>Vue/React 组件、设计系统</td></tr>
        <tr><td><strong>规范化</strong></td><td>多人协作风格不一、质量参差</td><td>ESLint/Prettier、目录约定、Git 规范</td></tr>
        <tr><td><strong>自动化</strong></td><td>重复、易错的人工操作</td><td>脚手架、CI/CD、自动化测试、自动部署</td></tr>
      </tbody>
    </table>

    <div class="section-content">
      <p>其中<strong>模块化 + 构建</strong>是地基——本教程第①～④章重点讲这一条线，
      webpack / Vite 两个教程则是把「构建」这一个环节做深做透。</p>
    </div>

    <!-- ===== 工程化全景：研发流程 ===== -->
    <h2 class="section-title">🗺️ 一个功能的完整工程化旅程</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 430"
        role="img"
        aria-label="一个功能的完整工程化旅程五步：写代码、本地开发、构建产物、测试评审、发布上线"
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
          <rect x="88" :y="journeyY(i) - 31" width="6" height="62" rx="3" :fill="journeyColor" />
          <circle cx="52" :cy="journeyY(i)" r="18" :fill="journeyColor" />
          <text
            x="52"
            :y="journeyY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="journeyY(i) - 9"
            dominant-baseline="central"
            fill="#115e59"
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

    <!-- ===== 能力地图 ===== -->
    <h2 class="section-title">🧭 章节地图</h2>
    <table class="data-table">
      <thead>
        <tr><th>章节</th><th>学完你会掌握</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>① 模块化演进</strong></td><td>从全局脚本 → IIFE → CommonJS → ESM 的来龙去脉，理解「为什么需要构建」</td></tr>
        <tr><td><strong>② 包管理与依赖</strong></td><td>npm/pnpm、semver、锁文件、monorepo，让「装依赖」不再玄学</td></tr>
        <tr><td><strong>③ 代码规范与质量</strong></td><td>ESLint/Prettier、Git Hooks，把规范内嵌到每个提交里</td></tr>
        <tr><td><strong>④ 构建与产物</strong></td><td>构建到底做了什么：转译、压缩、指纹、代码分割</td></tr>
        <tr><td><strong>⑤ 开发工作流</strong></td><td>脚手架、多环境、Mock、Proxy、提交与分支约定</td></tr>
        <tr><td><strong>⑥ 自动化与部署</strong></td><td>CI/CD 流水线、静态资源上 CDN、缓存与发布</td></tr>
        <tr><td><strong>⑦ 实战：工程化模板</strong></td><td>从零搭出一份可直接用的工程模板（配置全可抄）</td></tr>
      </tbody>
    </table>

    <!-- ===== 与兄弟教程的关系 ===== -->
    <h2 class="section-title">🔗 与仓库里其它教程的关系</h2>
    <div class="section-content">
      <p>前端工程化是「横向的地基」，它下面垫着很多你已经学过的语言能力：
      <strong>TypeScript</strong>（类型系统）、<strong>Node.js</strong>（构建工具都是 Node 写的）、
      <strong>Promise / 事件循环</strong>（工具内部大量异步调度）。
      而 <strong>webpack</strong> 与 <strong>Vite</strong> 两个专门教程，是把本章「构建与产物」这一节纵向挖到底。</p>
    </div>

    <div class="highlight-box success">
      <strong>🎯 一句话总结：</strong>工程化不是「上了某个工具」就完成，而是四个问题都要有答案——
      代码怎么<strong>组织</strong>（模块化）、怎么<strong>统一</strong>（规范化）、怎么<strong>产出</strong>（构建）、怎么<strong>上线</strong>（自动化）。
      本教程帮你把这套答案建立起来。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `前端工程化全景
├─ ① 模块化演进（代码怎么组织）
│  ├─ 全局 script → 命名空间 → IIFE → CommonJS → AMD → UMD
│  ├─ IIFE 用闭包造出真正的外部拿不到的私有变量，思想沿用至今
│  ├─ 终局 ESM：import/export 写在语法顶层 → 静态可分析
│  ├─ 静态可分析 = tree-shaking / 循环依赖检测的前提
│  ├─ 三个原始痛点：全局污染 · 依赖靠顺序 · 没有私有作用域
│  └─ 应用场景：库提供 ESM 版，下游才能把它摇树
├─ ② 包管理与依赖（依赖怎么管）
│  ├─ package.json：name/version · main/module/exports · type
│  ├─ dependencies / devDependencies / peerDependencies / optional
│  ├─ scripts 的 pre/post 钩子 + node_modules/.bin 自动进 PATH
│  ├─ semver：MAJOR.MINOR.PATCH · ^ / ~ / 区间 / -beta.1 预发布
│  ├─ 锁文件锁定“实际装了什么”，必须提交 → 可复现构建
│  ├─ pnpm：全局 store + 硬链接 + 符号链接 → 严格隔离、省磁盘
│  └─ monorepo：pnpm-workspace.yaml + pnpm --filter
├─ ③ 代码规范与质量（怎么统一）
│  ├─ 质量左移：编辑器 → pre-commit → CI
│  ├─ ESLint 9+ flat config（eslint.config.js）+ 常用规则
│  ├─ Prettier 管格式、ESLint 管质量，冲突用 skip-formatting 关闭
│  ├─ husky + lint-staged：只查暂存文件，--fix 后自动重新 add
│  ├─ Conventional Commits + commitlint：feat/fix/feat! 决定版本号
│  └─ 测试金字塔：单元 → 组件 → E2E；CI 设覆盖率门槛
├─ ④ 构建与产物（怎么产出）
│  ├─ 转译器：Babel / esbuild / swc（新语法 → 兼容 JS）
│  ├─ 打包器：webpack / Vite（Rolldown）/ Rspack / Turbopack
│  ├─ dist：index.html + 带 hash 的 js/css + 图片字体 + sourcemap
│  ├─ 指纹粒度：contenthash（最细）> chunkhash > hash
│  ├─ Tree-shaking（ESM + sideEffects）· Code Splitting · Minify
│  ├─ 摇不掉的情况：模块顶层副作用、CJS 的 module.exports
│  └─ 应用场景：改一个字符只换一个文件，其余缓存全命中
├─ ⑤ 开发工作流（怎么协作开发）
│  ├─ 脚手架 create-vite → 新同学拿到统一基线
│  ├─ 目录/命名约定：PascalCase 组件 · useXxx · UPPER_SNAKE
│  ├─ 多环境 .env.[mode]，只有 VITE_ 前缀进客户端 + loadEnv
│  ├─ Mock 与 server.proxy：开发期规避跨域、换环境只改一处
│  ├─ Git：main 受保护 + feature 分支 + PR 评审
│  └─ 发版：release-please / commit-and-tag-version 自动算版本
├─ ⑥ 自动化与部署（怎么上线）
│  ├─ GitHub Actions：workflow → trigger → job → step（matrix）
│  ├─ CI 门禁：install → lint → typecheck → test → build → artifact
│  ├─ 托管选型：Vercel / Netlify / GitHub Pages / OSS + CDN
│  ├─ 缓存黄金搭配：HTML no-cache + 带指纹资源 immutable 长缓存
│  └─ 回滚 · 灰度 · 监控（Sentry + web-vitals：LCP/INP/CLS）
└─ ⑦ 实战：从零搭一套工程模板
   ├─ 十步 checklist：骨架→依赖→规范→Git→Hooks→环境→构建→CI→部署
   ├─ 可直接抄：eslint.config.js · .prettierrc · .env.example · ci.yml
   └─ 高频踩坑：缓存 key 要带锁文件 hash · VITE_ 拼错构建不报错`

// 知识地图 SVG：中心 → 4 个模块 → 7 个章节
const mapGroups = [
  { name: '组织与依赖', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '规范与构建', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '协作与上线', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '实战落地', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '模块化演进', group: 0 },
  { num: '②', label: '包管理与依赖', group: 0 },
  { num: '③', label: '代码规范与质量', group: 1 },
  { num: '④', label: '构建与产物', group: 1 },
  { num: '⑤', label: '开发工作流', group: 2 },
  { num: '⑥', label: '自动化与部署', group: 2 },
  { num: '⑦', label: '实战：工程模板', group: 3 },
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

// 一个功能的完整工程化旅程：纵向步骤轨道
const journeySteps = [
  { num: '1', title: '写代码', desc: '模块化组织 · 代码规范 · Lint 校验' },
  { num: '2', title: '本地开发', desc: '脚手架统一基线 · Mock 接口 · HMR 热更新' },
  { num: '3', title: '构建产物', desc: '打包合并 · 压缩 · 内容指纹' },
  { num: '4', title: '测试 / 评审', desc: 'CI 流水线 · Code Review 把关' },
  { num: '5', title: '发布上线', desc: 'CD 自动部署 · 静态资源上 CDN · 灰度发布' },
]
const journeyColor = '#0d9488'
const journeyY = (i: number) => 60 + i * 76

const noEngDemo = `// ===== 模拟“没有模块系统”的原始时代 =====
// 多个 <script> 按顺序引全局，所有东西都挂在 window 上。

// 假设这是 utils.js（引入在前）
var App = {}
var version = '1.0'
function format(n) { return n.toFixed(2) }

// 假设这是 another.js（引入在后，却悄悄改了同名全局！）
var version = '1.1'        // ⚠️ 覆盖了上面的 version

// 假设这是 biz.js —— 依赖 utils.js 的 format，靠“引入顺序”保证
function calc(price) {
  // 若哪天 someone 把 another.js 提到前面，这里就崩
  return App.currency + format(price)
}
App.currency = '¥'

log('version =', version)          // "1.1"，被后面覆盖
log('calc(9.9) =', calc(9.9))      // 依赖全局函数能正常运行

// ===== 真实的崩溃场景 =====
try {
  // another.js 里某行执行到一半抛错，后面脚本全部失效
  throw new Error('another.js 抛错了，biz.js 根本没执行')
} catch (e) {
  logError('页面白屏：' + e.message)
  log('   calc 从未被调用 → 全站功能丢失')
}

log('')
log('✅ 工程化的答案：')
log('   import/export 显式声明依赖，交给打包器解析')
log('   作用域隔离，不再互相覆盖全局变量')`
</script>
