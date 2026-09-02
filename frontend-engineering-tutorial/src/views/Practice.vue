<template>
  <div>
    <h1 class="page-title">实战：从零搭一套工程化模板</h1>
    <p class="page-subtitle">把前六章串成一份「可直接抄」的现代 Vue + TS 工程模板：目录 + 配置 + 脚本 + CI</p>

    <!-- ===== 目标与成果 ===== -->
    <h2 class="section-title">🎯 目标与成果预览</h2>
    <div class="section-content">
      <p>本页产出 = <strong>一份模板</strong>。所谓模板，就是「目录结构 + 配置文件 + npm scripts + CI」的固定组合：
      任何人 <code>git clone</code> 下来就能 <code>pnpm install && pnpm dev</code>，push 即自动检查、合并即自动部署。</p>
    </div>
    <div class="highlight-box">
      <strong>📋 从零到上线的自查 Checklist：</strong>
      <table class="data-table">
        <thead><tr><th>步骤</th><th>命令 / 动作</th><th>产出</th></tr></thead>
        <tbody>
          <tr><td>① 骨架</td><td><code>pnpm create vite my-app --template vue-ts</code></td><td>可运行的 Vue3 + TS 骨架</td></tr>
          <tr><td>② 依赖</td><td><code>pnpm install</code> + 按需 <code>pnpm add -D</code></td><td>pnpm-lock.yaml</td></tr>
          <tr><td>③ 规范</td><td>写 <code>.editorconfig</code> / <code>.prettierrc</code> / <code>eslint.config.js</code></td><td>风格与静态检查统一</td></tr>
          <tr><td>④ Git</td><td><code>git init</code>、写 <code>.gitignore</code>、首次提交</td><td>干净的版本起点</td></tr>
          <tr><td>⑤ Hooks</td><td><code>husky init</code> + lint-staged + commitlint</td><td>pre-commit / commit-msg 把关</td></tr>
          <tr><td>⑥ 环境</td><td><code>.env.development</code> / <code>.env.production</code> / <code>.env.example</code></td><td>多环境可切换</td></tr>
          <tr><td>⑦ 构建</td><td><code>vite.config.ts</code>：alias / proxy / manualChunks</td><td>产物可控、体积有告警线</td></tr>
          <tr><td>⑧ CI</td><td>写 <code>.github/workflows/ci.yml</code></td><td>每次提交自动检查</td></tr>
          <tr><td>⑨ 部署</td><td>接 Vercel / GitHub Pages / OSS+CDN</td><td>合并即上线</td></tr>
          <tr><td>⑩ 验收</td><td><code>pnpm lint && pnpm typecheck && pnpm build</code> 全绿</td><td>模板完成</td></tr>
        </tbody>
      </table>
    </div>

    <!-- ===== 目录 ===== -->
    <h2 class="section-title">🗂️ 完整目录树</h2>
    <pre class="code-block">{{ treeConst }}</pre>

    <!-- ===== 关键配置 ===== -->
    <h2 class="section-title">⚙️ 关键配置（标注「模板」，可直接抄）</h2>

    <div class="section-content">
      <p><strong>① ESLint flat config</strong>（含 JS + TS + Vue 三层，Prettier 冲突关闭放最后）：</p>
    </div>
    <pre class="code-block">{{ eslintConfig }}</pre>

    <div class="section-content">
      <p><strong>② 格式统一</strong>：<code>.editorconfig</code>（编辑器层）+ <code>.prettierrc</code>（格式层）：</p>
    </div>
    <pre class="code-block">{{ editorPrettier }}</pre>

    <div class="section-content">
      <p><strong>③ Git Hooks 三件套</strong>：husky + lint-staged + commitlint：</p>
    </div>
    <pre class="code-block">{{ hooksSample }}</pre>

    <div class="section-content">
      <p><strong>④ package.json scripts 完整示例</strong>：</p>
    </div>
    <pre class="code-block">{{ pkgScripts }}</pre>

    <div class="section-content">
      <p><strong>⑤ vite.config.ts 模板</strong>：alias、多环境 env、dev proxy、构建拆包与体积告警：</p>
    </div>
    <pre class="code-block">{{ viteTemplate }}</pre>

    <div class="section-content">
      <p><strong>⑥ 环境变量示例</strong>（提交进仓库的是 <code>.env.example</code>，真实值用 <code>.env.local</code> 且被 gitignore）：</p>
    </div>
    <pre class="code-block">{{ envExample }}</pre>

    <div class="section-content">
      <p><strong>⑦ CI（精简）</strong>：push / PR 时跑 lint + typecheck + build，并上传产物：</p>
    </div>
    <pre class="code-block">{{ ciShort }}</pre>

    <div class="section-content">
      <p><strong>⑧ 部署一例</strong>（二选一）：</p>
      <p><strong>· Vercel：</strong>在 Dashboard Import 该仓库，Framework 选 Vite，Build 填 <code>pnpm build</code>，
      Output 填 <code>dist</code>——之后每次 push 到 main 自动部署，PR 自动生成预览地址。<br/>
      <strong>· GitHub Pages：</strong>需在 <code>vite.config.ts</code> 设 <code>base: '/仓库名/'</code>，
      加一个 deploy workflow：<code>pnpm build</code> → <code>actions/upload-pages-artifact</code> 上传 <code>dist</code>
      → <code>actions/deploy-pages</code> 发布（仓库需开启 Pages 的 Actions 来源）。</p>
    </div>

    <!-- ===== 踩坑 ===== -->
    <h2 class="section-title">🕳️ 高频踩坑与经验</h2>
    <div class="section-content">
      <p><strong>① CI 缓存 key 设计：</strong>缓存 key 一定要包含锁文件 hash（如 <code>pnpm-lock.yaml</code>），
      否则依赖升级后仍命中旧缓存，装出「别人都好的只有 CI 坏」的经典问题。</p>
      <p><strong>② hook 里 --fix 后要再 add：</strong>pre-commit 里 <code>eslint --fix</code> 会改动文件，
      不改回来会把「半成品」提交上去——所以用 <strong>lint-staged</strong>（它自动把修好的文件重新 git add），别手写裸命令。</p>
      <p><strong>③ 环境变量拼写：</strong>浏览器侧只认 <code>VITE_</code> 前缀。拼错前缀或拼错名字时，
      读出来是 <code>undefined</code> 且<strong>构建不报错</strong>——上线才炸。建议所有 env 都配 <code>.env.example</code> 并统一在 <code>src/env.d.ts</code> 声明类型。</p>
      <p><strong>④ 构建产物要上传 artifact：</strong>CI 里 build 完如果不 upload，产物只在那个 runner 里，
      下载复验、或交给下一个部署 job 都拿不到。多 job 之间传文件就靠 artifact。</p>
      <p><strong>⑤ <code>type: module</code> 的坑：</strong>项目是 ESM 时，配置文件叫 <code>eslint.config.js</code>
      会按 ESM 解析；若工具只支持 CJS 配置，把它改名 <code>.cjs</code> 即可。</p>
    </div>

    <!-- ===== 收束 ===== -->
    <h2 class="section-title">🔗 收束：把仓库里的教程串起来</h2>
    <div class="section-content">
      <p>这套模板的每个零件，前面章节都解释过「为什么」。再往深走：
      <strong>TypeScript 教程</strong>让你的 <code>typecheck</code> 有内容可查；<strong>Node.js 教程</strong>让你理解
      vite / eslint 这些「Node 写的工具」在想什么；<strong>webpack / Vite 教程</strong>则把 <code>build</code>
      这一步从「会配」推向「会调优」。工具会更新，但「模块化 → 规范 → 构建 → 自动化」这条方法论不会过时。</p>
      <p><strong>进阶方向：</strong>给模板加 Design Tokens 与主题、接入 changesets 做多包发布、用
      <strong>Rspack</strong> 或 <strong>Turbopack</strong> 换掉默认打包器、把部署升级为带灰度与监控的完整发布平台。</p>
    </div>

    <div class="highlight-box success">
      <strong>🎯 完成本页，你就拥有了一份可复用的工程化起点。</strong>
      把它当成你的「积木盒」：以后每次开新项目，十分钟内拥有一套规范、可测、自动上线的环境。
    </div>
  </div>
