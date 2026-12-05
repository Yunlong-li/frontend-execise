<template>
  <div>
    <h1 class="page-title">构建与产物</h1>
    <p class="page-subtitle">转译、打包、压缩、指纹——浏览器跑不了工程代码，「构建」负责把它变成能上线的产物</p>

    <!-- ===== 为什么需要构建 ===== -->
    <h2 class="section-title">🤔 为什么浏览器跑不了工程代码？</h2>
    <div class="section-content">
      <p>工程源码里充满浏览器不认识的东西：<strong>TS 类型</strong>、<strong>.vue 单文件组件</strong>、
      <strong>import 的第三方模块</strong>、<strong>SCSS</strong>… 浏览器只认「原生 JS/CSS/HTML」。
      构建就是一条流水线，把「人类友好、机器难啃」的源码，加工成「机器高效、体积最小」的产物。</p>
    </div>
    <div class="state-diagram">
      <svg
        viewBox="0 0 960 430"
        role="img"
        aria-label="构建流水线五步：源码、转译加载、打包依赖图、压缩与 Tree-shaking、指纹化产物"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="430" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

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
            fill="#115e59"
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

    <!-- ===== 工具分工 ===== -->
    <h2 class="section-title">🧰 现代工具分工：转译器 vs 打包器</h2>
    <table class="data-table">
      <thead>
        <tr><th>类别</th><th>工具</th><th>一句话定位</th></tr>
      </thead>
      <tbody>
        <tr><td rowspan="3"><strong>转译器</strong><br/>（新语法 → 兼容 JS）</td><td>Babel</td><td>老牌、插件生态最全，负责把 TS/新语法「降级」到目标环境</td></tr>
        <tr><td>esbuild</td><td>Go 写的超快转译/压缩器，曾是 Vite 的预构建引擎</td></tr>
        <tr><td>swc</td><td>Rust 版的「Babel」，快，常被打包器当内部引擎</td></tr>
        <tr><td rowspan="4"><strong>打包器</strong><br/>（依赖图 → 合并产物）</td><td>webpack</td><td>最普及、可配置性最强，老项目主力</td></tr>
        <tr><td>Vite</td><td>dev 用原生 ESM + 按需转译（Vite8 为 Oxc），build 用 Rolldown（≤7 为 Rollup）</td></tr>
        <tr><td>Rspack</td><td>Rust 重写的 webpack，兼容 webpack 生态但更快</td></tr>
        <tr><td>Turbopack</td><td>Next.js 团队出品，面向大型应用的原生打包器</td></tr>
      </tbody>
    </table>
    <div class="highlight-box">
      <strong>💡 关系：</strong>打包器内部往往「请」一个转译器来干活（Vite 早年请 esbuild、现在多用 Oxc；webpack 常用 babel-loader）。
      仓库里的 <strong>webpack-tutorial</strong> 与 <strong>vite-tutorial</strong> 会把「构建」这一步纵向挖到底。
    </div>

    <!-- ===== 产物解读 ===== -->
    <h2 class="section-title">📦 产物里都有什么？</h2>
    <div class="section-content">
      <p>一次 <code>pnpm build</code> 之后，<code>dist/</code> 目录长这样：</p>
    </div>
    <pre class="code-block">{{ distTree }}</pre>
    <table class="data-table">
      <thead>
        <tr><th>产物类型</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td><code>index.html</code></td><td>入口页，引用带 hash 的 js/css（不能长缓存，见第⑥章）</td></tr>
        <tr><td><code>.js / .css</code></td><td>打包压缩后的代码，文件名带 <strong>contenthash</strong></td></tr>
        <tr><td><code>图片 / 字体</code></td><td>小图被 base64 内联或按规则输出，大文件带 hash</td></tr>
        <tr><td><code>.map（sourcemap）</code></td><td>压缩前源码映射，用于报错定位到源码行列</td></tr>
      </tbody>
    </table>
    <div class="section-content">
      <p>文件名里那段 <code>7f3d2c91</code> 就是 <strong>contenthash</strong>——由文件内容算出的指纹。
      内容变了，hash 就变，浏览器 URL 就变，从而让旧缓存<strong>自然失效</strong>。下表是三类 hash：</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>类型</th><th>粒度</th><th>何时变化</th></tr>
      </thead>
      <tbody>
        <tr><td><code>hash</code></td><td>一次构建整体</td><td>任何文件变了都变（缓存利用率低）</td></tr>
        <tr><td><code>chunkhash</code></td><td>每个 chunk</td><td>该 chunk 内容变才变</td></tr>
        <tr><td><code>contenthash</code></td><td>单个文件</td><td>仅该文件内容变才变（最精准，主流）</td></tr>
      </tbody>
    </table>

    <!-- ===== 三个关键概念 ===== -->
    <h2 class="section-title">✂️ 三个高频词：Tree-shaking / Code Splitting / Minify</h2>
    <div class="section-content">
      <p><strong>Tree-shaking（摇树）</strong>：因为 ESM 静态可分析，打包器能发现「这段导出从没被 import」，
      于是把它从产物里摇掉——前提是别写有副作用的模块边界。<br/>
      <strong>Code Splitting（代码分割）</strong>：把代码按路由 / 第三方库切成多个 chunk，
      首屏只加载需要的，其余按需加载（减少首包体积）。<br/>
      <strong>Minify（压缩）</strong>：去掉空白、缩短变量名、合并表达式（如 <code>const a=1;console.log(a)</code>），
      体积可再减 30%~60%；上线前再套一层 <strong>gzip / brotli</strong> 传输压缩。</p>
      <p><strong>Sourcemap</strong>：一行配置让线上报错（Error Stack）映射回源码行列，调试必备；
      上线一般只开 <code>sourcemap</code> 给监控平台用，不对用户暴露源码。</p>
    </div>

    <!-- ===== Sim ===== -->
    <h2 class="section-title">🧪 可运行 Sim：极简 contenthash 指纹器</h2>
    <div class="section-content">
      <p>用 FNV-1a 哈希模拟「内容 → 指纹」：同一内容 hash 相同、改一个字符 hash 全变，
      并观察浏览器缓存如何因此命中 / 失效：</p>
    </div>
    <CodeRunner :initial-code="hashSim" />

    <div class="highlight-box success">
      <strong>🎯 本章小结：</strong>构建 = 转译 + 打包 + 压缩 + 指纹化。产物里最重要的细节是
      <strong>contenthash 文件名</strong>——它让「发布新版本 = 换一批新文件名」成为可能，是下一章缓存与部署的地基。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 构建流水线：纵向步骤轨道
