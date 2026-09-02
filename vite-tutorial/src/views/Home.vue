<template>
  <div>
    <h1 class="page-title">Vite 是什么</h1>
    <p class="page-subtitle">「开发不打包、构建才打包」——用原生 ESM 换回极致的开发体验</p>

    <!-- ===== 是什么 ===== -->
    <div class="highlight-box">
      <strong>Vite = 法语「快」的意思。</strong><br/>
      它是一个下一代前端构建工具：<strong>开发阶段</strong>利用浏览器原生
      <code>ES Modules</code> 按需转译，几乎不打包，冷启动以毫秒计；
      <strong>生产构建</strong>则默认交给 Rust 写的 <strong>Rolldown</strong> 产出最优静态资源
      （Vite 7 及以前是 Rollup，配置 API 依然兼容）。<br/>
      💡 <strong>版本小贴士：</strong>网上大多数旧教程讲的是 <strong>esbuild</strong>（早期开发转译/预构建）+
      <strong>Rollup</strong>（早期生产构建）；Vite 8 起逐步换成更快的 <strong>Oxc</strong> 与 <strong>Rolldown</strong>，
      本文档按你实际安装的 Vite 8 来写。
    </div>

    <!-- ===== 痛点：开发慢 ===== -->
    <h2 class="section-title">🤔 传统打包式开发到底慢在哪？</h2>
    <div class="section-content">
      <p>webpack 那套「先全量打包、再启动服务」的链路，项目一大就会越来越慢。
      下面用一个可运行的例子感受两种思路的差异（数据为示意）：</p>
    </div>

    <CodeRunner :initial-code="bundleVsLazy" />

    <div class="highlight-box warning">
      <strong>💡 核心差异：</strong>打包式 <strong>启动就要处理全部 3000 个模块</strong>；
      Vite 只需从入口开始、<strong>浏览器请求到哪个模块才编译哪个</strong>。页面越多，差距越悬殊。
    </div>

    <!-- ===== 双引擎 ===== -->
    <h2 class="section-title">🗺️ 开发 / 构建，两套引擎各司其职</h2>
    <table class="data-table">
      <thead>
        <tr><th>阶段</th><th>引擎</th><th>策略</th><th>产物</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>开发 dev</strong></td>
          <td>Oxc 转译 + 原生 ESM 服务<br/><small>（Vite ≤7 为 esbuild）</small></td>
          <td>按需转译，不打包</td>
          <td>源码直接 <code>import</code>，HMR 毫秒级</td>
        </tr>
        <tr>
          <td><strong>构建 build</strong></td>
          <td>Rolldown（Rollup 兼容）<br/><small>（Vite ≤7 为 Rollup）</small></td>
          <td>Tree-shaking + 代码分割</td>
          <td>压缩、指纹化的 <code>dist/</code> 产物</td>
        </tr>
      </tbody>
    </table>

    <!-- ===== 对比 ===== -->
    <h2 class="section-title">⚖️ Vite vs webpack</h2>
    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>Vite</th><th>webpack</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>开发启动</strong></td><td>不打包，秒开（依赖预构建一次）</td><td>全量打包后启动，随规模变慢</td></tr>
        <tr><td><strong>更新 HMR</strong></td><td>只更新改动模块，<code>import.meta.hot</code></td><td>需要重建依赖链，通常更重</td></tr>
        <tr><td><strong>生产构建</strong></td><td>Rolldown（Vite ≤7 为 Rollup）</td><td>webpack 自身打包器</td></tr>
        <tr><td><strong>语法编译</strong></td><td>Oxc（Vite ≤7 为 esbuild）</td><td>Babel / swc / esbuild / oxc 均可接</td></tr>
        <tr><td><strong>生态/配置</strong></td><td>约定优先、配置精简，官方插件齐全</td><td>灵活度最高、配置更重、插件海量</td></tr>
      </tbody>
    </table>

    <!-- ===== 章节地图 ===== -->
    <h2 class="section-title">🧭 章节地图</h2>
    <table class="data-table">
      <thead>
        <tr><th>章节</th><th>核心问题</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>① 为什么快：ESM</strong></td><td>原生 ESM 如何让「开发不打包」成为可能</td></tr>
        <tr><td><strong>② 依赖预构建</strong></td><td>为什么 node_modules 里的库要预打包成 ESM（Vite 8 用 Rolldown）</td></tr>
        <tr><td><strong>③ 开发服务器</strong></td><td>vite.config、Proxy、按需转译、中间件</td></tr>
        <tr><td><strong>④ HMR 热更新</strong></td><td><code>import.meta.hot</code> 与模块热替换原理</td></tr>
        <tr><td><strong>⑤ 环境变量与资源</strong></td><td>.env、<code>import.meta.env</code>、静态资源处理</td></tr>
        <tr><td><strong>⑥ 插件机制</strong></td><td>Vite/Rollup 插件钩子，手写一个插件</td></tr>
        <tr><td><strong>⑦ 生产构建与实战</strong></td><td>分包、指纹、legacy、库模式与一份完整配置</td></tr>
      </tbody>
    </table>

    <div class="section-content">
      <p>如果你想先理解「构建到底做什么」，建议配合仓库里的
      <strong>webpack 教程</strong>一起看——两者把「模块打包」这个心智模型各讲了一遍，正好互为镜像。</p>
    </div>

    <div class="highlight-box success">
      <strong>🎯 一句话总结：</strong>Vite 把「开发时别打包、让浏览器自己按需加载」这个现代浏览器的红利用到极致，
      再让 Oxc / Rolldown（旧版为 esbuild / Rollup）在开发与构建两侧各取所长。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const bundleVsLazy = `// ===== 示意：两种开发启动方式 =====
// 假设项目有 3000 个模块，页面首屏真正用到的只有 12 个

const TOTAL = 3000        // 全项目模块数
const USED_FIRST = 12     // 首屏实际用到的模块数
const moduleSize = 100    // 每个模块平均约 100KB（源码）

function buildAll() {
  // 传统打包：启动前把 3000 个模块全部解析、编译、打包
  const start = performance.now()
  let busy = 0
  for (let i = 0; i < TOTAL; i++) {
    busy += moduleSize            // 模拟逐个模块的编译/打包耗时
  }
  const ms = Math.round(performance.now() - start) * 3 + 900
  return { count: TOTAL, ms, used: false }
}

function lazyFirst() {
  // Vite 思路：只从入口出发，浏览器要哪个才编译哪个
  const start = performance.now()
  let busy = 0
  for (let i = 0; i < USED_FIRST; i++) {
    busy += moduleSize
  }
  const ms = Math.round(performance.now() - start) + 45
  return { count: USED_FIRST, ms, used: true }
}

const a = buildAll()
log('传统「全量打包」式启动')
log('  需要先处理模块数：' + a.count + ' 个')
log('  等到浏览器能看见页面：约 ' + a.ms + ' ms')
log('')
const b = lazyFirst()
log('Vite「按需加载」式启动')
log('  首屏只需编译：' + b.count + ' 个（依赖预构建另算一次）')
log('  等到浏览器能看见页面：约 ' + b.ms + ' ms')
log('')
log('随着项目变大 TOTAL 会涨，打包式的耗时近乎线性上涨；')
log('而按需式只关心"你此刻用到的模块"，几乎不随项目规模增长。')
log('')
log('真正启动后，你切换/新增页面再去 import 别的模块，')
log('两种方式对"新增代码"的响应速度差异会进一步拉大（详见 HMR 一章）。')`
</script>
