<template>
  <div>
    <h1 class="page-title">Loader 详解</h1>
    <p class="page-subtitle">把"看不懂的文件"翻译成标准 JS 模块——打包流水线上的翻译官</p>

    <!-- ===== loader 是什么 ===== -->
    <h2 class="section-title">🔁 loader 的本质：源码 → 源码</h2>
    <div class="section-content">
      <p>webpack 只"认识" JS/JSON。遇到 CSS、SCSS、TS、Vue、图片，就需要 loader 先把它们翻译成 JS。</p>
      <p>一个 loader 就是<strong>一个导出函数的模块</strong>：输入上一个 loader 传来的字符串，处理后把新字符串传给下一个。配置格式：</p>
    </div>

    <pre class="code-block">{{ loaderRule }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 执行顺序：</strong><code>use: ['style-loader', 'css-loader']</code> 的数组是<strong>从右往左</strong>执行的——
      先 <code>css-loader</code> 把 CSS 变成 JS 模块，再 <code>style-loader</code> 把这些 JS 运行时把样式插进 <code>&lt;style&gt;</code>。
      顺序写反，产物必然报错。
    </div>

    <!-- ===== 常见矩阵 ===== -->
    <h2 class="section-title">🗂️ 常见文件怎么配？</h2>
    <table class="data-table">
      <thead>
        <tr><th>文件类型</th><th>典型 loader</th><th>作用</th></tr>
      </thead>
      <tbody>
        <tr><td>TS / JSX</td><td><code>babel-loader</code>（或 <code>ts-loader</code>）</td><td>把 TS/JSX 转成浏览器可跑的标准 JS</td></tr>
        <tr><td>Vue 单文件</td><td><code>vue-loader</code> + VueLoaderPlugin</td><td>拆分并编译 .vue 的 template/script/style</td></tr>
        <tr><td>CSS / SCSS / Less</td><td><code>style-loader</code>→<code>css-loader</code>→<code>postcss-loader</code>→<code>sass-loader</code></td><td>级联处理：CSS→模块→自动补全→预编译</td></tr>
        <tr><td>图片 / 字体 / 音频</td><td><code>asset/resource</code> 等（webpack 5 内置）</td><td>输出独立文件或内联 base64，无需额外 loader</td></tr>
        <tr><td>CSV / TOML / YAML</td><td><code>csv-loader</code> / <code>toml-loader</code> 等</td><td>转成 JS 对象数组 / JSON 结构</td></tr>
        <tr><td>ESLint 检查</td><td><code>eslint-loader</code> / <code>eslint-webpack-plugin</code></td><td>先做代码检查（配 <code>enforce: 'pre'</code>）</td></tr>
      </tbody>
    </table>

    <div class="section-content">
      <p>一份覆盖主流的完整 <code>rules</code>：</p>
    </div>
    <pre class="code-block">{{ fullRules }}</pre>

    <!-- ===== module 细化 ===== -->
    <h2 class="section-title">🔎 module 细化与 resolve</h2>
    <div class="section-content">
      <p><code>include/exclude</code> 精确圈定 loader 作用范围；<code>oneOf</code> 让每个文件只命中第一个匹配的规则；
      <code>enforce: 'pre'/'post'</code> 强制 loader 提前/延后执行（ESLint 应"前置"于转换）。
      <code>resolve</code> 则管"怎么找到模块"：<code>extensions</code> 自动补全后缀、<code>alias</code> 设路径别名、<code>modules</code> 指定查找目录。</p>
    </div>
    <pre class="code-block">{{ moduleDetail }}</pre>

    <!-- ===== sim ===== -->
    <h2 class="section-title">🤖 动手：一条 loader 流水线</h2>
    <div class="section-content">
      <p>手写 3 个"迷你 loader"（都是纯字符串函数），模拟一条 loader 链从左到右配置、从右往左执行，
      逐步 log 每步产物，直观感受"loader 就是源码→源码的转换流水线"：</p>
    </div>

    <CodeRunner :initial-code="loaderChainSim" />

    <!-- ===== 自定义 loader ===== -->
    <h2 class="section-title">✍️ 自定义 loader 长什么样</h2>
    <div class="section-content">
      <p>平时我们消费别人写的 loader，偶尔要自己写。核心就是一个普通函数，<code>this</code> 上挂着 webpack 注入的能力：
      <code>this.callback(err, code, map)</code> 可同时返回 sourceMap；<code>this.async()</code> 开启异步模式；options 通过 <code>loader-utils</code> 读取。</p>
    </div>
    <pre class="code-block">{{ customLoader }}</pre>

    <div class="highlight-box success">
      <strong>🎯 记住边界：</strong>loader 只在"每个文件进流水线时"做<strong>翻译</strong>，
      作用域是"这一个文件的源码"。想改变整个构建行为（注入 HTML、抽 CSS、改产物结构），
      请用下一章的 <strong>Plugin</strong>——它的能力横跨整个构建生命周期。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const loaderRule = `// webpack.config.js
module.exports = {
  module: {
    rules: [
      {
        test: /\\.css$/,                     // 命中 .css 文件
        use: ['style-loader', 'css-loader'], // 数组：从右往左执行！
      },
    ],
  },
}`

const fullRules = `// webpack.config.js —— module.rules 完整示例（webpack 5）
module: {
  rules: [
    // ① TS/JSX：babel 家族，排除 node_modules
    {
      test: /\\.(js|jsx|ts|tsx)$/,
      exclude: /node_modules/,
      use: {
        loader: 'babel-loader',
        options: {
          presets: [
            '@babel/preset-env',        // 新语法 → 兼容旧浏览器
            '@babel/preset-typescript', // TS → JS
          ],
        },
      },
    },
    // ② Vue SFC（需配套 new VueLoaderPlugin()）
    { test: /\\.vue$/, loader: 'vue-loader' },
    // ③ 样式：开发期用 style-loader；生产可换成 MiniCssExtractPlugin.loader
    {
      test: /\\.(c|sc|sa)ss$/,
      use: [
        'style-loader',        // 把 CSS 以 <style> 注入页面（dev）
        'css-loader',          // 解析 @import / url() → JS 模块
        'postcss-loader',      // autoprefixer 自动加浏览器前缀
        'sass-loader',         // SCSS → CSS（最右，最先执行）
      ],
    },
    // ④ 资源：webpack 5 原生 asset modules，不再需要 url-loader/file-loader
    {
      test: /\\.(png|jpe?g|gif|webp|svg)$/,
      type: 'asset',           // <8KB 自动内联 base64，否则输出文件
    },
    {
      test: /\\.(woff2?|eot|ttf)$/,
      type: 'asset/resource',  // 总是输出独立文件
    },
  ],
}`

const moduleDetail = `module: {
  rules: [
    {
      test: /\\.js$/,
      include: path.resolve(__dirname, 'src'),  // 只处理 src，加速且避免误伤
      exclude: /node_modules/,
      enforce: 'pre',        // 提前执行（比如 eslint-loader 想在编译前先查）
      use: ['eslint-loader'],
    },
    {
      oneOf: [               // 每个文件只命中第一个匹配的规则
        { test: /\\.css$/, use: ['style-loader', 'css-loader'] },
        { test: /\\.js$/, use: 'babel-loader' },
      ],
    },
  ],
},
resolve: {
  extensions: ['.js', '.ts', '.vue', '.json'],  // import 可省略这些后缀
  alias: { '@': path.resolve(__dirname, 'src') }, // 用 @/xxx 代替长相对路径
  modules: ['node_modules'],  // 默认找模块的目录
}`

const customLoader = `// loaders/markdown-loader.js —— 自定义 loader 骨架
module.exports = function markdownLoader(source) {
  // 异步场景：const callback = this.async()，处理好后 callback(null, code)
  const html = mdToHtml(source)          // 伪代码：markdown → html 字符串
  return 'export default ' + JSON.stringify(html)  // 返回标准 JS 模块
}`

const loaderChainSim = `// ===== 模拟 loader 链：use 数组从右往左执行 =====
log('=== 定义 3 个"迷你 loader"（源码→源码的纯函数）===')
const loaders = [
  // 下面的顺序 = use 数组里从左到右的顺序
  { name: 'banner-loader',          fn: (s) => '/* built by mini-webpack */\\n' + s },
  { name: 'strip-comment-loader',   fn: (s) => s.replace(/\\/\\/[^\\n]*/g, '') },
  { name: 'uppercase-loader',       fn: (s) => s.toUpperCase() },
]

// 配置成：use: [banner, strip-comment, uppercase]
// 真实执行顺序：最右的 uppercase 先跑，最后才是 banner
let source = 'const msg = "hello world" // 我是一条注释'
log('0) 原始源码:')
log(source)
log('')

let out = source
for (let i = loaders.length - 1; i >= 0; i--) {
  const l = loaders[i]
  out = l.fn(out)
  log('→ ' + l.name + ' 处理后（数组第 ' + (i + 1) + ' 个，从右往左）:')
  log(out)
  log('')
}
log('')
log('✅ 最终产物是纯字符串的 JS，交给 webpack 继续合并。')
log('   记住：loader 不关心"业务语义"，只负责这一份文件的翻译。')`
</script>
