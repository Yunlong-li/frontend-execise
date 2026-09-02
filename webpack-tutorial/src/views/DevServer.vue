<template>
  <div>
    <h1 class="page-title">DevServer 与 HMR</h1>
    <p class="page-subtitle">开发期实时编译、源码映射、热更新——把"改代码→看效果"缩短到毫秒级</p>

    <!-- ===== dev vs prod ===== -->
    <h2 class="section-title">🏃 dev 与 prod 是两种构建</h2>
    <div class="section-content">
      <p><strong>生产构建</strong>在乎体积与速度，做压缩、tree-shaking、指纹，构建慢一点没关系；
      <strong>开发构建</strong>在乎反馈速度：不压缩、出最详细的错误、最好还能"改哪热更哪"。</p>
      <p><code>webpack-dev-server</code>（v5）启动后会在<strong>内存里</strong>完成编译并把产物提供给本地 HTTP 服务，
      不落盘到 dist。启动脚本统一用 webpack-cli 的 <code>webpack serve</code>：</p>
    </div>
    <pre class="code-block">{{ devScript }}</pre>

    <!-- ===== devServer 配置 ===== -->
    <h2 class="section-title">🛠️ devServer 配置（webpack-dev-server 5）</h2>
    <pre class="code-block">{{ devServerConfig }}</pre>

    <!-- ===== sourcemap ===== -->
    <h2 class="section-title">🗺️ devtool / SourceMap：报错能还原源码</h2>
    <div class="section-content">
      <p>SourceMap 是"源码 ↔ 压缩代码"的映射文件，浏览器 DevTools 据此让你在<strong>源码里断点、看原始报错行</strong>。
      <code>devtool</code> 决定生成哪种 map，本质是<strong>构建速度 ↔ 信息完整度</strong>的取舍：</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>devtool</th><th>速度</th><th>特点</th><th>建议</th></tr>
      </thead>
      <tbody>
        <tr><td><code>eval</code></td><td>最快</td><td>每个模块包在 eval 里，只有行信息</td><td>追求极速时</td></tr>
        <tr><td><code>eval-cheap-module-source-map</code></td><td>快</td><td>列不准但能还原源码</td><td><strong>日常开发常用</strong></td></tr>
        <tr><td><code>source-map</code></td><td>最慢</td><td>完整 map，行列全准</td><td>生产上报、线上排查</td></tr>
        <tr><td><code>false</code></td><td>—</td><td>不生成 map</td><td>纯生产、不想暴露源码</td></tr>
      </tbody>
    </table>

    <!-- ===== HMR ===== -->
    <h2 class="section-title">♻️ HMR：热模块替换</h2>
    <div class="section-content">
      <p>没有 HMR 时改一行样式/逻辑要<strong>整页刷新</strong>，表单输入、滚动位置全丢。
      HMR 让模块在运行时被替换，页面状态得以保留。</p>
      <p>关键在于模块要声明<strong>热更新边界</strong>——用 <code>module.hot.accept</code> 表示"我接受子模块更新，更新后执行我的回调"：</p>
    </div>
    <pre class="code-block">{{ hotAcceptSample }}</pre>
    <div class="highlight-box warning">
      <strong>⚠️ 没有 accept 会怎样？</strong>改动的模块若无 accept，webpack 会<strong>一路向上找父模块</strong>，
      找到最近的 accept 就停在它那里热更；若直到入口都没有，就<strong>整页刷新</strong>兜底
      （Vue 用 vue-loader 的 HMR、React 用 react-refresh 已内置好 accept，一般不用手写）。
    </div>

    <!-- ===== sim ===== -->
    <h2 class="section-title">🤖 动手：模拟 HMR 边界传播</h2>
    <div class="section-content">
      <p>用对象表示模块图：每个模块记录"谁 import 了它"（父模块），并标注是否声明 accept。
      从改动的叶子模块出发向上找最近的 accept 边界——找到就热更、找不到就整页刷新：</p>
    </div>

    <CodeRunner :initial-code="hmrSim" />

    <div class="highlight-box success">
      <strong>🎯 小结：</strong>DevServer 解决"开发体验"：内存编译 + sourcemap + 热更新。
      HMR 的心智是<strong>"就近热更、无边界才刷新"</strong>——写组件时让可复用边界 accept 更新，改起来会非常跟手。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const devScript = `// package.json
"scripts": {
  "start": "webpack serve",   // 启动 webpack-dev-server（v5 用法，旧的 webpack-dev-server 命令已废弃）
  "build": "webpack"          // 生产构建仍然是一次性打包
}`

