<template>
  <div>
    <h1 class="page-title">开发工作流</h1>
    <p class="page-subtitle">脚手架、多环境、Mock/代理联调、Git 协作与版本发布——从「能跑」到「跑得顺」</p>

    <!-- ===== 脚手架 ===== -->
    <h2 class="section-title">🚀 脚手架：别从零开始</h2>
    <div class="section-content">
      <p>脚手架（Scaffold）帮你一键生成「约定好的目录 + 预设配置」。好处不只是快，更是<strong>统一基线</strong>：
      新同学进来看到的是和团队一致的目录、lint、tsconfig。<code>create-vite</code> 是 Vue/React 项目的常见起点：</p>
    </div>
    <pre class="code-block">{{ scaffoldCmd }}</pre>
    <div class="section-content">
      <p>团队内部常在此基础上做「公司级模板」（预设内部组件库、CI、代码规范），再配一个内部 registry 分发。</p>
    </div>

    <!-- ===== 目录约定 ===== -->
    <h2 class="section-title">🗂️ 目录约定（Vue + TS 示例）</h2>
    <pre class="code-block">{{ dirTree }}</pre>
    <div class="highlight-box">
      <strong>💡 命名约定一句话：</strong>组件文件 <strong>PascalCase</strong>（<code>UserCard.vue</code>）、
      可复用逻辑 <strong>useXxx</strong>（<code>useDebounce.ts</code>）、常量 <strong>UPPER_SNAKE</strong>、普通模块 <strong>camelCase</strong>。
      目录语义单一（views 只放页面、composables 只放 hooks），找代码就靠猜目录。
    </div>

    <!-- ===== 多环境 ===== -->
    <h2 class="section-title">🌱 多环境：一套代码，多处运行</h2>
    <div class="section-content">
      <p>开发 / 测试 / 生产需要不同的接口地址、开关与调试配置。Vite 里用 <code>.env</code> 系列文件区分，
      通过 <code>--mode</code> 切换。只有 <code>VITE_</code> 前缀的变量会暴露给客户端（在 <code>import.meta.env</code> 上），
      放密钥请用前缀之外 + 只在服务端读取：</p>
    </div>
    <pre class="code-block">{{ envSample }}</pre>
    <div class="section-content">
      <p>在 <code>vite.config.ts</code> 里可用 <code>loadEnv(mode, process.cwd(), '')</code>
      读取<strong>任意前缀</strong>的环境变量（服务端用，不会进客户端包）。</p>
    </div>

    <!-- ===== Mock 与代理 ===== -->
    <h2 class="section-title">🔌 Mock 与联调代理</h2>
    <div class="section-content">
      <p>后端接口没就绪时，用 <strong>Mock</strong>（如 vite-plugin-mock / MSW）在本地模拟数据；
      后端就绪后切到 <strong>真实代理</strong>。开发期最常用 <code>server.proxy</code> 把 <code>/api</code>
      转发到后端——浏览器只认识同源的 <code>/api</code>，从而<strong>规避跨域</strong>，换环境只需改一处 target：</p>
    </div>
    <pre class="code-block">{{ proxyConfig }}</pre>

    <!-- ===== Git 协作 ===== -->
    <h2 class="section-title">🌿 Git 协作模型与版本发布</h2>
    <div class="section-content">
      <p>主流是一个简化的 <strong>trunk / feature 流程</strong>：<code>main</code> 受保护（不许直接 push），
      开发从 <code>main</code> 切 <code>feature/xxx</code> 分支，完成后发 <strong>PR / Merge Request</strong>，
      CI 全绿 + 至少一人 Review 后合回。分支命名衔接提交规范（<code>feature/login-page</code>、
      <code>fix/scroll-jitter</code>、<code>release/1.4.0</code>）。</p>
      <p>发版时，基于 Conventional Commits 的工具（<strong>commit-and-tag-version</strong> 本地跑、
      <strong>release-please</strong> 在 CI 跑）能<strong>自动生成 CHANGELOG、算出下一个版本号并打 tag</strong>——
      这正是第⑤页版本计算器的现实版本。</p>
    </div>

    <!-- ===== Sim ===== -->
    <h2 class="section-title">🧪 可运行 Sim：迷你「版本发布器」</h2>
    <div class="section-content">
      <p>输入当前版本 + 一组 Conventional Commit，按 semver 规则推出下一个版本号（覆盖 major/minor/patch 与预发布）：</p>
    </div>
    <CodeRunner :initial-code="releaseSim" />

    <div class="highlight-box success">
      <strong>🎯 本章小结：</strong>工作流 = 统一脚手架 + 清晰目录 + 环境可切 + Mock/代理联调 +
      受保护的 Git 协作。让「开发一个功能」的每个动作都有约定，团队才能又快又不乱。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const scaffoldCmd = `# 用 pnpm 初始化一个 Vue3 + TS 项目
pnpm create vite my-app --template vue-ts

cd my-app
pnpm install
pnpm dev          # 启动本地开发服务器（默认 http://localhost:5173）`

