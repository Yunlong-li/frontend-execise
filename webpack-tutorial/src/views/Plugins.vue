<template>
  <div>
    <h1 class="page-title">Plugin 机制</h1>
    <p class="page-subtitle">插件在构建生命周期钩子上"插一脚"——能力横跨整个打包过程</p>

    <!-- ===== 对比 ===== -->
    <h2 class="section-title">⚔️ Loader vs Plugin</h2>
    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>Loader</th><th>Plugin</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>处理对象</strong></td><td>单个文件的源码</td><td>整个构建流程（compiler/compilation）</td></tr>
        <tr><td><strong>时机</strong></td><td>文件被读取后、进入依赖图前</td><td>生命周期各钩子：开始、编译、生成资源、完成……</td></tr>
        <tr><td><strong>能力</strong></td><td>只能"源码→源码"转换</td><td>改产物、注入文件、监听事件、优化配置……几乎全能</td></tr>
        <tr><td><strong>形态</strong></td><td>导出函数的模块</td><td>带 <code>apply(compiler)</code> 的类/函数</td></tr>
      </tbody>
    </table>

    <!-- ===== 事件总线 ===== -->
    <h2 class="section-title">🔌 生命周期就是一条"事件总线"</h2>
    <div class="section-content">
      <p>webpack 内部用 <strong>tapable</strong> 实现了一套钩子系统：<code>compiler</code> 代表"整次构建"，
      <code>compilation</code> 代表"这一次模块的编译产物"。插件把回调 <code>tap</code> 到某个钩子上，到点就被调用——这就是"插一脚"。</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>钩子</th><th>触发时机</th><th>典型用途</th></tr>
      </thead>
      <tbody>
        <tr><td><code>environment / afterEnvironment</code></td><td>配置里的插件/loader 载入前后</td><td>环境准备</td></tr>
        <tr><td><code>beforeRun / run</code></td><td>开始构建前</td><td>清场、日志</td></tr>
        <tr><td><code>compile / compilation</code></td><td>创建 compilation 前后</td><td>监听模块编译</td></tr>
        <tr><td><code>emit</code></td><td>即将把 Asset 写入输出目录前</td><td>改/增产物文件（HtmlWebpackPlugin 就在这）</td></tr>
        <tr><td><code>afterEmit</code></td><td>文件已写出后</td><td>通知、上传、部署钩子</td></tr>
        <tr><td><code>done / failed</code></td><td>构建成功 / 失败</td><td>打印统计、上报错误</td></tr>
      </tbody>
    </table>

    <!-- ===== 插件结构 ===== -->
    <h2 class="section-title">🏗️ 插件长什么样</h2>
    <div class="section-content">
      <p>核心就一个约定：导出带 <code>apply(compiler)</code> 的类。webpack 拿到插件后调用 <code>apply</code>，
      你在里面往 <code>compiler.hooks.xxx</code> 上注册回调即可：</p>
    </div>
    <pre class="code-block">{{ pluginStructure }}</pre>

    <!-- ===== 常用插件 ===== -->
    <h2 class="section-title">📦 高频插件逐个看</h2>
    <div class="section-content">
      <p><code>HtmlWebpackPlugin</code> 用一个 HTML 模板生成页面并<strong>自动注入</strong>打包出的 js/css（多页就放多个实例配 <code>chunks</code>）；
      <code>MiniCssExtractPlugin</code> 把 CSS 抽成独立 <code>.css</code> 文件（生产替代 style-loader）；
      <code>DefinePlugin</code> 在编译期把源码里的全局常量<strong>原地替换</strong>成给定值；
      v5 的 <code>output.clean</code> 已取代 CleanWebpackPlugin；第⑤章会见到 webpack-bundle-analyzer。</p>
    </div>
    <pre class="code-block">{{ commonPlugins }}</pre>

    <!-- ===== sim ===== -->
    <h2 class="section-title">🤖 动手：事件驱动的伪构建</h2>
    <div class="section-content">
      <p>用一个迷你事件中心（on/trigger）模拟 tapable，注册几个"插件"，然后跑一次伪构建，
      观察钩子触发顺序、以及 <code>HtmlWebpackPlugin</code> 如何在 emit 阶段把 <code>&lt;script&gt;</code> 注入 HTML：</p>
    </div>

    <CodeRunner :initial-code="pluginSim" />

    <div class="highlight-box success">
      <strong>🎯 小结：</strong>Loader 是"翻译单文件"，Plugin 是"挂到构建总线上做事"。
      想理解任何高级用法，先问一句：<strong>它 tap 了哪个钩子？在什么阶段改变了什么？</strong>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const pluginStructure = `// plugins/MyFirstPlugin.js —— 一个最小插件
class MyFirstPlugin {
  // webpack 会自动调用 apply，并把 compiler 传给你
  apply(compiler) {
    // emit：即将把资源写入 dist 前触发（可改产物）
    compiler.hooks.emit.tapAsync('MyFirstPlugin', (compilation, callback) => {
      compilation.assets['my-file.txt'] = {
        source: () => 'hello from plugin',
        size: () => 17,
      }
      callback() // 异步钩子必须调用，通知 webpack 继续
    })
  }
}
module.exports = MyFirstPlugin

// 用法：webpack.config.js 里
// const MyFirstPlugin = require('./plugins/MyFirstPlugin')
// plugins: [new MyFirstPlugin()]`

