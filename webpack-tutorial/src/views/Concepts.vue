<template>
  <div>
    <h1 class="page-title">核心概念</h1>
    <p class="page-subtitle">入口 → 依赖图 → 模块 → Chunk → 产物：建立 webpack 的心智模型</p>

    <!-- ===== 为什么需要 webpack ===== -->
    <h2 class="section-title">🧱 浏览器为什么跑不了工程代码？</h2>
    <div class="section-content">
      <p>你在项目里写的 <code>import './style.css'</code>、<code>require('lodash')</code>、TS/JSX、SCSS……浏览器<strong>一律不认</strong>。
      浏览器只认识标准标签与少量 ES 语法，不知道什么叫"模块路径解析"。webpack 就是来解决这个问题的。</p>
      <p>一次打包，webpack 替你做了四件事：</p>
      <p>① <strong>解析依赖</strong>——从入口出发，沿着 <code>import/require</code> 把散落的文件织成一张依赖图；<br/>
      ② <strong>翻译模块</strong>——用 Loader 把 TS/SCSS/图片等"看不懂的文件"变成标准 JS；<br/>
      ③ <strong>合并产物</strong>——把上千个模块按规则分组、合并成少量 Chunk；<br/>
      ④ <strong>输出文件</strong>——把 Chunk 生成带指纹的静态资源（Asset）写进 <code>dist/</code>，交给 <code>&lt;script&gt;</code> / <code>&lt;link&gt;</code> 加载。</p>
    </div>

    <!-- ===== 最小配置 ===== -->
    <h2 class="section-title">🎬 最小可运行配置</h2>
    <div class="section-content">
      <p>配置只是告诉 webpack"从哪开始、输出到哪、什么模式"。这份最小配置就够跑通一次构建：</p>
    </div>

    <pre class="code-block">{{ minimalConfig }}</pre>
    <pre class="code-block">{{ pkgScripts }}</pre>

    <!-- ===== 五大概念 ===== -->
    <h2 class="section-title">🧩 五大核心概念</h2>
    <table class="data-table">
      <thead>
        <tr><th>概念</th><th>默认值</th><th>作用</th><th>例子</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>Entry 入口</strong></td><td><code>./src/index.js</code></td><td>依赖图的起点，唯一必填的输入</td><td><code>entry: './src/main.js'</code></td></tr>
        <tr><td><strong>Output 出口</strong></td><td><code>./dist/main.js</code></td><td>打包结果写到哪、叫什么名</td><td><code>filename: '[name].[contenthash:8].js'</code></td></tr>
        <tr><td><strong>Mode 模式</strong></td><td><code>production</code></td><td>内置不同优化（压缩/tree-shaking/日志）</td><td><code>development | production | none</code></td></tr>
        <tr><td><strong>Loader 加载器</strong></td><td>无</td><td>把"不是 JS 的文件"翻译成标准 JS 模块</td><td><code>css-loader</code> / <code>babel-loader</code></td></tr>
        <tr><td><strong>Plugin 插件</strong></td><td>无</td><td>在构建生命周期各阶段"插一脚"，能力远超 loader</td><td><code>HtmlWebpackPlugin</code> / <code>DefinePlugin</code></td></tr>
      </tbody>
    </table>

    <!-- ===== 一次构建流程 ===== -->
    <h2 class="section-title">🗺️ 一次构建在做什么</h2>
    <div class="state-diagram">
      <div class="state-box fulfilled">入口 Entry<br/><small>main.js</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">递归解析依赖<br/><small>Loader 逐个翻译</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">依赖图<br/><small>Module Graph</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">按规则分组<br/><small>Chunk</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">生成 Asset<br/><small>main.js / index.css</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">输出 dist</div>
    </div>

    <!-- ===== 一切皆模块 ===== -->
    <h2 class="section-title">🌍 一切皆模块 &amp; 多入口</h2>
    <div class="section-content">
      <p>JS、JSON、CSS、图片、字体……只要配了对应 loader，全部能进依赖图、被当作"模块"复用。
      webpack 5 还有几个常用招式：<code>output.clean: true</code> 每次构建自动清空 dist；</p>
      <p>多入口用 <strong>entry 对象</strong>，配 <code>output.filename: '[name].js'</code> 每个入口各出一个文件；文件名里还可以掺 <code>[contenthash]</code> ——内容变了哈希才变，方便浏览器缓存（第⑤章细讲）。</p>
    </div>

    <pre class="code-block">{{ multiEntry }}</pre>

    <!-- ===== 可运行模拟 ===== -->
    <h2 class="section-title">🤖 动手：模拟依赖图收集</h2>
    <div class="section-content">
      <p>webpack 一切工作的前提，是先"看懂"模块间的引用关系。下面用字符串数组当"源码文件"，
      从入口开始递归解析 <code>import './x'</code>，把遍历顺序和依赖表跑给你看——这正是第⑥章迷你打包器的第一步：</p>
    </div>

    <CodeRunner :initial-code="depSim" />

    <!-- ===== 小结 ===== -->
    <div class="highlight-box success">
      <strong>🎯 小结：</strong>记住这条主线——<strong>入口 → 依赖图 → Chunk → Asset</strong>。
      后面的章节只是往这条流水线上加东西：Loader 负责"翻译看不懂的文件"，Plugin 负责"在流水线节点上插一脚"，
      DevServer 让流水线在内存里自动跑，优化则让产物更小更快。下一章先看 Loader。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const minimalConfig = `// webpack.config.js —— CommonJS 写法（Node 环境执行）
const path = require('path')

module.exports = {
  mode: 'development',                    // 模式：development | production | none
  entry: './src/index.js',                // ① 入口：从哪个文件开始爬依赖
  output: {
    path: path.resolve(__dirname, 'dist'),// ② 出口：必须用绝对路径
    filename: 'main.js',                  // 产物文件名
    clean: true,                          // v5 新增：构建前自动清空 dist
  },
}`