const devServerConfig = `// webpack.config.js —— devServer 常见配置（webpack-dev-server 5）
const path = require('path')

module.exports = {
  mode: 'development',
  devtool: 'eval-cheap-module-source-map',   // 开发期 sourcemap
  devServer: {
    static: {
      directory: path.join(__dirname, 'public'), // 额外的静态资源目录
    },
    port: 3000,                 // 端口，默认 8080
    open: true,                 // 启动后自动打开浏览器
    hot: true,                  // 开启 HMR（webpack 5 已内置插件支持）
    compress: true,             // 开启 gzip
    historyApiFallback: true,   // SPA：路径匹配不到文件时回退到 index.html
    client: {
      overlay: true,            // 编译报错时页面浮层提示
      progress: true,           // 浏览器里显示编译进度
    },
    proxy: {
      '/api': {                 // 把 /api 开头的请求转发到后端，解决跨域
        target: 'http://localhost:8080',
        changeOrigin: true,
        pathRewrite: { '^/api': '' }, // 转发时去掉 /api 前缀
        ws: true,               // 顺便代理 websocket
      },
    },
  },
}`

const hotAcceptSample = `// main.js —— 声明"热更新边界"
import { render } from './app'
import './style.css'

if (module.hot) {
  // 当 ./app 及其子模块更新时，只要这里的 accept 接住，
  // 就只重新执行回调，页面不整页刷新、状态保留
  module.hot.accept('./app', () => {
    render()
  })
}
// 没有 import.meta / ESM 的标准热更 API，Vue/React 生态都用
// vue-loader / react-refresh 帮你把 accept 封装好了`

const hmrSim = `// ===== 模拟 HMR：从改动模块向上找"最近的 accept 边界" =====
// 模块依赖树：
//                 index.js (入口)
//                   ↓
//                 page.js   ← 声明了 accept（热更边界）
//                ↙       ↘
//           header.js   footer.js
//            ↓
//          button.js

const parentsOf = {
  'button.js': ['header.js'],
  'header.js': ['page.js'],
  'footer.js': ['page.js'],
  'page.js': ['index.js'],
  'index.js': [],
}
// 只有 page.js 调用了 module.hot.accept
const accepts = new Set(['page.js'])

// 从改动模块出发，BFS 向上找最近的 accept 祖先
function findBoundary(changed) {
  const queue = (parentsOf[changed] || []).slice()
  const seen = new Set(queue)
  while (queue.length) {
    const cur = queue.shift()
    if (accepts.has(cur)) return cur
    const parents = parentsOf[cur] || []
    parents.forEach((p) => {
      if (!seen.has(p)) {
        seen.add(p)
        queue.push(p)
      }
    })
  }
  return null
}

log('===== 三种改动，分别会怎样？=====')
const cases = ['button.js', 'header.js', 'footer.js', 'page.js']
cases.forEach((f) => {
  const boundary = findBoundary(f)
  if (boundary) {
    log('改动 ' + f + ' → 最近 accept 边界是 ' + boundary + '：只热更这棵子树 ✅')
  } else {
    log('改动 ' + f + ' → 一路向上没人 accept：整页刷新 🔄')
  }
})
log('')
log('page.js 自己改了呢？它的父 index 没 accept，所以会整页刷新。')
log('')
log('✅ 规律：改动越靠近 accept 边界，热更范围越小；')
log('   边界只认最近的 accept，找不到就一直冒泡到整页刷新。')`
</script>