const dirTree = `my-app/
├─ public/                 # 不做打包的静态资源（原样拷贝）
├─ src/
│   ├─ components/         # 通用组件（PascalCase 命名，如 UserCard.vue）
│   ├─ views/              # 页面级组件（路由直接对应）
│   ├─ router/             # 路由表
│   ├─ composables/        # 可复用逻辑（useXxx.ts）
│   ├─ utils/              # 纯工具函数
│   ├─ assets/             # 会被打包处理的资源（图片/样式）
│   ├─ styles/             # 全局样式 / 主题变量
│   ├─ App.vue
│   └─ main.ts
├─ tests/                  # 单测 / E2E
├─ .env.development
├─ .env.production
├─ index.html
├─ package.json
└─ vite.config.ts`

const envSample = `# .env.development（pnpm dev / --mode development）
VITE_APP_TITLE=本地开发
VITE_API_BASE=/api
VITE_ENABLE_MOCK=true

# .env.production（pnpm build）
VITE_APP_TITLE=正式环境
VITE_API_BASE=https://api.example.com

# .env.local：本机私有覆盖，永不进 Git
# 优先级：.env.local > .env.[mode] > .env

# 代码里读取：
#   import.meta.env.VITE_API_BASE      → 只有 VITE_ 前缀暴露给浏览器
#   import.meta.env.MODE / DEV / PROD  → 内建标识`

const proxyConfig = `// vite.config.ts —— 开发期代理：/api → 后端
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  // 服务端读取任意前缀（第 2 个参数传 '' 表示不限制前缀）
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [vue()],
    server: {
      proxy: {
        '/api': {
          target: env.VITE_PROXY_TARGET || 'http://localhost:3000',
          changeOrigin: true,          // 让后端看到的是代理发出的请求
          rewrite: (p) => p.replace(/^\\/api/, ''), // /api/users → /users
        },
      },
    },
  }
})

// .env 里可配：VITE_PROXY_TARGET=http://192.168.1.10:8080（切环境只改一行）`

const releaseSim = `// ===== 迷你「版本发布器」=====
// 规则：! / BREAKING → major；feat → minor；fix → patch；其余不升
// 预发布阶段：有提交则递增序号；没有新提交则发正式版

function nextVersion(current, commits) {
  const isPre = current.indexOf('-') !== -1
  const base = current.split('-')[0]
  const parts = base.split('.').map(Number)

  let rank = 0 // 3=major 2=minor 1=patch 0=无
  commits.forEach(function (c) {
    if (c.indexOf('!') !== -1 || c.indexOf('BREAKING CHANGE') !== -1) rank = Math.max(rank, 3)
    else if (c.indexOf('feat') === 0) rank = Math.max(rank, 2)
    else if (c.indexOf('fix') === 0) rank = Math.max(rank, 1)
  })

  if (isPre) {
    if (rank === 0) return { next: base, note: '无新提交 → 结束预发布，发正式版' }
    const pre = current.split('-')[1]        // 如 'beta.2'
    const label = pre.split('.')[0]           // 'beta'
    const num = (parseInt(pre.split('.')[1], 10) || 0) + 1
    return { next: base + '-' + label + '.' + num, note: '预发布迭代，递增序号' }
  }

  let a = parts[0]
  let b = parts[1]
  let c2 = parts[2]
  if (rank === 3) { a = a + 1; b = 0; c2 = 0 }
  else if (rank === 2) { b = b + 1; c2 = 0 }
  else if (rank === 1) { c2 = c2 + 1 }
  const noteMap = { 0: '无可发布提交，版本不变', 1: '有 fix → 升 patch', 2: '有 feat → 升 minor', 3: '有 BREAKING → 升 major' }
  return { next: a + '.' + b + '.' + c2, note: noteMap[rank] }
}

const groups = [
  { title: '场景 A：feat + fix', current: '1.2.3', commits: ['feat: 增加导出按钮', 'fix: 修复列表滚动抖动'] },
  { title: '场景 B：破坏性变更', current: '1.2.3', commits: ['feat!: 登录接口改为 OAuth', 'docs: 更新 README'] },
  { title: '场景 C：预发布迭代', current: '1.2.3-beta.1', commits: ['fix: 修复 beta 阶段的缺陷'] },
  { title: '场景 D：结束预发布', current: '1.2.3-beta.2', commits: ['chore: 准备发版'] },
]

groups.forEach(function (g) {
  const result = nextVersion(g.current, g.commits)
  log(g.title)
  log('  当前版本：' + g.current)
  g.commits.forEach(function (c) { log('    · ' + c) })
  logSuccess('  下一个版本：' + result.next + '（' + result.note + '）')
  log('')
})`
</script>