</template>

<script setup lang="ts">
const treeConst = `my-vue-ts-template/
├─ .github/workflows/
│   ├─ ci.yml
│   └─ deploy-pages.yml            # （若用 Pages 部署）
├─ .husky/
│   ├─ pre-commit                  # npx lint-staged
│   └─ commit-msg                  # commitlint 校验
├─ src/
│   ├─ components/
│   ├─ views/
│   ├─ router/
│   ├─ composables/
│   ├─ utils/
│   ├─ assets/
│   ├─ styles/
│   ├─ App.vue
│   ├─ main.ts
│   └─ env.d.ts                    # 声明 import.meta.env 的类型
├─ tests/
├─ .editorconfig
├─ .env.example
├─ .env.production.example
├─ .env.local                      # 本机私有，已 gitignore
├─ .gitignore
├─ .prettierrc
├─ eslint.config.js
├─ index.html
├─ package.json
├─ pnpm-lock.yaml
├─ tsconfig.json
└─ vite.config.ts`

const eslintConfig = `// eslint.config.js（模板：JS + TS + Vue）
import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'
import pluginVue from 'eslint-plugin-vue'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'

export default defineConfig(
  globalIgnores(['dist/**', 'node_modules/**', 'coverage/**']),
  js.configs.recommended,
  tseslint.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: { parser: tseslint.parser },   // .vue 里用 TS 解析
    },
    rules: {
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      eqeqeq: ['error', 'always'],
    },
  },
  skipFormatting,          // 放最后：关掉与 Prettier 冲突的规则
)`

