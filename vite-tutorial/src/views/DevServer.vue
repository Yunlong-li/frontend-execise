<template>
  <div>
    <h1 class="page-title">开发服务器</h1>
    <p class="page-subtitle">vite.config.ts 里那些 server 选项，背后是一整套「转译 + 重写 + 代理」流水线</p>

    <!-- ===== 请求旅程 ===== -->
    <h2 class="section-title">🛣️ 一次请求在 dev server 里经历什么</h2>
    <div class="state-diagram">
      <svg
        viewBox="0 0 960 450"
        role="img"
        aria-label="dev server 处理一次请求的五个步骤：请求 URL、插件 transform 链、原生转译、import 重写、返回 ESM"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="450" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="devY(0)"
          x2="52"
          :y2="devY(devRequestSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in devRequestSteps" :key="step.num">
          <rect
            x="88"
            :y="devY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="devY(i) - 31" width="6" height="62" rx="3" fill="#646CFF" />
          <circle cx="52" :cy="devY(i)" r="18" fill="#646CFF" />
          <text
            x="52"
            :y="devY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="devY(i) - 9"
            dominant-baseline="central"
            fill="#3730a3"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="devY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>
    <div class="section-content">
      <p>URL 会先穿过<strong>插件链</strong>（Vue 单文件组件拆解、CSS 转成 JS 注入都发生在这里），
      再经过<strong>原生转译</strong>去掉 TS/JSX 类型语法，最后把源码里的每条 import 重写成浏览器能认的地址。
      每一步都只针对<strong>这个被请求的文件</strong>，不碰无关模块。</p>
    </div>

    <!-- ===== vite.config ===== -->
    <h2 class="section-title">📄 认识 vite.config.ts</h2>
    <div class="section-content">
      <p>Vite 的配置在项目根目录的 <code>vite.config.ts</code> 里，用 <code>defineConfig</code> 包一层以获得类型提示。
      下面把 <code>server</code> 相关选项逐个注释：</p>
    </div>

    <pre class="code-block">{{ serverConfig }}</pre>

    <!-- ===== proxy ===== -->
    <h2 class="section-title">🔀 server.proxy：开发期跨域与联调</h2>
    <div class="section-content">
      <p>前端跑在 <code>localhost:5173</code>，后端在 <code>localhost:3000</code>，直接 fetch 会跨域。
      代理让 dev server 把特定前缀的请求<strong>转发到别处</strong>，浏览器始终只跟同源的 5173 说话——
      顺带解决「切换本地 mock / 远程环境 / 不同同事的机器」时只改配置、不动代码的问题。</p>
    </div>

    <pre class="code-block">{{ proxyConfig }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 代理只解决开发期的「转发」。</strong>生产环境通常由 Nginx / 网关 / CDN 做同源反向代理，
      所以 <code>vite.config</code> 里的 proxy 不会进入 <code>dist/</code> 产物。
      <code>preview</code>（本地预览构建产物）也支持 <code>proxy</code>，方便你在上线前用同样的规则模拟联调。
    </div>

    <!-- ===== resolve & appType ===== -->
    <h2 class="section-title">🧭 resolve 与 appType</h2>
    <div class="section-content">
      <p>除了 <code>server</code>，还有两个高频配置：</p>
    </div>
    <pre class="code-block">{{ resolveConfig }}</pre>
    <div class="section-content">
      <p><code>appType</code> 决定 dev server 对未知路径的回退策略：默认 <code>'spa'</code> 会把所有非静态文件请求
      回退到 <code>index.html</code>（这样刷新 <code>/user/1</code> 不会 404，交给前端路由接管）；
      <code>'mpa'</code> 回退到 <code>404.html</code>；<code>'custom'</code> 完全关闭回退，适合自己接管。</p>
    </div>

    <!-- ===== 中间件 ===== -->
    <h2 class="section-title">🧩 想自己拦截请求？configureServer 一句话入门</h2>
    <div class="section-content">
      <p>插件里可以用 <code>configureServer(server)</code> 拿到 dev server 实例，直接往
      <code>server.middlewares</code> 塞自定义中间件，实现本地 mock / 请求拦截 / 鉴权调试。
      它是 Vite 独有钩子，细节在第⑥章插件机制展开。</p>
    </div>

    <!-- ===== sim ===== -->
    <h2 class="section-title">🧪 动手实现一个「import 重写器」</h2>
    <div class="section-content">
      <p>现在把「把源码 import 重写成浏览器认识的样子」这一环单独拎出来跑一遍。
      输入一条 import 语句所在的文件 + 被 import 的模块名，输出 dev server 重写后的结果。</p>
    </div>
    <CodeRunner :initial-code="rewriterSim" />

    <!-- ===== 小结 ===== -->
    <div class="highlight-box success">
      <strong>🎯 排查心法：</strong>dev 下遇到「模块加载不出来」，第一件事是打开浏览器 Network 面板，
      看<strong>实际发出的请求 URL 被重写成了什么</strong>——是路径拼错了、别名没生效，
      还是裸模块没被预构建命中，一眼便知。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// dev server 请求旅程：纵向步骤轨道
const devRequestSteps = [
  { num: '1', title: '请求 URL', desc: '/src/main.ts' },
  { num: '2', title: '插件 transform 链', desc: 'Vue SFC · 样式 → JS' },
  { num: '3', title: '原生转译', desc: 'TS/JSX → JS（Vite 8 由 Oxc 完成）' },
  { num: '4', title: 'import 重写', desc: '裸名 → 预构建产物' },
  { num: '5', title: '返回 ESM', desc: '浏览器直接执行' },
]

const devY = (i: number) => 60 + i * 76

const serverConfig = `import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    host: '0.0.0.0',      // 监听所有网卡，局域网/真机也能访问
    port: 5173,           // 指定端口；被占用时 Vite 会尝试 +1
    strictPort: true,     // 端口被占用就直接报错退出，而不是偷偷换端口
    open: true,           // 启动后自动打开浏览器

    cors: true,           // 开发期放开跨域（生产由网关/后端负责）
    fs: {
      // 默认只允许访问工作区目录；要引到更外层目录时放开：
      allow: ['..'],
    },
    watch: {
      ignored: ['**/node_modules/**', '**/.git/**'],  // 别监听这些目录
    },
    hmr: {
      // 特殊场景才需要：跑在 HTTPS 反代后面时指定客户端 WS 端口
      clientPort: 443,
    },
  },

  preview: {
    port: 4173,           // 预览构建产物（vite preview）的端口
    proxy: { '/api': 'http://localhost:3000' },
  },
})`

const proxyConfig = `server: {
  proxy: {
    // 把 /api 开头的请求转发到本地 mock 或远程后端
    '/api': {
      target: 'http://localhost:3000',   // 后端真实地址
      changeOrigin: true,                // 改写请求头 Host 为目标地址
      rewrite: (path) => path.replace(/^\\/api/, ''), // 去掉 /api 前缀
    },
    // WebSocket 联调也能代理
    '/ws': {
      target: 'ws://localhost:3000',
      ws: true,
    },
  },
}`

const resolveConfig = `import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  resolve: {
    // 别名：让 '@/components/Button.vue' 指向真实目录
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
    // import 时省略扩展名的查找顺序
    extensions: ['.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json'],
  },
})`

const rewriterSim = `// ===== 模拟 dev server 的 import 重写 =====
// 规则：相对路径按当前文件解析；@ 别名 → /src；
//       裸模块名 → 预构建产物路径；已是 / 开头则原样返回。

function dirname(path) {
  const i = path.lastIndexOf('/')
  return i === -1 ? '' : path.slice(0, i)
}

function resolveRelative(from, spec) {
  // 把 importer 的目录 + 相对 spec 拼起来，再规整掉 . 和 ..
  const parts = dirname(from).split('/').concat(spec.split('/'))
  const out = []
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i]
    if (p === '' || p === '.') continue
    if (p === '..') out.pop()      // 上一级
    else out.push(p)
  }
  return '/' + out.join('/')
}

function rewriteImport(from, spec) {
  if (spec.startsWith('/')) {
    return spec                                // 绝对路径，原样
  }
  if (spec.startsWith('@/')) {
    return '/src/' + spec.slice(2)             // 别名：@/x -> /src/x
  }
  if (spec.startsWith('.')) {
    return resolveRelative(from, spec)         // 相对路径，按文件解析
  }
  return '/node_modules/.vite/deps/' + spec + '.js' // 裸模块：预构建产物
}

const cases = [
  { from: '/src/main.ts',              spec: './App.vue' },
  { from: '/src/main.ts',              spec: '../utils/math.ts' },
  { from: '/src/pages/Home.vue',       spec: '@/api/user' },
  { from: '/src/pages/Home.vue',       spec: './sibling.ts' },
  { from: '/src/main.ts',              spec: 'lodash' },
  { from: '/src/main.ts',              spec: 'vue' },
  { from: '/src/main.ts',              spec: '/public/logo.png' },
]

log('来源文件                     import 内容               重写结果')
log('------------------------------------------------------------------------')
for (let i = 0; i < cases.length; i++) {
  const c = cases[i]
  const before = c.spec
  const after = rewriteImport(c.from, before)
  log(c.from + '   ' + before.padEnd(24) + '→  ' + after)
}
log('')
log('真实 Vite 还会给预构建产物追加 ?v=<内容哈希> 用于缓存失效，')
log('并把 .vue/.css 请求改写为编译后的 JS 模块地址。')`
</script>
