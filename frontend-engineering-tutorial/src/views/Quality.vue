<template>
  <div>
    <h1 class="page-title">代码规范与质量</h1>
    <p class="page-subtitle">规范化 + 质量左移：让错误在「写出来的时候」就被拦住，而不是上线后才发现</p>

    <!-- ===== 为什么需要规范 ===== -->
    <h2 class="section-title">🤝 为什么需要规范？</h2>
    <div class="section-content">
      <p>多人协作时，代码是<strong>写给人看的</strong>（顺便给机器执行）。没有规范，每个人风格不同，
      交接成本高、diff 噪音大、低质量提交混入主干。规范不是「限制自由」，而是把团队的<strong>默认值</strong>统一好，
      让 Code Review 只关注逻辑而不是缩进。</p>
    </div>
    <div class="highlight-box">
      <strong>🔁 质量左移（Shift-Left）：</strong>发现问题越晚，修复成本越高——线上 Bug 的成本是本地写代码时的几十倍。
      所以要把检查「往左移」：从<strong>编辑器里</strong>（保存即修）→ <strong>提交前</strong>（Git Hooks）→
      <strong>CI 里</strong>（全量检查）→ 才轮到测试 / 上线。
    </div>

    <!-- ===== ESLint ===== -->
    <h2 class="section-title">🔍 ESLint：JS/TS 的规则引擎</h2>
    <div class="section-content">
      <p>ESLint 自 9.x 起<strong>默认使用 flat config</strong>（<code>eslint.config.js</code>），
      不再用旧的 <code>.eslintrc</code>。配置由若干「配置对象」组成，可叠加插件与规则集：</p>
    </div>
    <pre class="code-block">{{ eslintConfig }}</pre>
    <div class="section-content">
      <p>常用规则示例（示意，具体以团队约定为准）：</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>规则</th><th>作用</th></tr>
      </thead>
      <tbody>
        <tr><td><code>no-unused-vars</code></td><td>未使用变量 / 参数（TS 下用 <code>@typescript-eslint/no-unused-vars</code>）</td></tr>
        <tr><td><code>no-undef</code></td><td>使用未定义的全局</td></tr>
        <tr><td><code>eqeqeq</code></td><td>强制 <code>===</code> / <code>!==</code></td></tr>
        <tr><td><code>no-console</code></td><td>禁止 <code>console.log</code> 遗留在源码</td></tr>
        <tr><td><code>prefer-const</code></td><td>变量没被重新赋值时用 <code>const</code></td></tr>
        <tr><td><code>@typescript-eslint/no-explicit-any</code></td><td>少用 <code>any</code></td></tr>
        <tr><td><code>vue/multi-word-component-names</code></td><td>Vue 组件名用多词，避免与原生标签冲突</td></tr>
      </tbody>
    </table>

    <!-- ===== Prettier 与分工 ===== -->
    <h2 class="section-title">🎨 Prettier 与 ESLint 的分工</h2>
    <div class="section-content">
      <p><strong>ESLint 管「质量」（no-unused-vars、eqeqeq…），Prettier 管「格式」（缩进、引号、换行…）。</strong>
      两者偶有重叠（如引号风格），所以用 <code>eslint-config-prettier</code> <strong>关闭 ESLint 里与格式相关的规则</strong>，
      并把这段配置放在数组最后覆盖前面。<code>.editorconfig</code> 则让不同编辑器对缩进/换行达成一致。</p>
    </div>
    <pre class="code-block">{{ prettierEditorconfig }}</pre>

    <!-- ===== Git Hooks ===== -->
    <h2 class="section-title">🪝 Git Hooks：把规范嵌进每个提交</h2>
    <div class="section-content">
      <p><code>husky</code> 用来管理 Git Hooks（如 <code>pre-commit</code>），
      <code>lint-staged</code> 只对<strong>本次暂存（staged）的文件</strong>跑检查，避免全量 lint 太慢：
      lint-staged 会把 <code>eslint --fix</code> 改过的文件自动重新 <code>git add</code>。</p>
    </div>
    <pre class="code-block">{{ huskySample }}</pre>

    <!-- ===== Conventional Commits ===== -->
    <h2 class="section-title">📝 提交信息规范：Conventional Commits</h2>
    <div class="section-content">
      <p>提交信息统一为 <code>&lt;type&gt;(&lt;scope&gt;)?: &lt;subject&gt;</code>，好处是：自动生成 CHANGELOG、
      自动判断版本号、git log 可读。用 <code>commitlint</code> 在 <code>commit-msg</code> 钩子里校验格式。</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>type</th><th>含义</th></tr>
      </thead>
      <tbody>
        <tr><td><code>feat</code></td><td>新功能（对应 MINOR）</td></tr>
        <tr><td><code>fix</code></td><td>修复 Bug（对应 PATCH）</td></tr>
        <tr><td><code>docs</code> / <code>style</code></td><td>文档 / 格式（不改变逻辑）</td></tr>
        <tr><td><code>refactor</code></td><td>重构（不修 Bug 不加功能）</td></tr>
        <tr><td><code>perf</code> / <code>test</code> / <code>chore</code></td><td>性能 / 测试 / 杂务（CI、依赖…）</td></tr>
        <tr><td><code>feat!</code> 或正文带 <code>BREAKING CHANGE:</code></td><td>破坏性变更（对应 MAJOR）</td></tr>
      </tbody>
    </table>

    <!-- ===== 测试分层 ===== -->
    <h2 class="section-title">🧪 测试分层：越往上越贵</h2>
    <table class="data-table">
      <thead>
        <tr><th>层</th><th>工具</th><th>测什么</th><th>成本</th></tr>
      </thead>
      <tbody>
        <tr><td>单元测试</td><td>Vitest / Jest</td><td>单个函数、纯逻辑、工具库</td><td>低，跑得快</td></tr>
        <tr><td>组件测试</td><td>Testing Library + Vitest</td><td>组件渲染、交互、事件</td><td>中</td></tr>
        <tr><td>E2E 测试</td><td>Playwright / Cypress</td><td>用户完整路径（登录→下单）</td><td>高，慢但最接近真实</td></tr>
      </tbody>
    </table>
    <div class="section-content">
      <p>质量左移在测试上的体现：单元测试数量应占大头（金字塔形），
      并可在 CI 里设<strong>覆盖率门槛</strong>（如核心包 <code>--coverage.threshold 80</code>），不达标即构建失败。</p>
    </div>

    <!-- ===== Sim ===== -->
    <h2 class="section-title">🧪 可运行 Sim：迷你 pre-commit 拦截器</h2>
    <div class="section-content">
      <p>模拟一次提交：对「暂存文件」做 lint 检查——发现 <code>console.log</code> 或超长行就<strong>拦截</strong>本次提交，全绿则放行：</p>
    </div>
    <CodeRunner :initial-code="preCommitSim" />

    <div class="highlight-box success">
      <strong>🎯 本章小结：</strong>规范让「提交」成为质量关口——ESLint 管质量、Prettier 管格式、
      husky + lint-staged 把它们嵌进 <code>pre-commit</code>，commitlint 约束提交信息，
      再配测试分层与覆盖率门槛，错误在源头就被拦住。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const eslintConfig = `// eslint.config.js —— ESLint 9+ 默认 flat config
import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'
import pluginVue from 'eslint-plugin-vue'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'

export default defineConfig(
  globalIgnores(['node_modules', 'dist', 'coverage']), // 全局忽略
  js.configs.recommended,           // JS 基础推荐规则
  tseslint.configs.recommended,     // TS 推荐规则（typescript-eslint）
  ...pluginVue.configs['flat/recommended'], // Vue 3 推荐规则
  {
    files: ['**/*.{ts,vue}'],
    rules: {
      'no-unused-vars': 'off', // 交给 TS 版规则
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      eqeqeq: ['error', 'always'],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
  skipFormatting, // 关掉与 Prettier 冲突的格式规则（务必放最后）
)`

