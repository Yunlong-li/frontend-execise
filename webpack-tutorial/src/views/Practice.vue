<template>
  <div>
    <h1 class="page-title">实战：组织一份真实可用的工程配置</h1>
    <p class="page-subtitle">把全部概念合成一份"能抄、能跑"的 TS 工程 webpack 配置</p>

    <!-- ===== 目标 ===== -->
    <h2 class="section-title">🎯 目标与成果</h2>
    <div class="section-content">
      <p>最终你会得到：TS + 样式(SCSS) + 图片字体资源齐全、dev/prod 分开、分包带指纹、带 DevServer 与 HMR 的 SPA 工程。
      目录长这样：</p>
    </div>
    <pre class="code-block">{{ dirTree }}</pre>

    <!-- ===== 完整配置 ===== -->
    <h2 class="section-title">📜 一份较完整的 webpack.config.js</h2>
    <div class="section-content">
      <p>CommonJS 写法、注释详尽，可直接当模板抄。关键点都在注释里：</p>
    </div>
    <pre class="code-block">{{ fullConfig }}</pre>

    <!-- ===== dev/prod 拆分 ===== -->
    <h2 class="section-title">🧩 dev / prod 分开：webpack-merge</h2>
    <div class="section-content">
      <p>配置大了以后，业界习惯拆三份：<code>webpack.common.js</code>（公共）+ <code>webpack.dev.js</code> / <code>webpack.prod.js</code>，
      用 <code>webpack-merge</code> 合并，各自只写差异：</p>
    </div>
    <pre class="code-block">{{ mergeHint }}</pre>

    <!-- ===== 现代提速 ===== -->
    <h2 class="section-title">⚡ 现代提速：swc-loader / esbuild-loader</h2>
    <div class="section-content">
      <p>嫌 Babel 慢？<code>@swc/swc-loader</code>（Rust）与 <code>esbuild-loader</code>（Go）都能直接替代 babel-loader + ts-loader 完成"TS/JSX → JS"，
      速度往往是 Babel 的 <strong>10 倍以上</strong>。代价是生态兼容性与自定义插件略少——新工程可以无脑选 swc。</p>
    </div>

    <!-- ===== v4 -> v5 迁移表 ===== -->
    <h2 class="section-title">🚧 v4 → v5 迁移 / 踩坑速查</h2>
    <table class="data-table">
      <thead>
        <tr><th>v4 常见做法</th><th>v5 的变化</th></tr>
      </thead>
      <tbody>
        <tr><td><code>CleanWebpackPlugin</code> 清空 dist</td><td><code>output.clean: true</code> 内置</td></tr>
        <tr><td>Node 内置模块（fs/path/process）自动 polyfill</td><td>默认移除，需自行引入 polyfill 或改用浏览器方案</td></tr>
        <tr><td>文件名指纹用 <code>[hash]</code></td><td>改用 <code>[contenthash]</code>（内容级，缓存更友好）</td></tr>
        <tr><td>命令 <code>webpack-dev-server</code></td><td>改为 <code>webpack serve</code>（v5 已移除旧命令）</td></tr>
        <tr><td>图片字体用 url-loader/file-loader</td><td>内置 <code>type: 'asset/resource' | 'asset' | 'asset/inline'</code></td></tr>
      </tbody>
    </table>

    <!-- ===== checklist ===== -->
    <h2 class="section-title">✅ 上线前自查清单</h2>
    <div class="section-content">
      <p>① 构建通过，无告警；② 看产物体积：<code>ls -lh dist</code> 或 webpack-bundle-analyzer 出图；
      ③ 检查有没有重复/超大 chunk（比如两个页面各打了一份 React）；④ DevTools Network 看首屏请求条数与 contenthash 文件是否命中缓存；
      ⑤ 对比二次构建时间——filesystem cache 生效后应显著变快。</p>
    </div>

    <div class="highlight-box success">
      <strong>📚 下一步：</strong>官方文档 <code>webpack.js.org</code> 是最好的字典。想体验"不用配置的现代构建"，
      可以对照本仓库的 <strong>Vite 教程</strong>——两者的心智模型（入口→依赖图→产物）完全一致，只是 Vite 替你藏起了大部分配置。
    </div>
  </div>
</template>

