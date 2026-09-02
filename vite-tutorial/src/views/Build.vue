<template>
  <div>
    <h1 class="page-title">生产构建与实战</h1>
    <p class="page-subtitle">为什么上线前仍要打包、如何分包/指纹/兼容，以及一份能直接抄的配置</p>
    <h2 class="section-title">🤔 dev 不打包，为什么 build 还要打包？</h2>
    <div class="section-content">
      <p>dev 追求「按需、可读、快反馈」，build 追求「<strong>少请求、小体积、兼容老浏览器</strong>」。
      生产打包把所有模块<strong>合并 + 压缩 + tree-shaking</strong>成少量文件，省去成百上千次 HTTP 请求的开销，
      语法也按你的 <code>target</code> 降级。构建引擎方面：Vite 7 及以前是 Rollup，Vite 8 起默认切换到它的
      Rust 继任者 <strong>Rolldown</strong>——保持 Rollup 插件/配置生态兼容，所以大量老配置仍然可用。</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>阶段</th><th>目标</th><th>手段</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>开发 dev</strong></td><td>反馈快、状态不丢</td><td>不打包，原生 ESM + HMR</td></tr>
        <tr><td><strong>构建 build</strong></td><td>加载快、缓存友好、兼容好</td><td>打包压缩、tree-shaking、指纹、代码分割</td></tr>
      </tbody>
    </table>
    <h2 class="section-title">⚙️ build 配置逐项注释</h2>
    <pre class="code-block">{{ buildConfig }}</pre>
    <div class="highlight-box">
      <strong>📌 命名说明：</strong>Vite 8 的构建配置键是 <code>build.rolldownOptions</code>；
      老写法 <code>build.rollupOptions</code> 会被兼容层自动转换（但会打告警），新项目请用
      <code>rolldownOptions</code>。<code>manualChunks</code> 的<strong>函数形式</strong>两种写法通用，
      是拆分 vendor 最直接的手段。
    </div>
    <h2 class="section-title">🖇️ 指纹与部署配合</h2>
    <div class="section-content">
      <p>产物文件名带内容 hash（如 <code>index-a1b2c3.js</code>）：文件内容变了 hash 才变，
      <code>index.html</code> 每次指向新的 hash 文件。于是你可以给静态资源设置<strong>超长缓存</strong>——
      旧文件不会被清空，只是不再被引用。这和前端工程化教程里「缓存策略」一章正好呼应。</p>
    </div>
    <h2 class="section-title">👴 兼容老浏览器：@vitejs/plugin-legacy</h2>
    <div class="section-content">
      <p>现代构建默认输出现代语法（并自动注入 module 预加载）。要兼容 IE / 老 Chrome，加一个
      <code>@vitejs/plugin-legacy</code>，它会额外生成一份降级 bundle + 按需 polyfill，
      并让老浏览器自动走那份：</p>
    </div>
    <pre class="code-block">{{ legacyPlugin }}</pre>
    <h2 class="section-title">📦 发 npm 组件：库模式 build.lib</h2>
    <div class="section-content">
      <p>如果你在写一个要发布到 npm 的组件库，用 <code>build.lib</code> 指定入口和输出格式，
      Vite 会产出适合分发的 ESM / UMD 等格式，而不再拷贝 public、不做 HTML。</p>
    </div>
    <pre class="code-block">{{ libConfig }}</pre>
    <h2 class="section-title">🔍 产物有多大？用 visualizer 看</h2>
    <div class="section-content">
      <p>体积焦虑时用 <code>rollup-plugin-visualizer</code>（或 <code>vite-bundle-visualizer</code>）：
      构建后生成一份可交互的产物树，哪个包占了多少一眼可见，是决定「要不要拆 vendor / 换轻量库」的依据。</p>
    </div>
    <h2 class="section-title">🧪 模拟 manualChunks 分包</h2>
    <div class="section-content">
      <p>给你一堆「模块名 + 体积」，按简单规则归到不同 chunk，算一算每个 chunk 的体积，
      直观感受「分包后首屏到底要下哪几个」：</p>
    </div>
    <CodeRunner :initial-code="manualChunksSim" />
    <h2 class="section-title">🚀 一份生产级 vite.config.ts（可直接抄）</h2>
    <pre class="code-block">{{ prodConfig }}</pre>
    <pre class="code-block">{{ pkgScripts }}</pre>
    <div class="highlight-box warning">
      <strong>🧾 上线 checklist：</strong>① <code>pnpm build</code> 通过、无类型错误；
      ② 看 <code>dist/</code> 总大小与 chunk 警告；③ gzip / brotli 后体积（通常 &lt; 200KB 总量较理想）；
      ④ 首屏请求数 &amp; 缓存策略（hash 资源长缓存）；⑤ 预览 <code>pnpm preview</code> 走一遍核心流程。
    </div>
    <div class="highlight-box success">
      <strong>🎓 到这里，Vite 教程就串起来了：</strong>①ESM 让 dev 不打包 → ②依赖预构建兜底第三方 →
      ③ dev server 转译/重写/代理 → ④ HMR 保留状态 → ⑤ 环境变量与资源 → ⑥ 插件改一切 → ⑦ 打包上线。
      想对照「打包器」的心智模型，可以继续看仓库里的 <strong>webpack 教程</strong>；想了解缓存/CI/发布，
      去 <strong>前端工程化教程</strong>。祝编码愉快！
    </div>
  </div>