const editorPrettier = `# .editorconfig
root = true

[*]
charset = utf-8
indent_style = space
indent_size = 2
end_of_line = lf
insert_final_newline = true
trim_trailing_whitespace = true

# .prettierrc
{
  "semi": false,
  "singleQuote": true,
  "printWidth": 100,
  "trailingComma": "all"
}`

const hooksSample = `# 安装
pnpm add -D husky lint-staged @commitlint/cli @commitlint/config-conventional
npx husky init

# .husky/pre-commit
npx lint-staged

# .husky/commit-msg
npx --no -- commitlint --edit "$1"

# .commitlintrc.json
{ "extends": ["@commitlint/config-conventional"] }

# package.json 追加
"lint-staged": {
  "*.{js,ts,vue}": ["eslint --fix", "prettier --write"]
}`

const pkgScripts = `{
  "name": "my-vue-ts-template",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc -b && vite build",
    "preview": "vite preview",
    "typecheck": "vue-tsc -b",
    "lint": "eslint . --max-warnings 0",
    "lint:fix": "eslint . --fix",
    "format": "prettier --write src/",
    "test": "vitest run",
    "prepare": "husky",
    "release": "commit-and-tag-version"
  }
}

# 常用流程
pnpm dev          # 开发
pnpm typecheck    # 类型检查
pnpm lint         # 静态检查（0 警告才算过）
pnpm test         # 单测
pnpm build        # 产物到 dist/
pnpm release      # 自动更新版本 + CHANGELOG + git tag`

const viteTemplate = `// vite.config.ts（模板）
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),  // @ → src
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: env.VITE_PROXY_TARGET || 'http://localhost:3000',
          changeOrigin: true,
        },
      },
    },
    build: {
      chunkSizeWarningLimit: 1024,          // 单包 >1MB 才告警
      rollupOptions: {
        output: {
          manualChunks: {                   // 把大的第三方库拆成独立 chunk
            vue: ['vue', 'vue-router'],
          },
        },
      },
    },
  }
})`

const envExample = `# .env.example（提交进仓库，真实值用 .env.local 覆盖）
VITE_APP_TITLE=my-app
VITE_API_BASE=/api
VITE_ENABLE_MOCK=true

# 非 VITE_ 前缀仅供服务端 loadEnv 读取（如代理目标）
VITE_PROXY_TARGET=http://localhost:3000

# .env.production.example
VITE_APP_TITLE=my-app
VITE_API_BASE=https://api.example.com`

const ciShort = `# .github/workflows/ci.yml（精简版）
name: CI
on:
  push:
    branches: [main]
  pull_request:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with: { version: 10 }
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm typecheck
      - run: pnpm build
      - uses: actions/upload-artifact@v4
        with:
          name: dist
          path: dist`
</script>