<script setup lang="ts">
const dirTree = `my-app/
├─ public/
│  └─ index.html            # HtmlWebpackPlugin 的 HTML 模板
├─ src/
│  ├─ index.ts              # 入口（SPA）
│  ├─ styles/main.scss      # 全局样式
│  ├─ components/
│  └─ views/                # 路由页面（可动态 import 懒加载）
├─ webpack.config.js        # 一份配置走天下（下面的示例）
├─ tsconfig.json
└─ package.json`

const fullConfig = `// webpack.config.js —— 完整 TS + 样式 + 资源 SPA 工程（webpack 5）
const path = require('path')
const webpack = require('webpack')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin')

const isProd = process.env.NODE_ENV === 'production'

module.exports = {
  mode: isProd ? 'production' : 'development',
  entry: './src/index.ts',                       // 单入口 SPA

  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: isProd ? '[name].[contenthash:8].js' : '[name].js',
    chunkFilename: '[name].[contenthash:8].chunk.js', // 异步 chunk 命名
    clean: true,                                 // 每次构建前清空 dist
    assetModuleFilename: 'assets/[hash][ext][query]',
  },

  resolve: {
    extensions: ['.ts', '.tsx', '.js', '.vue', '.json'], // import 可省略后缀
    alias: { '@': path.resolve(__dirname, 'src') },      // @/ 指向 src
  },

  module: {
    rules: [
      // ① TS / JSX → JS（嫌慢可换 @swc/swc-loader 或 esbuild-loader）
      {
        test: /\\.(ts|tsx|js)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: [
              '@babel/preset-env',        // 新语法转兼容
              '@babel/preset-typescript', // TS 转 JS
            ],
          },
        },
      },
      // ② 样式：dev 注入 <style>，prod 抽成独立 .css 文件
      {
        test: /\\.(c|sc|sa)ss$/,
        use: [
          isProd ? MiniCssExtractPlugin.loader : 'style-loader',
          'css-loader',        // @import / url() 解析
          'postcss-loader',    // autoprefixer 前缀
          'sass-loader',       // SCSS 编译
        ],
      },
      // ③ 图片 / 字体：<8KB 内联 base64，否则输出文件
      {
        test: /\\.(png|jpe?g|gif|webp|svg)$/,
        type: 'asset',
      },
      {
        test: /\\.(woff2?|eot|ttf)$/,
        type: 'asset/resource',
      },
    ],
  },

  plugins: [
    new HtmlWebpackPlugin({ template: './public/index.html' }),
    new webpack.DefinePlugin({
      'process.env.API_BASE': JSON.stringify(isProd
        ? 'https://api.example.com'
        : '/api'),                     // dev 走 devServer.proxy
    }),
    // 生产才需要抽 CSS 的插件
    ...(isProd
      ? [new MiniCssExtractPlugin({ filename: '[name].[contenthash:8].css' })]
      : []),
  ],

  optimization: {
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        vendor: {
          test: /node_modules/,   // 命中第三方库（webpack 内部路径统一用 /）
          name: 'vendor',
          priority: 10,
        },
      },
    },
    runtimeChunk: 'single',              // 运行时独立，业务改动不影响 vendor hash
    minimize: isProd,
    minimizer: [
      '...',                             // 展开默认 TerserPlugin（生产内置）
      new CssMinimizerPlugin(),          // 补 CSS 压缩
    ],
  },

  devtool: isProd ? false : 'eval-cheap-module-source-map',

  devServer: {
    static: { directory: path.join(__dirname, 'public') },
    port: 3000,
    open: true,
    hot: true,
    historyApiFallback: true,            // SPA 路由
    proxy: { '/api': { target: 'http://localhost:8080', changeOrigin: true } },
  },

  cache: { type: 'filesystem' },         // 二次构建提速（v5）
}

// 记得给 scripts 加： "dev": "webpack serve"、"build": "NODE_ENV=production webpack"（Windows 用 cross-env）`

const mergeHint = `// webpack.dev.js —— 只写与公共配置的差异
const { merge } = require('webpack-merge')
const common = require('./webpack.common')

module.exports = merge(common, {
  mode: 'development',
  devtool: 'eval-cheap-module-source-map',
  devServer: { port: 3000, open: true, hot: true },
})
// 同理 webpack.prod.js = merge(common, { mode: 'production', devtool: false, ... })`
</script>
