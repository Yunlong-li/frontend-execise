<template>
  <div>
    <h1 class="page-title">代码分割与优化</h1>
    <p class="page-subtitle">产物体积与长期缓存：tree-shaking / 分包 / 指纹 / 压缩 / 二次构建缓存</p>

    <!-- ===== 目标与手段一览 ===== -->
    <h2 class="section-title">🎯 优化三大目标</h2>
    <div class="section-content">
      <p><strong>体积小</strong>（传输少）、<strong>加载快</strong>（首屏只拉需要的）、<strong>缓存友好</strong>（内容没变就别让用户重新下载）。
      对应手段一览：</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>手段</th><th>解决什么</th><th>关键点</th></tr>
      </thead>
      <tbody>
        <tr><td>tree-shaking</td><td>打包进没用的代码</td><td>只对 ESM 生效 + sideEffects 声明</td></tr>
        <tr><td>代码分割</td><td>首屏加载太多</td><td>多入口 / 动态 import / splitChunks</td></tr>
        <tr><td>contenthash 指纹</td><td>改动让所有缓存失效</td><td>内容变了才换文件名</td></tr>
        <tr><td>压缩 minimize</td><td>传输体积</td><td>生产默认 TerserPlugin</td></tr>
        <tr><td>filesystem cache</td><td>二次构建慢</td><td>把中间结果缓存到磁盘</td></tr>
      </tbody>
    </table>

    <!-- ===== tree-shaking ===== -->
    <h2 class="section-title">🌳 Tree-shaking：摇掉没用的导出</h2>
    <div class="section-content">
      <p>只有 <strong>ESM</strong>（<code>import/export</code> 必须写在顶层）才能被静态分析——webpack 能"看出"哪个导出没被引用，构建时直接丢弃。
      <code>mode: 'production'</code> 默认开启。还要配合 <code>package.json</code> 里的 <code>sideEffects</code> 声明"本包模块没有副作用，可以大胆摇"：</p>
    </div>
    <pre class="code-block">{{ treeShakeSample }}</pre>

    <!-- ===== 代码分割三招 ===== -->
    <h2 class="section-title">✂️ 代码分割三招</h2>
    <div class="section-content">
      <p><strong>① 多入口</strong>：entry 写对象，页面各自独立，公共部分再抽 chunk。
      <strong>② 动态 import</strong>：用到才加载，自动切成独立 chunk：</p>
    </div>
    <pre class="code-block">{{ dynamicImport }}</pre>
    <div class="section-content">
      <p><strong>③ splitChunks 精细化分包</strong>：把第三方库、多入口公共代码抽成稳定 chunk，配合缓存食用更佳：</p>
    </div>
    <pre class="code-block">{{ splitChunksConfig }}</pre>

    <!-- ===== 指纹与缓存 ===== -->
    <h2 class="section-title">📸 指纹与长期缓存</h2>
    <div class="section-content">
      <p><code>[contenthash:8]</code> 只随文件内容变化——内容没变的 <code>vendor.js</code> 文件名永远不变，
      浏览器缓存直接命中；改了业务代码只换 <code>main</code> 的哈希。<code>hash</code> 一次构建全局一个（粗）、
      <code>chunkhash</code> 按 chunk（中）、<code>contenthash</code> 按内容（细，最推荐）。</p>
    </div>
    <pre class="code-block">{{ hashSample }}</pre>

    <!-- ===== 压缩 / performance / cache / 分析 ===== -->
    <h2 class="section-title">🗜️ 压缩 &amp; 二次构建 &amp; 产物分析</h2>
    <pre class="code-block">{{ optimizeMisc }}</pre>
    <div class="section-content">
      <p>想看产物到底多大、有没有重复：装 <code>webpack-bundle-analyzer</code> 出一张交互饼图；
      或 <code>webpack --json &gt; stats.json</code> 导出结构化数据去 <a href="https://webpack.github.io/analyse/" target="_blank" rel="noopener">analyse 工具</a>分析。</p>
    </div>

    <!-- ===== sim ===== -->
    <h2 class="section-title">🤖 动手：迷你 tree-shaker</h2>
    <div class="section-content">
      <p>给定各模块的导出符号与源码体积、入口实际用到的导出，用集合求差剔除未引用导出，
      估算省下的字节与最终体积：</p>
    </div>

    <CodeRunner :initial-code="treeShakeSim" />

    <div class="highlight-box success">
      <strong>🎯 实战顺序：</strong>先 <code>bundle-analyzer</code> 看清体积构成 → 再砍重复/超大依赖、做分包 → 最后上 contenthash + filesystem cache。
      优化不做"猜"，做"量"。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const treeShakeSample = `// utils.js —— ESM 顶层导出，能被静态分析
export const add = (a, b) => a + b
export const sub = (a, b) => a - b
export const hugeUnused = new Array(9999).fill('x') // 没人 import 就会被摇掉

// index.js
import { add } from './utils'
console.log(add(1, 2))

// ❌ 摇不掉的两种情况：
// 1. 顶层有副作用：console.log('模块加载') / window.xxx = 1 —— 编译器不敢动它
// 2. CJS 的 module.exports —— 无法静态分析，所以 npm 库要提供 ESM 版
// ✅ package.json 里声明：{ "sideEffects": false }  告诉 webpack 整个包无副作用
//    有副作用的文件可写成数组白名单：{ "sideEffects": ["*.css", "./src/polyfill.js"] }`