const commonPlugins = `// webpack.config.js —— 常用插件组合
const HtmlWebpackPlugin = require('html-webpack-plugin')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const webpack = require('webpack')

module.exports = {
  plugins: [
    // 用模板生成 html，并自动注入带指纹的 <script>/<link>
    new HtmlWebpackPlugin({
      template: './public/index.html',  // 模板路径
    }),
    // 生产期：把 CSS 抽成独立文件（配 MiniCssExtractPlugin.loader 替换 style-loader）
    new MiniCssExtractPlugin({
      filename: '[name].[contenthash:8].css',
    }),
    // 注入全局常量：源码里的 process.env.API_BASE 会在编译期被替换
    new webpack.DefinePlugin({
      'process.env.API_BASE': JSON.stringify('https://api.example.com'),
    }),
  ],
}`

const pluginSim = `// ===== 迷你 tapable：on 注册 / trigger 触发 =====
const bus = (() => {
  const handlers = {}
  return {
    on(evt, fn) {
      if (!handlers[evt]) handlers[evt] = []
      handlers[evt].push(fn)
    },
    trigger(evt, payload) {
      log('【' + evt + '】钩子触发')
      const list = handlers[evt] || []
      list.forEach((fn) => fn(payload))
    },
  }
})()

// 插件对象：统一实现 apply(compiler)
const cleanPlugin = {
  name: 'CleanPlugin(v5 output.clean)',
  apply(c) {
    c.on('beforeRun', () => log('  ↳ ' + this.name + '：清空 dist 旧文件'))
  },
}
const htmlPlugin = {
  name: 'HtmlWebpackPlugin',
  apply(c) {
    c.on('emit', (assets) => {
      const jsFiles = Object.keys(assets).filter((n) => n.endsWith('.js'))
      let html = assets['index.html'] || '<html><body></body></html>'
      let tags = ''
      jsFiles.forEach((f) => { tags += '<script src="' + f + '"><\/script>' })
      html = html.replace('</body>', tags + '</body>')
      assets['index.html'] = html
      log('  ↳ ' + this.name + '：把 ' + jsFiles.join(', ') + ' 注入 index.html')
    })
  },
}
const bannerPlugin = {
  name: 'BannerPlugin',
  apply(c) {
    c.on('emit', () => log('  ↳ ' + this.name + '：给每个产物顶部加版权注释'))
  },
}
const statsPlugin = {
  name: 'StatsPlugin',
  apply(c) {
    c.on('done', (info) => log('  ↳ ' + this.name + '：构建完成，耗时 ' + info.time + 'ms'))
  },
}

// 注册插件（顺序即同钩子的执行顺序）
log('===== 注册插件 =====')
const plugins = [cleanPlugin, htmlPlugin, bannerPlugin, statsPlugin]
plugins.forEach((p) => {
  p.apply(bus)
  log('✔ 已注册 ' + p.name)
})
log('')

// 伪构建：按真实生命周期依次触发
log('===== 跑一次伪构建 =====')
const assets = {
  'main.js': 'console.log("hi")',
  'index.html': '<html><body></body></html>',
}
bus.trigger('beforeRun', { assets })
bus.trigger('compile', { assets })
bus.trigger('emit', assets)
bus.trigger('done', { time: 231 })

log('')
log('✅ 最终 index.html：')
log(assets['index.html'])
log('')
log('观察：htmlPlugin 和 bannerPlugin 都在 emit 上，先注册的先执行。')`
</script>