const prettierEditorconfig = `# .prettierrc（JSON）
{
  "semi": false,
  "singleQuote": true,
  "printWidth": 100,
  "trailingComma": "all"
}

# .editorconfig
root = true

[*]
charset = utf-8
indent_style = space
indent_size = 2
end_of_line = lf
insert_final_newline = true
trim_trailing_whitespace = true`

const huskySample = `# 安装
pnpm add -D husky lint-staged @commitlint/cli @commitlint/config-conventional

# 初始化 husky（生成 .husky/ 目录）
npx husky init

# .husky/pre-commit 文件内容
npx lint-staged

# .husky/commit-msg 文件内容
npx --no -- commitlint --edit "$1"

# .commitlintrc.json
{ "extends": ["@commitlint/config-conventional"] }

# package.json 里的 lint-staged 配置
"lint-staged": {
  "*.{ts,tsx,vue}": ["eslint --fix", "prettier --write"],
  "*.{js,json,css,md}": ["prettier --write"]
}

# 最终一个提交的完整链路：
# git commit
#   → pre-commit：lint-staged 只检查暂存文件，eslint --fix + prettier --write，改完自动 git add
#   → commit-msg：commitlint 校验提交信息格式
#   → 提交成功`

const preCommitSim = `// ===== 迷你 pre-commit 拦截器 =====
// lint 规则（简化：命中 console.log 或超长行即为违规）
const rules = [
  { name: 'no-console', test: function (line) { return line.indexOf('console.log') !== -1 } },
  { name: 'max-len(>80)', test: function (line) { return line.length > 80 } },
]

// 本次“暂存”的文件（模拟 git staged）
const stagedFiles = [
  {
    name: 'src/api.ts',
    content: [
      '// 请求封装',
      'export function fetchList(params) {',
      "  return request('/list', params)",
      '}',
      '',
    ].join('\\n'),
  },
  {
    name: 'src/main.ts',
    content: [
      'import { createApp } from "vue"',
      'import App from "./App.vue"',
      'createApp(App).mount("#app")',
      'console.log("done")',
      'const veryLongVariableNameForDemo = callSomething(argumentOne, argumentTwo, argumentThree, argumentFour)',
      '',
    ].join('\\n'),
  },
]

function runLint(file) {
  const problems = []
  const lines = file.content.split('\\n')
  for (let i = 0; i < lines.length; i++) {
    for (let j = 0; j < rules.length; j++) {
      if (rules[j].test(lines[i])) {
        problems.push('  ' + file.name + ':' + (i + 1) + '  命中 ' + rules[j].name)
      }
    }
  }
  return problems
}

log('→ pre-commit 开始，检查 ' + stagedFiles.length + ' 个暂存文件…')
log('')

let allPass = true
stagedFiles.forEach(function (file) {
  const problems = runLint(file)
  if (problems.length === 0) {
    logSuccess('  ✅ ' + file.name + ' 通过')
  } else {
    allPass = false
    logError('  ❌ ' + file.name + ' 有 ' + problems.length + ' 个问题：')
    problems.forEach(function (p) { log(p) })
  }
})

log('')
if (allPass) {
  logSuccess('✅ 全绿！本次提交被放行（commit 成功）')
} else {
  logError('🚫 存在 lint 违规，本次提交被拦截（commit 失败）')
  log('   请修复后重新 git add + git commit')
}`
</script>