const buildSteps = [
  { num: '1', title: '源码', desc: 'TS 类型 · .vue 单文件组件 · SCSS 样式' },
  { num: '2', title: '转译 / 加载', desc: 'TS → JS · SFC → JS，Loader 逐个翻译' },
  { num: '3', title: '打包依赖图', desc: '沿 import 递归解析，把模块合并成 Chunk' },
  { num: '4', title: '压缩 / Tree-shaking', desc: '去掉未引用代码 · 缩短变量名 · Minify' },
  { num: '5', title: '指纹化产物', desc: 'contenthash 命名，输出到 dist/' },
]
const buildColor = '#0d9488'
const buildY = (i: number) => 60 + i * 76

const distTree = `dist/
├─ index.html                      # 入口（内容小、易变）
├─ assets/
│   ├─ index-7f3d2c91.js           # JS，带 contenthash
│   ├─ index-3b2f1a0e.css          # CSS
│   ├─ logo-8c2a41d7.svg           # 图片/字体带 hash
│   └─ index-7f3d2c91.js.map       # sourcemap（定位压缩前源码）
└─ ...`

const hashSim = `// ===== 极简 contenthash 指纹器（FNV-1a 32bit）=====
function contentHash(str) {
  let h = 0x811c9dc5
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 0x01000193) >>> 0
  }
  return 'h' + h.toString(36)
}

const file = 'assets/index.js'
const codeV1 = 'const a=1;console.log(a)'
const hash1 = contentHash(codeV1)

log('源码 v1：' + codeV1)
log('生成文件名：' + file + '?hash=' + hash1)

// 模拟浏览器本地缓存
const browserCache = {}
browserCache[file + '?hash=' + hash1] = true

function requestAsset(url) {
  if (browserCache[url]) {
    logSuccess('  ✅ 命中缓存：浏览器直接使用本地副本，不发起网络请求')
  } else {
    log('  ⚠️ 缓存未命中：浏览器回源下载新文件 ' + url)
    browserCache[url] = true
  }
}

log('')
log('首次访问：')
requestAsset(file + '?hash=' + hash1)

log('')
const codeV2 = 'const a=2;console.log(a)'
const hash2 = contentHash(codeV2)
log('开发者改动 1 个字符：' + codeV1 + '  →  ' + codeV2)
log('新 hash：' + hash2 + '   （与旧 hash ' + hash1 + ' 完全不同）')

log('')
log('新版本发布后再次访问：')
requestAsset(file + '?hash=' + hash2)

logSuccess('旧文件 ' + file + '?hash=' + hash1 + ' 不再被 index.html 引用，会自然淘汰')`
</script>
