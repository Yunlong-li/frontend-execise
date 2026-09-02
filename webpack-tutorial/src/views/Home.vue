<template>
  <div>
    <h1 class="page-title">webpack 是什么</h1>
    <p class="page-subtitle">把一个「互相 import 的源码森林」编译成浏览器能直接跑的「静态资源」</p>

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
      <div class="state-box fulfilled">入口 Entry<br/><small>main.js</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">依赖图<br/><small>递归解析 import</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">转换<br/><small>Loader → 标准 JS</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">产物<br/><small>Chunk/静态资源</small></div>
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
