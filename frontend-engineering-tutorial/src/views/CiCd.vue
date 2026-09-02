<template>
  <div>
    <h1 class="page-title">自动化与部署</h1>
    <p class="page-subtitle">CI/CD：合并即自动检查、自动发版、自动上 CDN——把「发布」从手工动作变成流水线</p>

    <!-- ===== CI 价值 ===== -->
    <h2 class="section-title">🤖 为什么需要 CI？</h2>
    <div class="section-content">
      <p>CI（持续集成）的意思是：<strong>每次提交 / 合并都自动跑一遍</strong> lint、类型检查、测试、构建，
      作为<strong>质量门禁</strong>。谁都不想收到「我本地好好的呀」——CI 用一套干净环境给出可复现的答案。
      配合第③章的规范，CI 是「质量左移」链条的最后一环（本地 → pre-commit → CI）。</p>
    </div>
    <div class="highlight-box">
      <strong>🧩 GitHub Actions 核心概念：</strong><code>workflow</code>（一个流水线，写在 .yml）→ 由
      <code>trigger</code>（<code>on:</code> push / pull_request / schedule / workflow_dispatch）触发 →
      包含若干 <code>job</code>（可在不同 <code>runner</code> 上并行）→ 每个 job 是一串 <code>step</code>。
      <code>matrix</code> 用一个 job 定义跑多种 Node 版本 / 操作系统。
    </div>

    <!-- ===== ci.yml ===== -->
    <h2 class="section-title">📄 一个精简但完整的 ci.yml</h2>
    <div class="section-content">
      <p>覆盖：安装依赖（pnpm + 缓存）→ lint / typecheck / test → build → 上传产物 artifact（供下载或交给后续部署 job）：</p>
    </div>
    <pre class="code-block">{{ ciYaml }}</pre>

    <!-- ===== 部署到哪里 ===== -->
    <h2 class="section-title">🌍 前端「部署」到哪？</h2>
    <div class="section-content">
      <p>静态部署的本质很朴素：把 <code>dist/</code> 交给一个能提供 HTTP 访问的托管方。选型对比：</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>方案</th><th>一句话定位</th><th>适合</th></tr>
      </thead>
      <tbody>
        <tr><td>Vercel</td><td>Git push 自动部署 + PR 预览环境</td><td>个人项目 / 团队快速上线</td></tr>
        <tr><td>Netlify</td><td>类似 Vercel，带表单与 Serverless 函数</td><td>中小站点、Jamstack</td></tr>
        <tr><td>GitHub Pages</td><td>仓库自带静态托管，免费</td><td>文档站、轻量 demo（注意配 base 路径）</td></tr>
        <tr><td>OSS + CDN</td><td>对象存储放文件 + CDN 分发（可配缓存/回源/HTTPS）</td><td>国内生产环境主流、高并发</td></tr>
      </tbody>
    </table>

    <!-- ===== 缓存策略 ===== -->
    <h2 class="section-title">🧊 发布与缓存：怎么做到「秒更新」？</h2>
    <div class="section-content">
      <p>前端缓存的黄金搭配：<strong>HTML 不缓存 / 每次校验</strong>（它要负责引用新文件名），
      <strong>带 contenthash 的静态资源 immutable 长缓存</strong>（内容不变就永不回源）。
      于是「发布新版」= 上传新 dist → 用户下次访问 HTML 时拿到新引用 → 加载新 hash 的资源：</p>
    </div>
    <pre class="code-block">{{ cacheRule }}</pre>

    <!-- ===== Sim ===== -->
    <h2 class="section-title">🧪 可运行 Sim：迷你「缓存命中判断器」</h2>
    <div class="section-content">
      <p>给定 URL 与响应头 <code>Cache-Control</code>，判断浏览器会如何缓存、二次访问是否回源：</p>
    </div>
    <CodeRunner :initial-code="cacheSim" />

    <!-- ===== 发布质量 ===== -->
    <h2 class="section-title">🛡️ 发布质量：回滚、灰度与监控</h2>
    <div class="section-content">
      <p><strong>回滚</strong>：静态站点回滚 = 重新发布上一个版本（OSS 可一键切回旧 dist / CDN 刷新）。
      <strong>灰度 / A/B</strong>：先让 10% 流量用新版，观察指标再全量（CDN 或网关层做）。
      <strong>监控</strong>：接入 <strong>Sentry</strong>（前端错误监控，能定位到源码）与
      <strong>web-vitals</strong>（LCP / INP / CLS 等性能指标），让问题在用户投诉前就被发现。</p>
    </div>

    <div class="highlight-box success">
      <strong>🎯 本章小结：</strong>把整条链路串起来看：合并 PR → CI 自动 lint/test/build →
      （release-please 自动算版本 + 打 tag）→ 自动发布 dist 到静态托管 → CDN 带指纹长缓存 + HTML 每次校验 →
      出问题秒级回滚。CI/CD 让「发版」从紧张的手工操作，变成日常的自动动作。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const ciYaml = `# .github/workflows/ci.yml（精简模板）
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  ci:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [22, 24]          # 矩阵：跑多个 Node LTS

    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: 10

      - name: Setup Node \${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: \${{ matrix.node-version }}
          cache: pnpm                   # 内置依赖缓存

      - name: Cache pnpm store
        uses: actions/cache@v4
        with:
          path: ~/.local/share/pnpm/store
          key: pnpm-\${{ runner.os }}-\${{ hashFiles('pnpm-lock.yaml') }}

      - name: Install
        run: pnpm install --frozen-lockfile

      - name: Lint + Typecheck + Test
        run: |
          pnpm lint
          pnpm typecheck
          pnpm test

      - name: Build
        run: pnpm build

      - name: Upload dist (artifact)
        uses: actions/upload-artifact@v4
        with:
          name: dist
          path: dist
          if-no-files-found: error`