const dynamicImport = `// 用户点开"详情"才去下载这个模块（路由懒加载同理）
document.getElementById('btn').onclick = () => {
  import(/* webpackChunkName: "detail" */ './views/Detail').then((m) => {
    m.renderDetail()
  })
}
// 产物里会多出一个 detail.js，首屏不再包含它`

const splitChunksConfig = `// webpack.config.js —— optimization 分包
module.exports = {
  optimization: {
    splitChunks: {
      chunks: 'all',            // 同步 import 与异步 import 都参与分包
      cacheGroups: {
        vendor: {
          test: /node_modules/, // 命中第三方库
          name: 'vendor',       // 统一打进 vendor chunk
          priority: 10,         // 优先级高于下面 commons
        },
        commons: {
          name: 'commons',      // 多入口共享的业务代码
          minChunks: 2,         // 被 ≥2 个 chunk 引用才抽取
          minSize: 0,
        },
      },
    },
    // 运行时代码单独成一个文件，避免"只改业务，vendor/commons 的 hash 全变"
    runtimeChunk: 'single',
  },
}`

const hashSample = `// webpack.config.js
output: {
  filename: '[name].[contenthash:8].js',  // 内容变了哈希才变 → 可长期缓存
  chunkFilename: '[name].[contenthash:8].chunk.js', // 异步 chunk 同名规则
}
// 三种 hash：
//   hash          —— 一次构建全局同一个值（最粗）
//   chunkhash     —— 每个 chunk 一个值（中）
//   contenthash   —— 每个文件按内容算（最细，推荐）`

const optimizeMisc = `// webpack.config.js —— 压缩 / 体积告警 / 二次构建缓存
module.exports = {
  mode: 'production',                 // 默认开启 TerserPlugin 压缩 JS
  optimization: {
    minimize: true,
    minimizer: [
      new TerserPlugin(),        // 覆盖 minimizer 后需显式带上 JS 压缩
      new CssMinimizerPlugin(),  // 再补 CSS 压缩（需引入 css-minimizer-webpack-plugin）
    ],
  },
  performance: {
    hints: 'warning',                 // 超过体积阈值给警告
    maxAssetSize: 300 * 1024,         // 单文件 > 300KB 告警
  },
  cache: {
    type: 'filesystem',               // v5：二次构建把中间结果缓存到磁盘，显著提速
  },
}`

const treeShakeSim = `// ===== 迷你 tree-shaker：剔除没被引用的导出，估算省下多少字节 =====
// 各模块的导出符号与"源码体积"（示意：符号越多代码越长）
const modules = {
  'utils.js': { exports: ['add', 'sub', 'mul', 'formatDate', 'deepClone'], bytes: 500 },
  'api.js':   { exports: ['fetchUser', 'fetchPost', 'fetchComment'], bytes: 300 },
  'chart.js': { exports: ['renderLine', 'renderBar'], bytes: 400 },
}
// 入口 index.js 真正 import 到的符号（chart.js 整个没被引用）
const usedExports = {
  'utils.js': ['add', 'formatDate'],
  'api.js':   ['fetchUser'],
}

let totalBefore = 0
let totalAfter = 0

log('===== 逐模块分析 =====')
Object.keys(modules).forEach((name) => {
  const mod = modules[name]
  const used = usedExports[name] || []       // 没有 key → 一个都没用
  totalBefore += mod.bytes

  if (used.length === 0) {
    log(name + '：整包未被引用 → 全部删除，省 ' + mod.bytes + 'B')
    return
  }
  // 每个导出符号近似占 bytes / 数量 字节
  const costPer = mod.bytes / mod.exports.length
  const removed = mod.exports.filter((e) => used.indexOf(e) === -1)
  const saved = Math.round(removed.length * costPer)
  const keptBytes = mod.bytes - saved
  totalAfter += keptBytes
  log(name + '：保留 [' + used.join(', ') + ']，剔除 [' +
    (removed.length ? removed.join(', ') : '无') + ']，省约 ' + saved + 'B')
})

// chart.js 整包删掉，不计入 after
log('')
log('===== 汇总 =====')
log('tree-shaking 前总字节：' + totalBefore + 'B')
log('tree-shaking 后总字节：' + totalAfter + 'B（chart.js 整包已删）')
log('合计节省：约 ' + (totalBefore - totalAfter) + 'B')
log('')
log('✅ 真实 webpack 里这一步由"未使用导出消除 + 压缩器"共同完成。')`
</script>
