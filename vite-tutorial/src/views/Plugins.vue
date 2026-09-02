<template>
  <div>
    <h1 class="page-title">插件机制</h1>
    <p class="page-subtitle">Vite 与 Rollup 共用一套钩子——一份插件，dev 与 build 同时生效</p>
    <h2 class="section-title">🧰 插件能做什么</h2>
    <div class="section-content">
      <p>插件可以：改 Vite 配置、往 dev server 加中间件、转换某个文件、改最终产物、拦截 HMR。
      最爽的一点是——<strong>Vite 插件 = 扩展了 Vite 特有钩子的 Rollup 插件</strong>，开发与构建共用同一套钩子：
      同一份插件在 dev 下参与「按需转译」，在 build 下参与「打包产物生成」，不用写两遍。</p>
    </div>
    <h2 class="section-title">🪝 钩子分两类</h2>
    <table class="data-table">
      <thead>
        <tr><th>类别</th><th>钩子</th><th>典型用途</th></tr>
      </thead>
      <tbody>
        <tr>
          <td rowspan="4"><strong>通用构建钩子</strong><br/>（Rollup 兼容）</td>
          <td><code>resolveId</code> → <code>load</code> → <code>transform</code></td>
          <td>解析模块地址 → 读取源码 → 改写源码（TS/JSX 编译就在这）</td>
        </tr>
        <tr><td><code>buildStart</code> / <code>buildEnd</code></td><td>打包开始 / 结束的时机</td></tr>
        <tr><td><code>generateBundle</code> / <code>writeBundle</code></td><td>产物生成完毕（可增删文件）、写入磁盘前</td></tr>
        <tr><td><code>closeBundle</code></td><td>整个构建关闭（做清理）</td></tr>
        <tr>
          <td rowspan="5"><strong>Vite 独有钩子</strong></td>
          <td><code>config</code></td><td>在解析配置前改配置</td></tr>
        <tr><td><code>configResolved</code></td><td>拿到最终配置（只读，常用来保存引用）</td></tr>
        <tr><td><code>configureServer</code></td><td>给 dev server 加中间件 / 自定义行为</td></tr>
        <tr><td><code>transformIndexHtml</code></td><td>改 <code>index.html</code>（注入标签/脚本）</td></tr>
        <tr><td><code>handleHotUpdate</code></td><td>拦截 HMR，决定哪些模块参与热更</td></tr>
      </tbody>
    </table>
    <div class="section-content">
      <p>虚拟模块是插件常客：约定以 <code>\0</code> 前缀标记「这不是磁盘文件，别去 fs 找它」，
      由 <code>load</code> 直接返回内容——比如把运行时配置做成 <code>virtual:config</code> 让源码 import。</p>
    </div>
    <h2 class="section-title">📏 执行顺序与 enforce</h2>
    <div class="section-content">
      <p>默认按 <code>plugins</code> 数组顺序执行。需要抢占时机时用 <code>enforce</code> 调整：
      <code>'pre'</code> 让本插件在 Vite 核心插件<strong>之前</strong>跑（适合别名/垫片），
      <code>'post'</code> 在核心插件<strong>之后</strong>跑（适合收尾改写）。整体次序：
      <code>pre</code> → 数组内 normal → <code>post</code>。</p>
    </div>
    <h2 class="section-title">✍️ 三个能直接看懂的小插件</h2>
    <div class="card">
      <div class="card-title">① 往 index.html 注入一段脚本</div>
      <pre class="code-block">{{ injectScriptPlugin }}</pre>
    </div>
    <div class="card">
      <div class="card-title">② 虚拟模块：让源码能 import 'virtual:config'</div>
      <pre class="code-block">{{ virtualPlugin }}</pre>
    </div>
    <div class="card">
      <div class="card-title">③ 过滤 HMR：改 CSS 时吞掉热更</div>
      <pre class="code-block">{{ hmrPlugin }}</pre>
    </div>
    <h2 class="section-title">📦 常用官方 / 社区插件</h2>
    <div class="section-content">
      <p><code>@vitejs/plugin-vue</code>（Vue SFC 编译 + 组件 HMR）、
      <code>@vitejs/plugin-react</code>（React 刷新）、
      <code>@vitejs/plugin-legacy</code>（老浏览器降级，⑦ 会用到）、
      <code>@vitejs/plugin-basic-ssl</code>（本地 HTTPS）；
      社区常用的还有 <code>vite-plugin-pwa</code>（PWA）、
      <code>unplugin-auto-import</code> / <code>unplugin-vue-components</code>（自动导入）。
      写插件前先去 <a href="https://vite.dev/plugins" target="_blank" rel="noopener">vite.dev/plugins</a> 找现成的。</p>
    </div>
    <h2 class="section-title">🧪 跑一遍迷你插件管线</h2>
    <div class="section-content">
      <p>把 resolveId → load → transform 与 buildStart / generateBundle 组装成一条迷你管线，
      看一个「模块请求」会依次命中哪些插件：</p>
    </div>
    <CodeRunner :initial-code="pipelineSim" />
    <div class="highlight-box success">
      <strong>🎯 一句话小结：</strong>Vite 的扩展点就是这套钩子——框架插件负责把 .vue/.tsx「喂」给 transform，
      构建期再复用同一套逻辑产出最终代码。想深度定制，先想清楚你要介入哪个阶段。
    </div>
  </div>