const pkgScripts = `// package.json 里的 scripts（配合已安装的 webpack / webpack-cli）
"scripts": {
  "build": "webpack",            // 读取 webpack.config.js 跑一次构建
  "dev":   "webpack --watch"     // 监听文件变动，自动重新打包
}`

const multiEntry = `// 多入口：entry 写成对象，key 就是 [name]
module.exports = {
  entry: {
    home: './src/home.js',
    admin: './src/admin.js',
  },
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].js',   // 生成 home.js 与 admin.js
    clean: true,
  },
}`

const depSim = `// ===== 模拟打包器第一步：从入口递归收集依赖图 =====
// 用"源码字符串"代表几个文件（真实的 webpack 会去磁盘读）
const sourceMap = {
  './index.js': [
    "import './math.js'",
    "import { log } from './log.js'",
    "log('index 执行')"
  ].join('\\n'),
  './math.js': [
    "import { add } from './add.js'",
    "export const sum = (a, b) => add(a, b)"
  ].join('\\n'),
  './log.js': "export const log = (s) => console.log(s)",
  './add.js': "export const add = (a, b) => a + b"
}

// 用正则抓源码里的依赖：import './a' / from './b' / require('./c')
function extractDeps(code) {
  const deps = []
  const rules = [
    /import\\s*['"]([^'"]+)['"]/g,            // import './x'
    /from\\s*['"]([^'"]+)['"]/g,              // import {x} from './x'
    /require\\s*\\(\\s*['"]([^'"]+)['"]\\s*\\)/g  // require('./x')
  ]
  rules.forEach((re) => {
    let m
    while ((m = re.exec(code))) deps.push(m[1])
  })
  return deps
}

// 从入口出发 DFS，先走完子依赖再回头
const depGraph = {}
const visitOrder = []
const seen = new Set()

function walk(file) {
  if (seen.has(file)) return      // 防止重复 / 循环
  seen.add(file)
  visitOrder.push(file)
  const code = sourceMap[file] || ''
  const deps = extractDeps(code)
  depGraph[file] = deps
  deps.forEach(walk)
}

walk('./index.js')

log('===== 模块遍历顺序（DFS）=====')
visitOrder.forEach((f, i) => log((i + 1) + '. ' + f))
log('')
log('===== 依赖图 =====')
Object.keys(depGraph).forEach((f) => {
  const deps = depGraph[f]
  log(f + '  ->  ' + (deps.length ? deps.join(', ') : '(叶子模块)'))
})
log('')
log('✅ 这正是 webpack 织出的"依赖图"：')
log('   拿到它之后，每个模块只需被翻译成标准 JS，')
log('   就能按这张图合并进产物里了。')`
</script>