const cacheRule = `# nginx.conf 片段 —— 前端静态资源缓存策略
# 1) HTML：不缓存 / 每次回源校验（保证拿到最新的资源引用）
location = /index.html {
    add_header Cache-Control "no-cache";
}

# 2) 带 contenthash 的资源：immutable 长缓存
location /assets/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
}

# 说明：max-age=31536000 即一年；immutable 告诉浏览器“期内别再来问”`

const cacheSim = `// ===== 迷你「缓存命中判断器」=====
function decide(label, cacheControl) {
  const headers = cacheControl.split(',').map(function (s) { return s.trim().toLowerCase() })
  const immutable = headers.indexOf('immutable') !== -1
  const noCache = headers.indexOf('no-cache') !== -1
  const noStore = headers.indexOf('no-store') !== -1
  const m = cacheControl.match(/max-age=(\\d+)/)
  const maxAge = m ? Number(m[1]) : 0

  log('[' + label + ']')
  log('  响应头：Cache-Control: ' + cacheControl)

  if (noStore) {
    logError('  → no-store：完全不缓存，每次访问都回源')
  } else if (noCache) {
    log('  → no-cache：可缓存，但用前先回源校验（304 则复用）')
  } else if (immutable && maxAge > 0) {
    logSuccess('  → immutable + max-age=' + maxAge + 's：有效期内直接命中本地缓存，永不发请求')
  } else if (maxAge > 0) {
    logSuccess('  → max-age=' + maxAge + 's：有效期内走缓存；过期后回源（可用 ETag 做 304）')
  } else {
    log('  → 无缓存指令：浏览器按启发式缓存（通常参考 Last-Modified）')
  }
  log('')
}

decide('入口 HTML', 'no-cache')
decide('带指纹的 JS', 'public, max-age=31536000, immutable')
decide('用户中心页', 'private, no-store')
decide('头像小图', 'public, max-age=86400')`
</script>