</template>
<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'
const injectScriptPlugin = `// 在 index.html 的 <head> 里注入一个外链脚本
function injectTracker() {
  return {
    name: 'inject-tracker',
    transformIndexHtml(html) {
      return [
        {
          tag: 'script',
          attrs: { src: '/tracker.js' },
          injectTo: 'head', // head-prepend / head / body-prepend / body
        },
      ]
    },
  }
}`
const virtualPlugin = `// 暴露一个"虚拟模块"给业务代码 import
const VIRTUAL_ID = 'virtual:config'
const RESOLVED_ID = '\\0' + VIRTUAL_ID   // \\0 前缀：告知这不是磁盘文件

function virtualConfig() {
  return {
    name: 'virtual-config',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID
      return null // 不认识的交给下一个插件
    },
    load(id) {
      if (id === RESOLVED_ID) {
        // 直接返回模块内容（无需真实文件）
        return 'export default { title: "来自虚拟模块" }'
      }
      return null
    },
  }
}

// 业务代码里：import config from 'virtual:config'`
const hmrPlugin = `// 拦截 HMR：过滤掉不想让页面收到的热更
function hmrGuard() {
  return {
    name: 'hmr-guard',
    handleHotUpdate(ctx) {
      // ctx = { file, modules, read, server }
      if (ctx.file.endsWith('.css')) {
        // 返回空数组 = 本次更新被吞掉，不触发任何 reload
        return []
      }
      // 否则只让"真正相关"的模块去热更
      return ctx.modules.filter((m) => !m.id.includes('ignore-me'))
    },
  }
}`
const pipelineSim = `// ===== 模拟"迷你 Vite 插件管线" =====
function createPipeline(plugins) {
  const events = []
  // 生命周期：buildStart 只在开始触发一次
  plugins.forEach(function (p) {
    if (p.buildStart) events.push('buildStart 触发 → ' + p.name)
  })

  function transformRequest(id) {
    // ① resolveId：找模块最终地址
    let resolved = id
    for (let i = 0; i < plugins.length; i++) {
      const r = plugins[i].resolveId && plugins[i].resolveId(resolved)
      if (r) {
        events.push('  resolveId：' + plugins[i].name + ' 把 ' + id + ' 重写为 ' + r)
        resolved = r
        break
      }
    }
    // ② load：拿到源码
    let source = null
    for (let i = 0; i < plugins.length; i++) {
      const r = plugins[i].load && plugins[i].load(resolved)
      if (r !== null && r !== undefined) {
        events.push('  load：' + plugins[i].name + ' 直接提供了源码')
        source = r
        break
      }
    }
    if (source === null) {
      events.push('  load：（无插件命中）读取真实文件')
      source = 'export const answer = 42'
    }
    // ③ transform：逐个改写源码
    for (let i = 0; i < plugins.length; i++) {
      const r = plugins[i].transform && plugins[i].transform(source, resolved)
      if (r) {
        events.push('  transform：' + plugins[i].name + ' 改写了模块')
        source = r
      }
    }
    return source
  }
  function endBuild() {
    plugins.forEach(function (p) {
      if (p.generateBundle) events.push('generateBundle 触发 → ' + p.name)
    })
  }
  return { transformRequest: transformRequest, endBuild: endBuild, events: events }
}

// 定义三个小插件
const plugins = [
  {
    name: 'alias 插件',
    resolveId(id) { return id === './main.ts' ? '/src/main.ts' : null },
  },
  {
    name: 'virtual-config 插件',
    resolveId(id) { return id === 'virtual:config' ? '\\0virtual:config' : null },
    load(id) { return id === '\\0virtual:config' ? 'export default { debug: true }' : null },
  },
  {
    name: 'ts 转译插件',
    transform(code, id) {
      if (id.indexOf('.ts') > -1) return '/* oxc 转译 */\\n' + code
      return code
    },
  },
]

const pipeline = createPipeline(plugins)
log('请求 1：./main.ts')
const src1 = pipeline.transformRequest('./main.ts')
log(src1)
log('')
log('请求 2：virtual:config')
const src2 = pipeline.transformRequest('virtual:config')
log(src2)
log('')
pipeline.endBuild()
log('—— 事件时间线 ——')
pipeline.events.forEach(function (ev) { log(ev) })
log('')
log('可以看到：alias 管地址、load 管内容、transform 管改写；')
log('buildStart / generateBundle 等生命周期钩子只在整个构建的边界触发一次。')`
</script>