</template>
<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'
const buildConfig = `import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    outDir: 'dist',                  // 产物目录（默认 dist）
    assetsDir: 'assets',             // 静态资源子目录
    assetsInlineLimit: 4096,         // 小于 4KB 的图片内联为 base64
    cssCodeSplit: true,              // 按需分割 CSS（异步 chunk 的 CSS 自动拆出）
    sourcemap: 'hidden',             // 生产建议 false 或 hidden（出错定位用，不暴露注释）
    minify: 'oxc',                   // 默认 'oxc'；也可 'terser' 或 false
    target: 'baseline-widely-available', // 输出语法目标（Vite 8 默认值）
    chunkSizeWarningLimit: 800,      // 单个 chunk 超过 800KB 才告警（默认 500）

    rolldownOptions: {               // Vite 8 的打包器配置
      input: {
        main: 'index.html',          // 多入口：主站
        admin: 'admin.html',         // 多入口：后台
      },
      output: {
        // 入口 / 异步块 / 静态资源的文件名模板
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
        manualChunks(id) {
          if (id.includes('node_modules/vue')) return 'vendor-vue'
          if (id.includes('node_modules')) return 'vendor'
        },
      },
    },
  },
})`
const legacyPlugin = `import legacy from '@vitejs/plugin-legacy'

export default defineConfig({
  plugins: [
    legacy({
      targets: ['defaults', 'ie >= 11'], // 需要降级到的目标
    }),
  ],
})`
const libConfig = `build: {
  lib: {
    entry: 'src/index.ts',   // 组件库入口
    name: 'MyLib',           // UMD 全局变量名
    formats: ['es', 'umd'],  // 输出格式
    fileName: (format) => 'my-lib.' + format + '.js',
  },
}`
const manualChunksSim = `// ===== 模拟 manualChunks 分包 =====
// 一组"模块名 + 体积(KB)"
const rawModules = [
  { name: 'node_modules/vue/index.js',           size: 200 },
  { name: 'node_modules/vue-router/dist/index.js', size: 60 },
  { name: 'node_modules/dayjs/dayjs.min.js',     size: 10 },
  { name: 'node_modules/axios/index.js',         size: 30 },
  { name: 'src/main.ts',                         size: 5 },
  { name: 'src/App.vue',                         size: 30 },
  { name: 'src/pages/Home.vue',                  size: 40 },
  { name: 'src/pages/Admin.vue',                 size: 45 },
  { name: 'src/utils/format.ts',                 size: 5 },
  { name: 'src/components/Button.vue',           size: 8 },
]

function groupChunks(modules) {
  const groups = {}
  modules.forEach(function (m) {
    let key
    if (m.name.indexOf('node_modules/vue') === 0) key = 'vendor-vue'  // Vue 全家桶单独成包
    else if (m.name.indexOf('node_modules/') === 0) key = 'vendor'    // 其余第三方
    else if (m.name.indexOf('/pages/') > -1) key = 'route-pages'      // 路由级页面(懒加载)
    else key = 'app'                                                  // 业务代码
    if (!groups[key]) groups[key] = { items: [], total: 0 }
    groups[key].items.push(m.name)
    groups[key].total += m.size
  })
  return groups
}

const chunks = groupChunks(rawModules)
const order = ['app', 'vendor-vue', 'vendor', 'route-pages']

log('分包结果（chunk 名 + 模块数 + 体积）：')
log('---------------------------------------------------------')
for (let i = 0; i < order.length; i++) {
  const key = order[i]
  const c = chunks[key]
  if (!c) continue
  const extra = key === 'route-pages' ? '  ← 路由懒加载，访问才下' : ''
  log('  ' + key.padEnd(14) + String(c.items.length).padEnd(6) + c.total + ' KB' + extra)
}
log('')
log('首屏真正要下：入口 chunk（app）+ vendor-vue + vendor，')
log('约 ' + (chunks['app'].total + chunks['vendor-vue'].total + chunks['vendor'].total) + ' KB；')
log('而 route-pages 要等用户切到对应路由才加载，不拖累首屏。')`
const prodConfig = `import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// mode: development / production / 自定义
export default defineConfig(({ mode }) => {
  // 在服务端读取 .env（这里能拿到不带 VITE_ 前缀的变量）
  const env = loadEnv(mode, process.cwd(), '')

  return {
    base: env.VITE_PUBLIC_BASE || '/', // 部署到子路径时改这里
    plugins: [vue()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      proxy: {
        '/api': { target: 'http://localhost:3000', changeOrigin: true },
      },
    },
    build: {
      sourcemap: 'hidden',
      assetsInlineLimit: 4096,
      chunkSizeWarningLimit: 800,
      rolldownOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/vue')) return 'vendor-vue'
            if (id.includes('node_modules')) return 'vendor'
          },
        },
      },
    },
  }
})`
const pkgScripts = `// package.json
{
  "scripts": {
    "dev": "vite",                  // 开发服务器
    "build": "vue-tsc -b && vite build", // 先类型检查再构建
    "preview": "vite preview",      // 本地预览 dist
    "build:analyze": "vite build && vite-bundle-visualizer" // 体积分析
  }
}`
</script>
